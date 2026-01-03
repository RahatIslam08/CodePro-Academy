import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, admin }) => {
  if (!admin) {
    // Redirect to admin login if not authenticated
    return <Navigate to="/admin/login" />;
  }

  // You can add more dynamic role checks here
  if (admin.role !== "admin") {
    return <Navigate to="/" />; // redirect non-admin users
  }

  return children;
};

export default ProtectedRoute;