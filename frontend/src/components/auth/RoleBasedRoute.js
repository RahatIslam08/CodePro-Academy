import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const RoleBasedRoute = ({ children, role, redirectTo }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
const [loading,setLoading] = useState(false)
  useEffect(() => {
    setLoading(true);
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);

         setTimeout(() => {
          setLoading(false)
        }, 1000);
      console.log(parsedUser)
      } catch (err) {
        console.error("Failed to parse user from localStorage", err);
      }
    }
  }, []);

  if(loading){
    return <p>Loading....</p>
  }
  // If not authenticated → go to login
  // if (!isAuthenticated) {
  //   return <Navigate to="/login" />;
  // }


  // // If role doesn’t match → redirect
  // if (user?.role !== role) {
  //   return <Navigate to={redirectTo || "/"} />;
  // }

  // If everything matches → render children
  return children;
};

export default RoleBasedRoute;
