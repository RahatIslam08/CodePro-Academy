// frontend/src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./contexts/AuthContext";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import CourseDetail from "./pages/CourseDetail";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import OptionalAuthRoute from "./components/auth/OptionalAuthRoute";
import RoleBasedRoute from "./components/auth/RoleBasedRoute";

import AdminDashboard from "./pages/admin/AdminDashboard";
import TeacherLayout from "./pages/teacher/TeacherLayout";
import TeacherDashboardHome from "./pages/teacher/TeacherDashboardHome";
import TeacherCourses from "./pages/teacher/TeacherCourses";
import TeacherCreateCourse from "./pages/teacher/TeacherCreateCourse";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import CoursesDashboard from "./pages/CoursesDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminLogin from "./pages/admin/AdminLogin";


// ✅ Correct location of your new CodeEditor page
import CodeEditor from "./pages/code/CodeEditor";

// Community Chat
import ChatList from "./pages/community/ChatList";
import ChatRoom from "./pages/community/ChatRoom";



function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Code Editor Page */}
              <Route path="/code" element={<CodeEditor />} />

              {/* Courses */}
              <Route path="/courses" element={<CoursesDashboard />} />
              <Route path="/courses/:id" element={<CourseDetail />} />
              <Route path="/students" element={<StudentDashboard />} />

              {/* Admin Login */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected User Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Community Chat Routes */}
              <Route
                path="/community"
                element={
                  <ProtectedRoute>
                    <ChatList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/community/chat/:userId"
                element={
                  <ProtectedRoute>
                    <ChatRoom />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Routes (nested) */}
              <Route
                path="/teacher"
                element={
                  <RoleBasedRoute role="teacher" redirectTo="/dashboard">
                    <TeacherLayout />
                  </RoleBasedRoute>
                }
              >
                <Route index element={<TeacherDashboardHome />} />
                <Route path="dashboard" element={<TeacherDashboardHome />} />
                <Route path="courses" element={<TeacherCourses />} />
                <Route path="courses/new" element={<TeacherCreateCourse />} />
                <Route path="profile" element={<TeacherProfile />} />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <RoleBasedRoute role="admin" redirectTo="/dashboard">
                    <AdminDashboard />
                  </RoleBasedRoute>
                }
              />

              
              
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
