import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

// Guards routes so only authenticated users with the appropriate role can access them.
export default function ProtectedRoute({ children, requiredRole }) {
  const [isAllowed, setIsAllowed] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !user) {
      setIsAllowed(false);
      return;
    }

    const userData = JSON.parse(user);

    // Check if user has required role
    if (requiredRole && userData.role !== requiredRole) {
      setIsAllowed(false);
      return;
    }

    setIsAllowed(true);
  }, [requiredRole]);

  if (isAllowed === null) {
    return <div>Loading...</div>;
  }

  if (!isAllowed) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}
