import { Routes, Route } from "react-router-dom";
import LandingPage from "@/features/landing/LandingPage";
import UploadPage from "@/features/upload/UploadPage";
import WallPage from "@/features/wall/WallPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/e/:slug" element={<UploadPage />} />
      <Route path="/wall/:slug" element={<WallPage />} />
    </Routes>
  );
}
