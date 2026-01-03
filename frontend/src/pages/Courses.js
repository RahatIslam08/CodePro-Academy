import React, { useState, useEffect } from 'react';
import './Courses.css'; // Import the new CSS file

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch courses from your backend API
    fetch('http://localhost:5000/api/courses')
      .then(response => response.json())
      .then(data => {
        setCourses(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching courses:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="course-dashboard">
      <div className="dashboard-content">
        <h1 className="dashboard-title">Explore Our Courses</h1>
        <div className="course-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <img src={course.image} alt={course.title} className="course-image" />
              <div className="card-details">
                <h2 className="card-title">{course.title}</h2>
                <p className="card-description">{course.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Courses;