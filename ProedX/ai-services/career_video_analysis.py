import os
import re
import json
import uuid
import requests
import cloudinary
import cloudinary.uploader
import google.generativeai as genai
from dotenv import load_dotenv

# Set FFMPEG path if on Windows
if os.name == 'nt':
    os.environ["FFMPEG_BINARY"] = r"C:\ffmpeg\ffmpeg-build\bin\ffmpeg.exe"
    os.environ["PATH"] += os.pathsep + r"C:\ffmpeg\ffmpeg-build\bin"

# Load environment variables
load_dotenv("../server/.env")

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET")
)

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
gemini_model = genai.GenerativeModel("gemini-2.5-flash")
_whisper_model = None
_face_mesh_model = None

def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        import whisper
        _whisper_model = whisper.load_model("base")
    return _whisper_model

def get_face_mesh_model():
    global _face_mesh_model
    if _face_mesh_model is None:
        import mediapipe as mp_face
        _face_mesh_model = mp_face.solutions.face_mesh.FaceMesh(static_image_mode=False)
    return _face_mesh_model

def download_video(cloud_url, save_path):
    response = requests.get(cloud_url, stream=True)
    with open(save_path, 'wb') as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)
    return save_path

def extract_audio(video_path, audio_path):
    try:
        import moviepy.editor as mp
        with mp.VideoFileClip(video_path) as clip:
            clip.audio.write_audiofile(audio_path, verbose=False, logger=None)
        return audio_path
    except Exception as e:
        print(f"[AudioExtract] moviepy failed, falling back to ffmpeg: {e}")
        import subprocess
        subprocess.run([
            "ffmpeg", "-y", "-i", video_path,
            "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1", audio_path
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return audio_path

def transcribe_audio(audio_path):
    try:
        model = get_whisper_model()
        result = model.transcribe(audio_path, fp16=False)
        return result["text"]
    except Exception as e:
        print(f"[Whisper] Transcription failed: {e}")
        return ""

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

def analyze_transcript(text):
    if not text.strip(): return {}
    prompt = f"""
    A student completed a career introduction video. Analyze their transcript and return this exactly as a JSON object:
    {{
      "confidence_score": 6,
      "communication_clarity": 7,
      "tone_analysis": "A mix of confident and hesitant. While they express passion, some phrasing lacks precision and slightly undermines confidence.",
      "keywords": ["Software Engineering", "Full Stack", "AWS", "Problem Solving"]
    }}
    Transcript:
    {text}
    """
    try:
        response = gemini_model.generate_content(prompt)
        return extract_json(response.text)
    except Exception as e:
        print(f"[Gemini] Transcript analysis error: {e}")
        return {}

def analyze_face_visibility(video_path):
    import cv2
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened(): return {"faceVisiblePercent": 0, "multipleFaceFrames": 0, "totalFrames": 0}
    
    face_mesh = get_face_mesh_model()
    total = 0
    face_frames = 0
    multiple_faces = 0

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret: break
        total += 1
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = face_mesh.process(rgb)

        if result.multi_face_landmarks:
            face_count = len(result.multi_face_landmarks)
            if face_count == 1:
                face_frames += 1
            elif face_count > 1:
                multiple_faces += 1

    cap.release()
    face_visible_percent = round((face_frames / total) * 100, 2) if total else 0
    return {
        "faceVisiblePercent": face_visible_percent,
        "multipleFaceFrames": multiple_faces,
        "totalFrames": total
    }

def analyze_career_video(cloud_url):
    unique_id = uuid.uuid4().hex
    video_path = f"temp_interview_video_{unique_id}.mp4"
    audio_path = f"temp_interview_audio_{unique_id}.wav"

    try:
        print("[Video Analysis] Downloading video...")
        download_video(cloud_url, video_path)
        
        print("[Video Analysis] Extracting audio...")
        extract_audio(video_path, audio_path)
        
        print("[Video Analysis] Transcribing audio...")
        transcript = transcribe_audio(audio_path)
        
        print("[Video Analysis] Running AI & Face detection...")
        ai_feedback = analyze_transcript(transcript)
        face_stats = analyze_face_visibility(video_path)

        def safe_num(val, default=5):
            try:
                if isinstance(val, (int, float)): return float(val)
                match = re.search(r'\d+', str(val))
                return float(match.group()) if match else default
            except:
                return default

        conf = safe_num(ai_feedback.get("confidence_score", 5))
        clarity = safe_num(ai_feedback.get("communication_clarity", 5))
        tone_analysis = ai_feedback.get("tone_analysis", "Neutral tone.")
        keywords = ai_feedback.get("keywords", [])
        
        # Build the exact rich markdown string you requested
        kws_str = ", ".join(keywords) if keywords else "None detected"
        video_feedback = (
            f"**Confidence score:** {int(conf)}/10\n\n"
            f"**Communication clarity:** {int(clarity)}/10\n\n"
            f"**Tone:** {tone_analysis}\n\n"
            f"**Keywords:** {kws_str}"
        )

        # Compute level adjustment
        avg_score = (conf * 0.5) + (clarity * 0.5)
        if avg_score >= 8: corrected_level = "Proficient"
        elif avg_score >= 5: corrected_level = "Intermediate"
        else: corrected_level = "Beginner"

        return {
            "transcript": transcript,
            "video_feedback": video_feedback,
            "keywords": keywords,
            "corrected_level": corrected_level,
            "eye_contact_percent": face_stats.get("faceVisiblePercent", 0)
        }

    except Exception as e:
        print("❌ [Video Analysis] Fatal Error:", str(e))
        return {
            "transcript": "", 
            "video_feedback": f"Video analysis failed: {str(e)}", 
            "keywords": [], 
            "corrected_level": "Beginner",
            "eye_contact_percent": 0
        }
    finally:
        if os.path.exists(video_path): os.remove(video_path)
        if os.path.exists(audio_path): os.remove(audio_path)