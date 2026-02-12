"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function AudioViewPage() {
  const audioRef = useRef(null);
  const searchParams = useSearchParams();
  const fileUrl = searchParams.get("file");

  // Load URL only in browser
//   useEffect(() => {
//     if (typeof window !== "undefined") {
//         const url = new URLSearchParams(window.location.search).get("file");
//         setFileUrl(url);
//     }
//     }, []);

  // Security logic
  useEffect(() => {
    const block = (e) => e.preventDefault();

    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("paste", block);

    if (audioRef.current) {
      audioRef.current.addEventListener("contextmenu", block);
    }

    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("paste", block);
    };
  }, []);

  return (
    <div className="audio-secure-container">
      <h2 style={{ width: "100%", textAlign: "center", margin: "0 0 20px 0" }}>
        Here's Your Audio
        </h2>

      {/* Render only when fileUrl is ready to avoid hydration mismatch */}
      {fileUrl && (
        <audio
          ref={audioRef}
          controls
          controlsList="nodownload noplaybackrate"
          className="audio-player"
          style={{ width: "60%", margin: "0 auto", display: "block", outline: "none" }}
        >
          <source src={fileUrl} type="audio/mpeg" />
        </audio>
      )}

      <div className="pdf-protect-overlay"></div>
    </div>
  );
}
