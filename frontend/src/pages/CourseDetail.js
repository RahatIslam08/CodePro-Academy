import axios from "axios";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom"; 

// CHANGE THIS if your backend runs on a different port
const API_BASE_URL = "http://localhost:8080";

const CourseDetail = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();
   
  // Data States
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
   
  // Logic States
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);

  // 1. Fetch Course Data & Check User Enrollment
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // A. Fetch Course Details
        const courseRes = await axios.get(`${API_BASE_URL}/api/users/courses/${id}`);
        
        let userEnrolled = false;
        
        // B. Fetch User Profile
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const userRes = await axios.get(`${API_BASE_URL}/api/users/profile`, config);
            
            const profileData = userRes.data.user || userRes.data;

            if (profileData && profileData.enrolledCourses) {
              userEnrolled = profileData.enrolledCourses.some((enrollment) => {
                const enrolledCourseId = enrollment.course?._id 
                    ? enrollment.course._id.toString() 
                    : enrollment.course.toString();

                return enrolledCourseId === id;
              });
            }
          } catch (profileErr) {
            console.warn("Error checking enrollment:", profileErr);
          }
        }

        if (courseRes.data.success) {
          const courseData = courseRes.data.data;
          setCourse(courseData);
          setIsEnrolled(userEnrolled);

          // Auto-select first lesson
          if (courseData.topics?.[0]?.lessons?.[0]) {
             if (userEnrolled || courseData.price === 0) {
                 setActiveLesson(courseData.topics[0].lessons[0]);
             }
          }
        } else {
          setError("Failed to load course data.");
        }

      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Course not found or server error.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  // 2. Handle Buy Action
  const handleBuyCourse = async () => {
    try {
      setPaymentLoading(true);
      const token = localStorage.getItem("token");
      
      if (!token) {
        alert("You must be logged in to purchase a course.");
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const { data } = await axios.post(
        `${API_BASE_URL}/api/payment/init`, 
        { courseId: id }, 
        config
      );

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Failed to initiate payment. Please try again.");
      }
    } catch (err) {
      console.error("Payment Init Error:", err);
      alert("Payment gateway error. Please try again later.");
    } finally {
      setPaymentLoading(false);
    }
  };

  // --- HELPERS FOR YOUTUBE ---
  
  // 1. Check if URL is YouTube
  const isYouTubeUrl = (url) => {
    return url && (url.includes("youtube.com") || url.includes("youtu.be"));
  };

  // 2. Extract Video ID (Works for v=, embed/, or short links)
  const getYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // 3. Construct Standard Video URL (for local/hosted files)
  const getVideoUrl = (urlPath) => {
    if (!urlPath) return null;
    if (urlPath.startsWith("http")) return urlPath;
    return `${API_BASE_URL}${urlPath}`;
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="text-center p-8 bg-white shadow-lg rounded-lg border border-red-100">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600">{error || "Course not found."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Top Bar */}
      <div className="bg-white border-b px-4 py-3 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-lg font-semibold text-gray-800 truncate">
            {course.title}
          </h1>
          
          {!isEnrolled && (
            <button 
                onClick={handleBuyCourse}
                disabled={paymentLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm disabled:bg-indigo-400"
            >
                {paymentLoading ? "Processing..." : `Buy Now - ${course.price} BDT`}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           
          {/* --- LEFT COLUMN: Video Player & Description --- */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* VIDEO PLAYER CONTAINER */}
            <div className="bg-black rounded-xl overflow-hidden shadow-2xl aspect-video relative group">
              
              {isEnrolled ? (
                /* ----------------- UNLOCKED ----------------- */
                activeLesson?.videoUrl ? (
                  
                  // NEW LOGIC: Check if it's YouTube or Standard Video
                  isYouTubeUrl(activeLesson.videoUrl) ? (
                    <iframe
                      className="w-full h-full absolute inset-0"
                      src={`https://www.youtube.com/embed/${getYouTubeId(activeLesson.videoUrl)}?autoplay=1`}
                      title={activeLesson.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <video
                      key={activeLesson.videoUrl}
                      controls
                      className="w-full h-full object-contain"
                      controlsList="nodownload"
                      autoPlay
                    >
                      <source src={getVideoUrl(activeLesson.videoUrl)} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  )

                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
                     <div className="text-center">
                        <p className="text-lg font-semibold">Select a lesson to start</p>
                        <p className="text-gray-400 text-sm">Choose from the list on the right</p>
                     </div>
                  </div>
                )
              ) : (
                /* ----------------- LOCKED / PAYWALL ----------------- */
                <div className="absolute inset-0 bg-gray-900 flex flex-col items-center justify-center text-center p-6 z-10">
                    <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mb-4 shadow-lg animate-pulse">
                        <span className="text-3xl">🔒</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">This course is locked</h2>
                    <p className="text-gray-300 mb-6 max-w-md">
                        Purchase this course to unlock all video lessons, quizzes, and project files.
                    </p>
                    <button 
                        onClick={handleBuyCourse}
                        disabled={paymentLoading}
                        className="bg-white text-indigo-900 hover:bg-indigo-50 font-bold py-3 px-8 rounded-full shadow-lg transition transform hover:scale-105 disabled:opacity-75 disabled:scale-100"
                    >
                        {paymentLoading ? "Redirecting..." : `Unlock for ${course.price} BDT`}
                    </button>
                </div>
              )}
            </div>

            {/* Lesson Title & Description */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {activeLesson?.title || "Course Overview"}
              </h2>
              <div className="prose max-w-none text-gray-600">
                <p>{activeLesson?.description || course.description}</p>
              </div>
            </div>
            
             {/* Course Meta */}
             <div className="flex gap-2">
                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full">
                  {course.category}
                </span>
                <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full">
                  {course.price === 0 ? "Free Course" : `${course.price} BDT`}
                </span>
             </div>
          </div>

          {/* --- RIGHT COLUMN: Syllabus --- */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden sticky top-20">
              <div className="p-4 bg-gray-50 border-b">
                <h3 className="font-bold text-gray-800">Course Content</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {course.topics.reduce((acc, t) => acc + t.lessons.length, 0)} Lessons
                </p>
              </div>

              <div className="overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar">
                {course.topics.map((topic, tIndex) => (
                  <div key={tIndex} className="border-b last:border-b-0">
                    <div className="bg-gray-100 px-4 py-3 font-semibold text-sm text-gray-700 uppercase tracking-wide">
                      {topic.name}
                    </div>

                    <div>
                      {topic.lessons.map((lesson, lIndex) => {
                        const isActive = activeLesson?._id === lesson._id;
                        
                        return (
                          <button
                            key={lIndex}
                            onClick={() => isEnrolled ? setActiveLesson(lesson) : null}
                            disabled={!isEnrolled}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors duration-200 
                            ${!isEnrolled 
                                ? "opacity-60 cursor-not-allowed hover:bg-white" 
                                : "hover:bg-indigo-50 cursor-pointer"
                            }
                            ${isActive && isEnrolled 
                                ? "bg-indigo-50 border-l-4 border-indigo-600" 
                                : "bg-white border-l-4 border-transparent"
                            }`}
                          >
                            <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center 
                                ${!isEnrolled ? "border-gray-300 bg-gray-50" : (isActive ? "border-indigo-600" : "border-gray-300")}`}>
                              
                              {!isEnrolled ? (
                                <span className="text-[10px] leading-none">🔒</span>
                              ) : (
                                isActive && <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
                              )}
                            </div>
                            
                            <div className="flex-1">
                              <p className={`text-sm font-medium ${isActive && isEnrolled ? "text-indigo-700" : "text-gray-700"}`}>
                                {lesson.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                                  {isYouTubeUrl(lesson.videoUrl) ? "YouTube" : "Video"}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourseDetail;