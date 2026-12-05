import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { ROLE_HOME } from "../roles";
import { Loading } from "./UI";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading className="p-8" />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }
  return children;
}
