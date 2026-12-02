
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./components/Layout/MainLayout";

import Dashboard from "./pages/Dashboard";
import Forecast from "./pages/Forecast";
import Cities from "./pages/Cities";
import Favorites from "./pages/Favorites";
import WeatherDetailsPage from "./pages/WeatherDetailsPage";
import Settings from "./pages/Settings";

const Radar = lazy(() => import("./pages/Radar"));

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/forecast" element={<Forecast />} />
        <Route path="/cities" element={<Cities />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route
          path="/radar"
          element={(
            <Suspense fallback={<p className="weather-inline-status">Đang tải bản đồ radar...</p>}>
              <Radar />
            </Suspense>
          )}
        />
        <Route path="/weather-details" element={<WeatherDetailsPage />} />
        <Route path="/weather-details/:city" element={<WeatherDetailsPage />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
