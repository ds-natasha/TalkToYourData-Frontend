"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import "pdfjs-dist/web/pdf_viewer.css";

export default function PdfViewPage() {
  const viewerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const fileUrl = searchParams.get("file");

//   useEffect(() => {
//     const url = new URLSearchParams(window.location.search).get("file");
//     setFileUrl(url);
//   }, []);

  useEffect(() => {
    if (!fileUrl) return;

    let workerInstance = null;

    const loadPdf = async () => {
      try {
        // Import pdf core (browser only)
        const pdfjsLib = await import("pdfjs-dist/build/pdf");

        // --- Strategy A: create real ES module worker ---
        try {
          const workerUrl = new URL(
            "pdfjs-dist/build/pdf.worker.mjs",
            import.meta.url
          );

          workerInstance = new Worker(workerUrl, { type: "module" });

          // use workerPort for real Worker instance
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          pdfjsLib.GlobalWorkerOptions.workerPort = workerInstance;
        } catch (errA) {
          console.warn("Strategy A failed, trying Strategy B:", errA);

          // --- Strategy B: use worker URL exported by bundler ---
          try {
            const workerModule = await import(
              "pdfjs-dist/build/pdf.worker.mjs"
            );

            if (workerModule && typeof workerModule.default === "string") {
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
            } else {
              throw new Error("workerModule.default is not a string URL");
            }
          } catch (errB) {
            console.warn("Strategy B failed, using CDN fallback:", errB);

            // --- Strategy C: CDN fallback ---
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            pdfjsLib.GlobalWorkerOptions.workerSrc =
              `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
          }
        }

        // Load the PDF
        const pdf = await pdfjsLib.getDocument(fileUrl).promise;

        const viewer = viewerRef.current;
        viewer.innerHTML = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.3 });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({
            canvasContext: context,
            viewport,
          }).promise;

            // make canvas responsive & centered (CSS + inline safety)
            canvas.style.display = "block";
            canvas.style.maxWidth = "100%";
            canvas.style.height = "auto";
            canvas.style.margin = "0 auto";

            // create wrapper and append canvas to it
            const pageWrapper = document.createElement("div");
            pageWrapper.className = "pdf-page-wrapper";
            pageWrapper.appendChild(canvas);

            // append wrapper to viewer
            viewer.appendChild(pageWrapper);
        }

        setLoading(false);
      } catch (err) {
        console.error("PDF Load Error:", err);
        setLoading(false);
      }
    };

    loadPdf();

    return () => {
      try {
        if (workerInstance?.terminate) workerInstance.terminate();
      } catch (_) {}
    };
  }, [fileUrl]);

  return (
    <div className="secure-pdf-container">
      {loading && <p>Loading PDF…</p>}
      <div ref={viewerRef} className="secure-pdf-viewer"></div>
      <div className="pdf-protect-overlay"></div>
    </div>
  );
}
