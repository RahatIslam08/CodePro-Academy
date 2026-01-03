import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginModal from "./LoginModal";

const Login = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true); // modal opens by default
  const [user, setUser] = useState(null);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    console.log("Logged in user:", loggedInUser);
    // Redirect to home page for all users
    navigate("/");
    // Small delay to ensure state is updated
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  const handleClose = () => {
    setIsOpen(false);
    navigate("/");
  };

  return (
    <div>
      <LoginModal
        isOpen={isOpen}
        onClose={handleClose}
        onLoginSuccess={handleLoginSuccess}
      />
      {user && (
        <div className="p-4">
          <h2>Welcome {user.name}</h2>
          <p>Role: {user.role}</p>
        </div>
      )}
    </div>
  );
};

export default Login;
