import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../lib/api'; // Ensure this points to your axios instance

const CoursesDashboard = () => {
  const [dynamicCourses, setDynamicCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Static category cards data
  const staticCategories = [
    { 
      id: 1, 
      title: 'Frontend Development', 
      description: 'Master HTML, CSS, JavaScript, and modern frameworks like React.',
      image: 'https://placehold.co/400x250/22D3EE/FFFFFF?text=Frontend',
      category: 'Frontend'
    },
    { 
      id: 2, 
      title: 'Backend Development', 
      description: 'Learn server-side technologies with Node.js, Express, and databases.',
      image: 'https://placehold.co/400x250/F87171/FFFFFF?text=Backend',
      category: 'Backend'
    },
    { 
      id: 3, 
      title: 'Full Stack Development', 
      description: 'Build complete web applications from the ground up, combining both sides.',
      image: 'https://placehold.co/400x250/60A5FA/FFFFFF?text=Full+Stack',
      category: 'Full Stack'
    },
    { 
      id: 4, 
      title: 'UI Design', 
      description: 'Create beautiful and intuitive user interfaces with modern design principles.',
      image: 'https://placehold.co/400x250/A78BFA/FFFFFF?text=UI+Design',
      category: 'UI'
    },
    { 
      id: 5, 
      title: 'Data Science', 
      description: 'Turn raw data into actionable insights using Python, SQL, and data visualization tools.',
      image: 'https://placehold.co/400x250/F9A8D4/FFFFFF?text=Data+Science',
      category: 'Data Science'
    },
  ];

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await API.get('/users/courses');
        
        // Backend returns { success: true, data: [...] }
        if (response.data.success) {
          setDynamicCourses(response.data.data || []);
        } else {
          setDynamicCourses([]);
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses. Please try again.");
        setDynamicCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Categorize dynamic courses
  const categorizeCourses = (courses) => {
    const categories = {
      'Frontend': [],
      'Backend': [],
      'Full Stack': [],
      'UI': [],
      'Data Science': []
    };
    
    courses.forEach(course => {
      // Check if the course category exists in our map, otherwise generic or ignore
      if (course.category && categories[course.category]) {
        categories[course.category].push(course);
      }
    });
    
    return categories;
  };

  const categorizedCourses = categorizeCourses(dynamicCourses);

  // Helper to count lessons inside nested topics
  const getLessonCount = (course) => {
    if (!course.topics) return 0;
    return course.topics.reduce((total, topic) => total + (topic.lessons ? topic.lessons.length : 0), 0);
  };

  // Course card component
  const CourseCard = ({ course, isStatic = false }) => {
    const lessonCount = isStatic ? 0 : getLessonCount(course);

    return (
      <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 overflow-hidden transform hover:-translate-y-2 flex flex-col h-full">
        <div className="relative h-48">
          <img 
            src={isStatic ? course.image : (course.thumbnail || 'https://placehold.co/400x250/E2E8F0/4A5568?text=No+Image')} 
            alt={course.title} 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src="https://placehold.co/400x250/E2E8F0/4A5568?text=Image+Error";
            }}
          />
          {/* Price Badge for Dynamic Courses */}
          {!isStatic && (
            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-bold text-indigo-600 shadow-sm">
              {course.price > 0 ? `$${course.price}` : 'Free'}
            </div>
          )}
        </div>
        
        <div className="p-6 flex flex-col flex-grow space-y-4">
          <div className="flex-grow space-y-2">
            <h2 className="text-xl font-bold text-gray-800 line-clamp-1" title={course.title}>
              {course.title}
            </h2>
            <p className="text-gray-600 text-sm line-clamp-3">
              {course.description}
            </p>
          </div>
          
          <div className="pt-4 border-t border-gray-100">
            {!isStatic && (
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{course.topics?.length || 0} Modules</span>
                <span>{lessonCount} Lessons</span>
              </div>
            )}
            
            <button 
              onClick={() => {
                if (isStatic) {
                  navigate(`/courses?category=${course.category}`);
                } else {
                  // Assuming you have a detail page route like /courses/:id
                  navigate(`/courses/${course._id}`);
                }
              }}
              className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg shadow hover:bg-indigo-700 transition-colors duration-200"
            >
              {isStatic ? 'Browse Category' : 'View Course'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render category section
  const CategorySection = ({ categoryName, staticCard, dynamicCourses }) => (
    <div className="space-y-6 mb-12">
      <div className="flex items-center gap-4 border-b-2 border-indigo-100 pb-2">
        <h2 className="text-2xl font-bold text-gray-800">
          {categoryName}
        </h2>
        <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
          {dynamicCourses.length} Available
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Always show the static category card first */}
        {/* <CourseCard course={staticCard} isStatic={true} /> */}
        
        {/* Map dynamic courses */}
        {dynamicCourses.map(course => (
          <CourseCard key={course._id} course={course} isStatic={false} />
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Loading your learning path...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <header className="text-center space-y-4 mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-indigo-900 tracking-tight">
            Explore Our Courses
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose your learning path to begin your journey into the world of technology.
          </p>
        </header>

        {error && (
          <div className="max-w-md mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-center">
            <p>{error}</p>
          </div>
        )}

        {/* Categories */}
        <div className="space-y-16">
          <CategorySection 
            categoryName="Frontend Development" 
            // staticCard={staticCategories[0]}
            dynamicCourses={categorizedCourses['Frontend']}
          />
          
          <CategorySection 
            categoryName="Backend Development" 
            // staticCard={staticCategories[1]}
            dynamicCourses={categorizedCourses['Backend']}
          />
          
          <CategorySection 
            categoryName="Full Stack Development" 
            // staticCard={staticCategories[2]}
            dynamicCourses={categorizedCourses['Full Stack']}
          />
          
          <CategorySection 
            categoryName="UI Design" 
            // staticCard={staticCategories[3]}
            dynamicCourses={categorizedCourses['UI']}
          />
          
          <CategorySection 
            categoryName="Data Science" 
            // staticCard={staticCategories[4]}
            dynamicCourses={categorizedCourses['Data Science']}
          />
        </div>
      </div>
    </div>
  );
};

export default CoursesDashboard;