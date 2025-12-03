import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";

import AuthPage from "./pages/Log";
import { PrivateRoute } from "./router/PrivateRoute";

import { AppHeader } from "./components/app-header";
import { BottomNavigation } from "./components/bottom-navigation";

import { BookLoversLibraryScreen } from "./components/booklovers-library-screen";
import { BookLoversDiscoverScreen } from "./components/booklovers-discover-screen";
import { BookLoversSocialScreen } from "./components/booklovers-social-screen";
import { BookLoversProfileScreen } from "./components/booklovers-profile-screen";

export default function App() {
  const [activeTab, setActiveTab] = useState("library");
  const navigate = useNavigate();
 
  return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <AppHeader />

      <Routes>
        {/* AUTH */}
        <Route path="/auth" element={<AuthPage />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <BookLoversLibraryScreen />
            </PrivateRoute>
          }
        />

        <Route
          path="/library"
          element={
            <PrivateRoute>
              <BookLoversLibraryScreen />
            </PrivateRoute>
          }
        />

        <Route
          path="/discover"
          element={
            <PrivateRoute>
              <BookLoversDiscoverScreen />
            </PrivateRoute>
          }
        />

        <Route
          path="/social"
          element={
            <PrivateRoute>
              <BookLoversSocialScreen />
            </PrivateRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <BookLoversProfileScreen />
            </PrivateRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Navigation with props */}
      {localStorage.getItem("token") && (
        <BottomNavigation
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            navigate(`/${tab}`);
          }}
        />
      )}
    </div>
  );
}
