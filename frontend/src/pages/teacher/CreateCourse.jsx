import React, { useState } from "react";
import axios from "axios"; // Import axios for upload progress
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";
import { Select, SelectTrigger, SelectContent, SelectItem } from "../../components/ui/select";

// Helper to create empty objects
const emptyLesson = () => ({
  title: "",
  description: "",
  videoFile: null, // The actual File object
  videoUrl: "",    // The text URL (if typing manually)
});

const emptyTopic = () => ({
  name: "",
  lessons: [emptyLesson()],
});

const CreateCourse = () => {
  const [course, setCourse] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    thumbnail: "",
  });

  const [topics, setTopics] = useState([emptyTopic()]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); // New State for Progress
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --- Handlers (Mostly same as your original) ---

  const handleCourseChange = (field, value) => {
    setCourse((prev) => ({ ...prev, [field]: value }));
  };

  const handleTopicNameChange = (index, value) => {
    setTopics((prev) =>
      prev.map((topic, i) =>
        i === index ? { ...topic, name: value } : topic
      )
    );
  };

  const handleLessonChange = (topicIndex, lessonIndex, field, value) => {
    setTopics((prev) =>
      prev.map((topic, tIdx) => {
        if (tIdx !== topicIndex) return topic;
        const updatedLessons = topic.lessons.map((lesson, lIdx) => {
          if (lIdx === lessonIndex) {
            const updated = { ...lesson, [field]: value };
            // If selecting a file, we can clear the manual URL or keep it as backup
            if (field === 'videoFile' && value) {
               // Optional: Set a preview name if you want
            }
            return updated;
          }
          return lesson;
        });
        return { ...topic, lessons: updatedLessons };
      })
    );
  };

  const addTopic = () => {
    setTopics((prev) => [...prev, emptyTopic()]);
  };

  const removeTopic = (index) => {
    if (topics.length === 1) return;
    setTopics((prev) => prev.filter((_, i) => i !== index));
  };

  const addLesson = (topicIndex) => {
    setTopics((prev) =>
      prev.map((topic, i) =>
        i === topicIndex
          ? { ...topic, lessons: [...topic.lessons, emptyLesson()] }
          : topic
      )
    );
  };

  const removeLesson = (topicIndex, lessonIndex) => {
    setTopics((prev) =>
      prev.map((topic, i) => {
        if (i !== topicIndex) return topic;
        if (topic.lessons.length === 1) return topic;
        return {
          ...topic,
          lessons: topic.lessons.filter((_, idx) => idx !== lessonIndex),
        };
      })
    );
  };

  const validateForm = () => {
    if (!course.title || !course.description || !course.category) {
      setError("Please fill in course title, description, and category.");
      return false;
    }
    const hasTopic = topics.some((t) => t.name.trim() !== "");
    if (!hasTopic) {
      setError("Please add at least one topic with a name.");
      return false;
    }
    return true;
  };

  // --- New Submit Logic with FormData & Progress ---

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setUploadProgress(0);

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const formData = new FormData();

      // 1. Prepare clean structure for the JSON payload
      // We strip out the binary 'videoFile' objects here to keep the JSON clean
      const cleanTopics = topics.map((topic) => ({
        name: topic.name,
        lessons: topic.lessons.map((lesson) => ({
          title: lesson.title,
          description: lesson.description,
          // If a user typed a URL manually, send it. 
          // If they uploaded a file, this will be overwritten by backend.
          videoUrl: lesson.videoUrl || "", 
        })),
      }));

      const coursePayload = {
        title: course.title,
        description: course.description,
        category: course.category,
        thumbnail: course.thumbnail || "",
        price: Number(course.price || 0),
        topics: cleanTopics,
      };

      // 2. Append JSON data as a string
      formData.append("courseData", JSON.stringify(coursePayload));

      // 3. Append Video Files with specific keys
      // Key format: video_topicIndex_lessonIndex
      topics.forEach((topic, tIdx) => {
        topic.lessons.forEach((lesson, lIdx) => {
          if (lesson.videoFile) {
            formData.append(`video_${tIdx}_${lIdx}`, lesson.videoFile);
          }
        });
      });

      // 4. Send Request with Axios
      // Update this URL to match your backend port (default 5000 based on previous steps)
      const API_URL = "http://localhost:8080/api/teacher/courses"; 

      await axios.post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      setSuccess("Course and videos uploaded successfully!");
      setCourse({ title: "", description: "", price: "", category: "", thumbnail: "" });
      setTopics([emptyTopic()]);
      setUploadProgress(0);
    } catch (err) {
      console.error("Create course failed", err);
      const message =
        err.response?.data?.message || "Failed to create course. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Create Course
          </h1>
          <p className="text-sm text-gray-500">
            Define course details, topics, and upload lesson videos.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Course Details Section */}
        <section className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-green-600 bg-green-50 border border-green-100 rounded-md px-3 py-2">
              {success}
            </p>
          )}

          <div className="space-y-1">
            <Label htmlFor="course-title">Course Title</Label>
            <Input
              id="course-title"
              placeholder="Modern React for Beginners"
              value={course.title}
              onChange={(e) => handleCourseChange("title", e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="course-description">Course Description</Label>
            <Textarea
              id="course-description"
              placeholder="A detailed description..."
              value={course.description}
              onChange={(e) => handleCourseChange("description", e.target.value)}
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="course-price">Price (USD)</Label>
              <Input
                id="course-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="49"
                value={course.price}
                onChange={(e) => handleCourseChange("price", e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="course-category">Category *</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={course.category}
                onChange={(e) => handleCourseChange("category", e.target.value)}
                required
              >
                <option value="">Select a category</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Full Stack">Full Stack</option>
                <option value="UI">UI</option>
                <option value="Data Science">Data Science</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="course-thumbnail">Thumbnail URL (optional)</Label>
            <Input
              id="course-thumbnail"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={course.thumbnail}
              onChange={(e) => handleCourseChange("thumbnail", e.target.value)}
            />
          </div>
        </section>

        {/* Topics and Lessons Section */}
        <section className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">
              Topics & Lessons
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={addTopic}
            >
              Add Topic
            </Button>
          </div>

          <div className="space-y-6">
            {topics.map((topic, topicIndex) => (
              <div
                key={topicIndex}
                className="border rounded-md p-3 space-y-3 bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor={`topic-${topicIndex}`}>Topic Name</Label>
                    <Input
                      id={`topic-${topicIndex}`}
                      placeholder="Getting Started"
                      value={topic.name}
                      onChange={(e) =>
                        handleTopicNameChange(topicIndex, e.target.value)
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTopic(topicIndex)}
                  >
                    Remove Topic
                  </Button>
                </div>

                <div className="space-y-3 pl-4 border-l-2 border-gray-200">
                  {topic.lessons.map((lesson, lessonIndex) => (
                    <div
                      key={lessonIndex}
                      className="border rounded-md p-3 bg-white space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-500">
                          Lesson {lessonIndex + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            removeLesson(topicIndex, lessonIndex)
                          }
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label
                            htmlFor={`lesson-title-${topicIndex}-${lessonIndex}`}
                          >
                            Lesson Title
                          </Label>
                          <Input
                            id={`lesson-title-${topicIndex}-${lessonIndex}`}
                            placeholder="Introduction to React"
                            value={lesson.title}
                            onChange={(e) =>
                              handleLessonChange(topicIndex, lessonIndex, "title", e.target.value)
                            }
                          />
                        </div>

                        <div className="space-y-1">
                          <Label>Video Content</Label>
                          {/* File Input for Upload */}
                          <Input
                            type="file"
                            accept="video/*"
                            onChange={(e) =>
                              handleLessonChange(
                                topicIndex,
                                lessonIndex,
                                "videoFile",
                                e.target.files?.[0] || null
                              )
                            }
                          />
                          {/* Fallback URL Input */}
                          <Input
                            className="mt-2 text-xs"
                            placeholder="Or paste video URL..."
                            value={lesson.videoUrl}
                            onChange={(e) =>
                              handleLessonChange(
                                topicIndex,
                                lessonIndex,
                                "videoUrl",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`lesson-desc-${topicIndex}-${lessonIndex}`}>
                          Description
                        </Label>
                        <Textarea
                          id={`lesson-desc-${topicIndex}-${lessonIndex}`}
                          placeholder="Short description..."
                          value={lesson.description}
                          onChange={(e) =>
                            handleLessonChange(
                              topicIndex,
                              lessonIndex,
                              "description",
                              e.target.value
                            )
                          }
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => addLesson(topicIndex)}
                  >
                    Add Lesson
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Progress Bar & Submit */}
        <div className="sticky bottom-0 bg-white p-4 border-t shadow-lg rounded-t-lg">
          {submitting && (
            <div className="mb-4 space-y-1">
               <div className="flex justify-between text-xs text-gray-600">
                  <span>Uploading files...</span>
                  <span>{uploadProgress}%</span>
               </div>
               <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full md:w-auto">
            {submitting ? "Saving Course & Uploading..." : "Save Course"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateCourse;