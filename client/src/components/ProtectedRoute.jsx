
import { Navigate, Outlet } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function ProtectedRoute() {
  const { owner } = useStore();

  return owner ? <Outlet /> : <Navigate to="/owner-login" replace />;
}
