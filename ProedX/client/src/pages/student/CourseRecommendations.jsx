import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const CourseRecommendations = () => {
  const { studentId } = useParams();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [videoFeedback, setVideoFeedback] = useState("");
  const navigate = useNavigate();

  const fetchRecommendations = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const url = forceRefresh
        ? `/api/recommendations/${studentId}?refresh=true`
        : `/api/recommendations/${studentId}`;
      const res = await axios.get(url);
      setProfile(res.data.profile_analysis || null);
      setCourses(res.data.recommended_courses || []);
      setVideoFeedback(res.data.video_feedback || "");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch recommendations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchRecommendations(false);
  }, [fetchRecommendations]);

  const profileIncomplete = profile && (!profile.keywords?.length || !videoFeedback || videoFeedback.includes("pending") || videoFeedback.includes("not available"));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-pink-50 dark:from-navy-950 dark:via-navy-900 dark:to-navy-950 py-10 px-4 sm:px-8 transition-colors duration-200">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-700 dark:text-blue-400">
            Course Recommendations
          </h1>
          <button
            onClick={() => fetchRecommendations(true)}
            disabled={refreshing || loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-semibold shadow transition-all duration-200"
          >
            {refreshing ? (
              <>
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full inline-block" />
                Re-analyzing…
              </>
            ) : (
              <>🔄 Refresh Analysis</>
            )}
          </button>
        </div>

        {/* Incomplete profile banner */}
        {profileIncomplete && !refreshing && (
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-amber-500/15 border border-yellow-300 dark:border-amber-500/30 rounded-2xl text-yellow-800 dark:text-amber-300 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold">Video analysis is incomplete</p>
              <p className="text-sm mt-1">
                Keywords and video feedback are missing. Click <strong>Refresh Analysis</strong> above to re-process your video and get a complete profile.
              </p>
            </div>
          </div>
        )}

        {loading ? (

          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 dark:border-blue-400"></div>
          </div>
        ) : error ? (
          <div className="text-red-600 dark:text-red-400 text-center font-semibold py-8">{error}</div>
        ) : (
          <>
            {profile && (
              <div className="mb-8 p-6 bg-white dark:bg-navy-850 border border-transparent dark:border-slate-800/80 rounded-2xl shadow-lg transition-all duration-300">
                <h2 className="text-xl font-semibold mb-2 text-blue-600 dark:text-blue-400">Profile Analysis</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(profile).map(([key, value]) => (
                    <div key={key}>
                      <span className="font-medium text-gray-700 dark:text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>{" "}
                      <span className="text-gray-900 dark:text-slate-100">{Array.isArray(value) ? value.join(", ") : value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {courses.length === 0 ? (
              <div className="text-center text-gray-600 dark:text-slate-400 text-lg py-12">
                No recommendations found.<br />
                <span className="text-sm text-gray-400 dark:text-slate-500">Try updating your assessment.</span>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course, idx) => (
                  <div
                    key={course._id || idx}
                    className="bg-white dark:bg-navy-850 rounded-2xl shadow-md p-6 flex flex-col transition-all duration-300 hover:shadow-xl border border-blue-100 dark:border-slate-800"
                  >
                    <h3 className="text-xl font-bold mb-2 text-blue-700 dark:text-blue-400">
                      {course.title}
                    </h3>
                    <p className="text-gray-700 dark:text-slate-300 mb-3 line-clamp-3">{course.description}</p>
                    <div className="mb-2">
                      <span className="font-medium text-gray-600 dark:text-slate-400">Level:</span>{" "}
                      <span className="text-gray-900 dark:text-slate-100">{course.level}</span>
                    </div>
                    {course.skillsCovered && (
                      <div className="mb-2">
                        <span className="font-medium text-gray-600 dark:text-slate-400">Skills:</span>{" "}
                        <span className="text-gray-900 dark:text-slate-100">{Array.isArray(course.skillsCovered) ? course.skillsCovered.join(", ") : course.skillsCovered}</span>
                      </div>
                    )}
                    {course.idealRoles && (
                      <div className="mb-2">
                        <span className="font-medium text-gray-600 dark:text-slate-400">Ideal Roles:</span>{" "}
                        <span className="text-gray-900 dark:text-slate-100">{Array.isArray(course.idealRoles) ? course.idealRoles.join(", ") : course.idealRoles}</span>
                      </div>
                    )}
                    {course.modules && Array.isArray(course.modules) && course.modules.length > 0 && (
                      <div className="mt-2">
                        <span className="font-medium text-gray-600 dark:text-slate-400">Modules:</span>
                        <ul className="list-disc list-inside mt-1 space-y-1">
                          {course.modules.map((mod, i) => (
                            <li key={mod.title || i} className="text-gray-800 dark:text-slate-200">
                              <span className="font-semibold">{mod.title}</span>
                              {mod.resource && (
                                <>
                                  {": "}
                                  <a
                                    href={mod.resource}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 dark:text-blue-400 underline hover:text-pink-500 transition-colors duration-200 ml-1"
                                  >
                                    Resource
                                  </a>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CourseRecommendations;
