"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "@/lib/axiosClient";
import styles from "@/app/uploads/uploads.module.css";

const UploadPortal = () => {
  const [contentType, setContentType] = useState("pdf");
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadId, setUploadId] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingProgress, setProcessingProgress] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  // File size limits in bytes
  const FILE_SIZE_LIMITS = {
    pdf: 500 * 1024 * 1024, // 500MB
    doc: 100 * 1024 * 1024, // 100MB
    video: 5 * 1024 * 1024 * 1024, // 5GB
    audio: 2 * 1024 * 1024 * 1024, // 2GB
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) {
      setFile(null);
      setStatus("");
      return;
    }

    // Determine file type
    let fileType = contentType;
    if (contentType === "pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      fileType = "video"; // Default to video for non-PDF files
    }
    if (contentType === "doc" && !selectedFile.name.toLowerCase().match(/\.(doc|docx)$/)) {
      fileType = "video";
    }

    // Check file size
    const maxSize = FILE_SIZE_LIMITS[fileType] || FILE_SIZE_LIMITS.video;
    if (selectedFile.size > maxSize) {
      const maxSizeGB = (maxSize / (1024 * 1024 * 1024)).toFixed(1);
      setStatus(`File size exceeds limit (max: ${maxSizeGB}GB)`);
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setStatus(""); // Clear error if file size is valid
  };

  const handleUrlChange = (e) => {
    setUrl(e.target.value);
  };

  const handleContentTypeChange = (e) => {
    setContentType(e.target.value);
    setFile(null);
    setUrl("");
    setStatus("");
  };

  useEffect(() => {
    if (!uploadId) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`/api/uploads/${uploadId}/status`);
        const currentStatus = res.data.status;

        setStatus(currentStatus);

        // Update progress based on status
        if (currentStatus === "pending") {
          setProcessingProgress(10);
        } else if (currentStatus === "Processing") {
          setProcessingProgress(50);
        } else if (currentStatus === "Processing Complete") {
          setProcessingProgress(100);
          clearInterval(interval);
          setLoading(false);
        } else if (currentStatus === "failed") {
          setProcessingProgress(0);
          clearInterval(interval);
          setLoading(false);
        }
      } catch (err) {
        console.error("Status check failed", err);
        setStatus("⚠️ Failed to fetch processing status");
        clearInterval(interval);
        setLoading(false);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [uploadId]);

  const handleSubmit = async () => {
    if (contentType === "youtube") {
      if (!url) {
        setStatus("Please enter a URL first.");
        return;
      }

      const ytRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/;
      if (!ytRegex.test(url)) {
        setStatus("ot a valid YouTube link");
        return;
      }

      setLoading(true);
      setStatus("Processing");
      try {
        const response = await axios.post("/api/upload/link", {
          url,
          title,
          subtitle,
          description,
          category: categoryParam, // Pass category here
        });
        const id = response.data.id;
        setUploadId(id);
        setStatus("Upload started...");
      } catch (error) {
        console.error(error);
        setStatus("Link processing failed. Please try again.");
        setLoading(false);
      }
    } else {
      if (!file) {
        setStatus("Please select a file first.");
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("subtitle", subtitle);
      formData.append("description", description);
      if (categoryParam) {
        formData.append("category", categoryParam);
      }

      setLoading(true);
      setUploadProgress(0);
      setProcessingProgress(0);
      setStatus("Uploading...");

      try {
        // Upload directly to backend with progress tracking
        const response = await axios.post(
          "http://192.168.8.75:8094/upload/file",
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (progressEvent) => {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress(percentCompleted);
              setStatus(`Uploading: ${percentCompleted}%`);
            },
            timeout: 3600000, // 1 hour timeout for large files
          }
        );
        const id = response.data.id;
        setUploadId(id);
        setUploadProgress(100);
        setStatus("Upload complete! Processing...");
      } catch (error) {
        console.error(error);
        if (error.response?.status === 413) {
          setStatus("File too large. Max 5GB allowed.");
        } else if (error.code === "ECONNABORTED") {
          setStatus("Upload timeout. Connection lost.");
        } else {
          setStatus("Upload failed. Please try again.");
        }
        setLoading(false);
        setUploadProgress(0);
      }
    }
  };

  const getAcceptType = () => {
    switch (contentType) {
      case "pdf":
        return ".pdf";
      case "doc":
        return ".docx";
      case "audio":
        return ".mp3,.wav,.m4a";
      case "video":
        return ".mp4";
      default:
        return "*";
    }
  };

  return (
    <div className={styles.container}>
      <button onClick={() => router.back()} className={styles.addButton}>
        &larr; All Uploads
      </button>
      <h2 className={styles.title}>Upload Portal</h2>

      <div className={styles.formGroup}>
        <label className={styles.label}>Title:</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={styles.input}
          placeholder="Enter title"
          required
        />
        {!title.trim() && (
          <span className={styles.error}>Title is required</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Subtitle:</label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className={styles.input}
          placeholder="Enter subtitle"
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Description:</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={styles.textarea}
          placeholder="Enter description"
        />
      </div>

      {categoryParam && (
        <div className={styles.formGroup}>
          <label className={styles.label}>Category:</label>
          <input
            type="text"
            value={categoryParam}
            disabled
            className={styles.input}
            style={{ backgroundColor: "#f0f0f0", color: "#555" }}
          />
        </div>
      )}

      <div className={styles.formGroup}>
        <label className={styles.label}>Select Content Type:</label>
        <select
          value={contentType}
          onChange={handleContentTypeChange}
          className={styles.select}
        >
          <option value="pdf">PDF Document</option>
          <option value="doc">Word Document</option>
          <option value="audio">Audio File</option>
          <option value="video">Video File</option>
          {/* <option value="youtube">YouTube Link</option> */}
        </select>
      </div>

      <div className={styles.uploadSection}>
        {contentType === "youtube" ? (
          <input
            type="text"
            placeholder="Enter YouTube URL"
            value={url}
            onChange={handleUrlChange}
            className={styles.input}
          />
        ) : (
          <>
            <input
              type="file"
              onChange={handleFileChange}
              accept={getAcceptType()}
              className={styles.input}
            />
            {file && (
              <div style={{ marginTop: "8px", fontSize: "14px", color: "#666" }}>
                📁 {file.name} ({(file.size / (1024 * 1024)).toFixed(2)}MB)
              </div>
            )}
          </>
        )}

        <button
          onClick={handleSubmit}
          //   disabled={loading}{!title.trim()}
          className={styles.addButton}
          style={{ marginTop: 8 }}

        >
          {loading ? "Processing..." : "Submit"}
        </button>
      </div>

      {status && (
        <div>
          <div className={styles.status}>{status}</div>
          {status === "Processing Complete" && uploadId && (
            <button
              className={styles.addButton}
              style={{ marginTop: "16px" }}
              onClick={() => router.push(`/uploads/${uploadId}`)}
            >
              View Uploaded File
            </button>
          )}
          {loading && (uploadProgress > 0 || processingProgress > 0) && (
            <div style={{ marginTop: "16px" }}>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div>
                  <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>
                    Upload Progress: {uploadProgress}%
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "8px",
                      backgroundColor: "#e0e0e0",
                      borderRadius: "4px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${uploadProgress}%`,
                        backgroundColor: "#3b82f6",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              )}
              {processingProgress > 0 && (
                <div style={{ marginTop: uploadProgress > 0 ? "12px" : "0" }}>
                  <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>
                    Processing Progress: {processingProgress}%
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "8px",
                      backgroundColor: "#e0e0e0",
                      borderRadius: "4px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${processingProgress}%`,
                        backgroundColor: "#10b981",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadPortal;