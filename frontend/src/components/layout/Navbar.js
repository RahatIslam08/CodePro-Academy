import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { FaCode, FaBars, FaTimes, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import LoginModal from "../../pages/auth/LoginModal";
import RegisterModal from "../../pages/auth/RegisterModal";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(true);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLoginSuccess = (loggedInUser) => {
    if (loggedInUser.role === "admin") {
      navigate("/admin");
    } else if (loggedInUser.role === "teacher") {
      navigate("/teacher");
    } else {
      navigate("/");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsOpen(false);
  };

  // Role badge color mapping
  const roleBadge = {
    admin: "bg-red-100 text-red-700",
    teacher: "bg-blue-100 text-blue-700",
    student: "bg-green-100 text-green-700",
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-3">
            {logoLoaded ? (
              <img
                src="/logo-codepro.png"
                alt="Codepro Academy logo"
                className="h-9 w-9 rounded-xl shadow-soft"
                onError={() => setLogoLoaded(false)}
              />
            ) : (
              <FaCode className="text-3xl text-primary-600" />
            )}
            <span className="text-2xl font-bold text-gray-900">
              Codepro Academy
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/courses" className="nav-link">Courses</Link>
            <Link to="/code" className="nav-link">Code Editor</Link>
            <Link to="/students" className="nav-link">Students</Link>
            <Link to="/teacher" className="nav-link">Teachers</Link>
            <Link to="/community" className="nav-link">Community</Link>

            {/* Admin Panel ONLY */}
            {user?.role === "admin" && (
              <Link to="/admin" className="nav-link">Admin Panel</Link>
            )}
          </div>

          {/* AUTH (RIGHT SIDE) */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">

                {/* MERGED USER INFO */}
                <div className="flex items-center gap-3 px-3 py-1.5 bg-gray-50 rounded-lg border shadow-sm">
                  <FaUserCircle className="text-2xl text-gray-700" />

                  <span className="text-gray-800 font-medium">
                    {user?.name}
                  </span>

                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${roleBadge[user?.role]}`}
                  >
                    {user?.role}
                  </span>
                </div>

                {/* LOGOUT */}
                <button
                  onClick={handleLogout}
                  className="btn-outline flex items-center gap-2"
                >
                  <FaSignOutAlt />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Login
                </button>
                <button
                  onClick={() => setIsRegisterOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700"
          >
            {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden bg-white border-t">
          <Link className="mobile-link" to="/" onClick={() => setIsOpen(false)}>Home</Link>
          <Link className="mobile-link" to="/courses" onClick={() => setIsOpen(false)}>Courses</Link>
          <Link className="mobile-link" to="/code" onClick={() => setIsOpen(false)}>Code Editor</Link>
          <Link className="mobile-link" to="/students" onClick={() => setIsOpen(false)}>Students</Link>
          <Link className="mobile-link" to="/teacher" onClick={() => setIsOpen(false)}>Teachers</Link>
          <Link className="mobile-link" to="/community" onClick={() => setIsOpen(false)}>Community</Link>

          {user?.role === "admin" && (
            <Link className="mobile-link" to="/admin" onClick={() => setIsOpen(false)}>Admin Panel</Link>
          )}

          {isAuthenticated ? (
            <>
              {/* MOBILE USER INFO */}
              <div className="px-4 py-3 flex items-center gap-3 border-t bg-gray-50">
                <FaUserCircle className="text-2xl text-gray-700" />
                <span className="font-medium text-gray-800">{user?.name}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${roleBadge[user?.role]}`}>
                  {user?.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 flex gap-2 text-gray-700"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="mobile-link"
                onClick={() => {
                  setIsLoginOpen(true);
                  setIsOpen(false);
                }}
              >
                Login
              </button>
              <button
                className="mobile-link"
                onClick={() => {
                  setIsRegisterOpen(true);
                  setIsOpen(false);
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      )}

      {/* MODALS */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </nav>
  );
};

export default Navbar;
