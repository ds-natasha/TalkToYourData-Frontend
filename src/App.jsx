import React from "react";
import ChatWidget from "./components/chatWidget";
import PdfViewPage from "./components/PdfViewPage";
import AudioViewPage from "./components/AudioViewPage";
import UploadPortal from "../components/UploadPortal";

import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Main Chat Page */}
        <Route
          path="/"
          element={
            <div style={{ display: "flex", justifyContent: "center", marginTop: "40px" }}>
              <ChatWidget />
            </div>
          }
        />

        {/* PDF Viewer Page */}
        <Route path="/pdf-view" element={<PdfViewPage />} />

        {/* Upload Portal Page */}
        <Route path="/api/upload" element={<UploadPortal />} />

        {/* Audio Viewer Page */}
        <Route path="/audio-view" element={<AudioViewPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
