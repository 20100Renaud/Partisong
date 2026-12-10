import { useEffect, lazy, Suspense } from "react";

import { Routes, Route, Navigate } from "react-router-dom";

const Dashboard = lazy(() => import("./pages/SongDashboard"));
const DescriptionPage = lazy(() => import("./pages/DescriptionPage"));
const LyricsPage = lazy(() => import("./pages/LyricsPage"));
const PrintPage = lazy(() => import("./pages/PrintPage"));
const StudioPage = lazy(() => import("./pages/StudioPage"));

function Loading() {
  return <div className="page-loading">Loading...</div>;
}

export default function App() {
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && document.fullscreenElement) {
        document.exitFullscreen().catch(console.error);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/dashboard"
          element={<Dashboard toggleFullscreen={toggleFullscreen} />}
        />

        <Route
          path="/description/:id"
          element={<DescriptionPage toggleFullscreen={toggleFullscreen} />}
        />

        <Route
          path="/lyrics/:id"
          element={<LyricsPage toggleFullscreen={toggleFullscreen} />}
        />

        <Route
          path="/print/:id"
          element={<PrintPage toggleFullscreen={toggleFullscreen} />}
        />

        <Route
          path="/studio/:id"
          element={<StudioPage toggleFullscreen={toggleFullscreen} />}
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
