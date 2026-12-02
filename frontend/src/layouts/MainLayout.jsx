import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AppLoader from "../components/AppLoader";
import { useAuth } from "../context/AuthContext";
import { useLoading } from "../context/LoadingContext";

export default function MainLayout() {
  const { user, loading: authLoading } = useAuth();
  const { isLoading: pageLoading } = useLoading();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (authLoading || pageLoading || !user) {
    return <AppLoader />;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isCollapsed={isCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setIsCollapsed((v) => !v)}
          isSidebarOpen={!isCollapsed}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}