import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuth } = useContext(AuthContext);

  return isAuth ? children : <Navigate to="/auth" replace />;
}
