// frontend/src/contexts/teacher-context.js
import { courseCurriculumInitialFormData, courseLandingInitialFormData } from "../../config"; // relative path to config
import { createContext, useState } from "react";

// Create TeacherContext
export const TeacherContext = createContext(null);

// Provider component
export default function TeacherProvider({ children }) {
  const [courseLandingFormData, setCourseLandingFormData] = useState(
    courseLandingInitialFormData
  );
  const [courseCurriculumFormData, setCourseCurriculumFormData] = useState(
    courseCurriculumInitialFormData
  );
  const [mediaUploadProgress, setMediaUploadProgress] = useState(false);
  const [mediaUploadProgressPercentage, setMediaUploadProgressPercentage] =
    useState(0);
  const [teacherCoursesList, setTeacherCoursesList] = useState([]);
  const [currentEditedCourseId, setCurrentEditedCourseId] = useState(null);

  return (
    <TeacherContext.Provider
      value={{
        courseLandingFormData,
        setCourseLandingFormData,
        courseCurriculumFormData,
        setCourseCurriculumFormData,
        mediaUploadProgress,
        setMediaUploadProgress,
        mediaUploadProgressPercentage,
        setMediaUploadProgressPercentage,
        teacherCoursesList,
        setTeacherCoursesList,
        currentEditedCourseId,
        setCurrentEditedCourseId,
      }}
    >
      {children}
    </TeacherContext.Provider>
  );
}
