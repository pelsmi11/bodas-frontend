import { Routes, Route } from "react-router-dom";
import { SessionProvider } from "@/features/session";
import LandingPage from "@/features/landing/LandingPage";
import UploadPage from "@/features/upload/UploadPage";
import WallPage from "@/features/wall/WallPage";

const App = () => {
  return (
    <SessionProvider>
      <Routes>
        <Route path="/" element={<p>en construcción</p>} />
        <Route path="/event/:eventToken" element={<LandingPage />} />
        <Route path="/event/:eventToken/upload" element={<UploadPage />} />
        <Route path="/event/:eventToken/wall" element={<WallPage />} />
      </Routes>
    </SessionProvider>
  );
}

export default App;
