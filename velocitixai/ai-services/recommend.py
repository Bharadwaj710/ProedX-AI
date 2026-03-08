import os
import re
import json
from bson import ObjectId
from pymongo import MongoClient
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv("../server/.env")

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-2.5-flash")

client = MongoClient(os.getenv("MONGO_CONN"))
try:
    db = client.get_default_database()
    if db is None: db = client["proedx_db"]
except Exception:
    db = client["proedx_db"]

assessments_col = db["careerassessments"]
courses_col = db["courses"]

CACHE_KEYS = ["profile_analysis", "video_transcript", "video_feedback", "eye_contact_percent", "recommended_courses", "corrected_level"]

def extract_json(raw_text):
    if not raw_text: return {}
    try:
        clean_text = raw_text.replace("```json", "").replace("```", "").strip()
        start = clean_text.find("{")
        end = clean_text.rfind("}")
        if start != -1 and end != -1:
            return json.loads(clean_text[start:end+1])
        return json.loads(clean_text)
    except Exception as e:
        print(f"[JSON Error] Failed to parse: {e}")
        return {}

def analyze_with_gemini(answers: dict) -> dict:
    prompt = f"""
    A student has submitted the following responses in a career assessment form.
    Analyze the student's domain interest, skill level, relevant tools or experience, career goals, and knowledge gaps.

    Return ONLY a structured JSON object with the following keys:
    {{      
      "domain": "Technology and Innovation",
      "level": "Beginner",
      "skills": ["Python", "HTML", "CSS"],
      "desiredRole": "Frontend Developer",
      "challenges": ["Syntax errors", "Lack of experience"]
    }}

    Career Interest (Q1): {answers.get('question1', '')}
    Skill Rating / Domain Self-Assessment (Q2): {answers.get('question2', '')}
    Tools / Areas Worked With (Q3): {answers.get('question3', '')}
    Project Description / Intent (Q4): {answers.get('question4', '')}
    Subfields of Interest (Q5): {answers.get('question5', '')}
    Desired Role (Q7): {answers.get('question7', '')}
    Challenges Faced (Q8): {answers.get('question8', '')}
    """
    try:
        response = model.generate_content(prompt)
        result = extract_json(response.text.strip())
        if not result.get("domain"): raise ValueError("Empty domain returned")
        return result
    except Exception as e:
        print(f"⚠️ [RECO] Gemini text analysis failed: {e}. Using fallback.")
        return {
            "domain": answers.get('question1', 'Technology and Innovation'),
            "level": "Beginner",
            "skills": ["Communication", "Problem Solving"],
            "desiredRole": answers.get('question7', 'Learner'),
            "challenges": ["Practical Experience"]
        }

def compute_score(course, tags):
    score = 0
    breakdown = {}

    course_domain = course.get("domain", "").lower()
    tag_domain = tags.get("domain", "").lower()
    
    domain_score = 0
    if course_domain and tag_domain:
        if course_domain == tag_domain: domain_score = 2
        elif tag_domain in course_domain or course_domain in tag_domain: domain_score = 1
    score += domain_score
    breakdown["domain"] = domain_score

    level_score = 2 if course.get("level", "").lower() == tags.get("level", "beginner").lower() else 0
    score += level_score
    breakdown["level"] = level_score

    role_score = 0
    desired_role = tags.get("desiredRole", "").lower()
    for role in course.get("idealRoles", []):
        r_lower = role.lower()
        if desired_role and desired_role in r_lower:
            role_score = 2
            break
        elif desired_role and desired_role.split(" ")[0] in r_lower:
            role_score = 1
    score += role_score
    breakdown["role"] = role_score

    skill_score = 0
    for skill in tags.get("skills", []):
        for course_skill in course.get("skillsCovered", []):
            if skill.lower() in course_skill.lower():
                skill_score += 1
                break
    skill_score = min(skill_score, 3)
    score += skill_score
    breakdown["skills"] = skill_score

    if score >= 6: label = "Highly Recommended"
    elif score >= 3: label = "Recommended"
    else: label = "Useful"

    return int(score), label, breakdown

def serialize_mongo(obj):
    if isinstance(obj, list): return [serialize_mongo(item) for item in obj]
    elif isinstance(obj, dict): return {k: serialize_mongo(v) for k, v in obj.items()}
    elif isinstance(obj, ObjectId): return str(obj)
    return obj

def recommend_courses(student_id: str, refresh=False):
    try:
        user_object_id = ObjectId(student_id)
    except Exception:
        raise ValueError("Invalid student_id format")

    data = assessments_col.find_one({"userId": user_object_id})
    if not data or "answers" not in data:
        raise ValueError("Assessment data not found")

    # Cached return
    if not refresh and data.get("isProcessed") and all(key in data for key in CACHE_KEYS):
        return {
            "isProcessed": True, "student_id": student_id,
            "profile_analysis": serialize_mongo(data["profile_analysis"]),
            "video_transcript": data.get("video_transcript"),
            "video_feedback": data.get("video_feedback"),
            "eye_contact_percent": data.get("eye_contact_percent"),
            "corrected_level": data.get("corrected_level"),
            "recommended_courses": serialize_mongo(data.get("recommended_courses", []))
        }

    # Manual refresh
    if refresh:
        tags = data.get("profile_analysis", {})
        domain = tags.get("domain") or data.get("domain", "")
        tags["domain"] = domain
        if data.get("corrected_level"): tags["level"] = data["corrected_level"]

        raw_courses = list(courses_col.find({}))
        scored = []
        for course in raw_courses:
            score, label, breakdown = compute_score(course, tags)
            c = serialize_mongo(course)
            c.update({"match_score": score, "recommendation_label": label, "score_breakdown": breakdown})
            scored.append((c, score))
        
        filtered = [c for c, score in scored if score >= 3]
        if not filtered: filtered = [c for c, _ in sorted(scored, key=lambda x: -x[1])[:3]]
        recommended = sorted(filtered, key=lambda c: -c.get("match_score", 0))

        assessments_col.update_one({"userId": user_object_id}, {"$set": {"recommended_courses": recommended}})
        return {"isProcessed": True, "student_id": student_id, "recommended_courses": recommended}

    # ── FIRST TIME FULL PIPELINE ──
    print(f"\n[RECO] Starting Full Pipeline for {student_id}")

    def get_answer(qn):
        ans = next((a.get("answer", "") for a in data.get("answers", []) if a.get("questionNumber") == qn), "")
        return ", ".join(ans) if isinstance(ans, list) else (ans or "")

    # 1. Text Analysis
    answers = {f"question{i}": get_answer(i) for i in range(1, 10)}
    tags = analyze_with_gemini(answers)
    if not tags.get("domain"): tags["domain"] = data.get("domain", "")

    # 2. Video Analysis Setup
    video_url = get_answer(10)
    transcript = ""
    eye_contact_pct = 0
    corrected_level = tags.get("level", "Beginner")
    video_kws = []
    video_feedback = "Video analysis pending"

    # 3. Execute Video Analysis Safely
    if video_url and str(video_url).startswith("http"):
        print(f"[RECO] Found video URL, triggering video analysis module...")
        try:
            from career_video_analysis import analyze_career_video
            v_res = analyze_career_video(video_url)
            
            transcript = v_res.get("transcript", "")
            eye_contact_pct = v_res.get("eye_contact_percent", 0)
            video_kws = v_res.get("keywords", [])
            if v_res.get("corrected_level"):
                corrected_level = v_res.get("corrected_level")
            
            # Grab the beautiful markdown string
            video_feedback = v_res.get("video_feedback", "Video analysis pending")
            
            print(f"[RECO] Video processed successfully.")
        except Exception as video_err:
            print(f"❌ [RECO] CRITICAL VIDEO ANALYSIS FAILURE: {str(video_err)}")
            transcript = ""
            eye_contact_pct = 0
            video_kws = []
            video_feedback = f"Video analysis failed: {str(video_err)}" 

    # 4. Merge & Score Courses
    tags["level"] = corrected_level
    tags["skills"] = list(set(tags.get("skills", []) + video_kws))
    tags["keywords"] = video_kws

    raw_courses = list(courses_col.find({}))
    scored = []
    for course in raw_courses:
        score, label, breakdown = compute_score(course, tags)
        c = serialize_mongo(course)
        c.update({"match_score": score, "recommendation_label": label, "score_breakdown": breakdown})
        scored.append((c, score))

    filtered = [c for c, score in scored if score >= 3]
    if not filtered: filtered = [c for c, _ in sorted(scored, key=lambda x: -x[1])[:3]]
    recommended = sorted(filtered, key=lambda c: -c.get("match_score", 0))

    # 5. Save everything to MongoDB at once
    final_profile = {
        **tags,
        "corrected_level": corrected_level, 
        "domain": tags.get("domain", "")
    }

    assessments_col.update_one(
        {"userId": user_object_id},
        {"$set": {
            "profile_analysis": final_profile,
            "video_transcript": transcript,
            "video_feedback": video_feedback,
            "eye_contact_percent": eye_contact_pct,
            "corrected_level": corrected_level,
            "recommended_courses": recommended,
            "isProcessed": True,
        }}
    )
    print(f"[RECO] Pipeline Complete. Saved to DB.\n")
    return {"isProcessed": True, "student_id": student_id, "recommended_courses": recommended}