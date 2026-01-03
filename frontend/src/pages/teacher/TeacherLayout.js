import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "../../components/ui/button";

const TeacherLayout = () => {
  return (
    <div className="min-h-[80vh] flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Teacher Dashboard
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Manage courses, students & profile
          </p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink
            to="/teacher/dashboard"
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm font-medium ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/teacher/courses"
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm font-medium ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            Courses
          </NavLink>
          <NavLink
            to="/teacher/profile"
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm font-medium ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            Profile
          </NavLink>
        </nav>
      </aside>

      {/* Mobile top nav */}
      <div className="md:hidden w-full bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="font-semibold text-gray-800">Teacher</span>
          <div className="flex gap-2 text-xs">
            <NavLink to="/teacher/dashboard">
              <Button variant="ghost" size="sm">
                Dashboard
              </Button>
            </NavLink>
            <NavLink to="/teacher/courses">
              <Button variant="ghost" size="sm">
                Courses
              </Button>
            </NavLink>
            <NavLink to="/teacher/profile">
              <Button variant="ghost" size="sm">
                Profile
              </Button>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default TeacherLayout;


