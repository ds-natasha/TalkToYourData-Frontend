"use client";
import { useEffect, useState } from "react";
import styles from "@/app/uploads/uploads.module.css";
import { useRouter } from "next/navigation";


export default function UploadView({ id }) {
  const [upload, setUpload] = useState(null);
  const router = useRouter();
  useEffect(() => {
    if (!id) return;

    fetch(`/api/uploads/${id}`)
      .then((res) => res.json())
      .then((data) => setUpload(data))
      .catch(console.error);
  }, [id]);

  if (!upload) return <p>Loading</p>;

  return <div className={styles.container}>
    <button onClick={() => router.back()} className={styles.addButton}>
      &larr; All Uploads
    </button>
    <h1 className={styles.title}>{upload.title}</h1>

    {upload.subtitle && <h2 className={styles.subtitle}>{upload.subtitle}</h2>}

    {upload.description && (
      <p className={styles.description}><b>Description:</b> {upload.description}</p>
    )}

    <p className={styles.metaInfo}>
      <b>Type:</b>{" "}
      {upload.content_type === 1 && "YouTube"}
      {upload.content_type === 2 && "Audio/Video"}
      {upload.content_type === 3 && "PDF"}

    </p>

    <p className={styles.metaInfo}>
      <b>Media URL:</b>
      <a
        href={`/api/uploads/${upload.id}/view`}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
        >
        {upload.media_url}
      </a>
    </p>
    {!upload.transcript && (
      <p>No transcript found.</p>
    )}

    {upload.transcript && (
  <>
    <div className={styles.headerRow}>
      <h3 className={styles.transcriptHeader}>Transcript</h3>

      
      <div className={styles.headerButtons}>
      <button
      className={`${styles.addButton} ${styles.editButton}`}
      onClick={() => router.push(`/uploads/${id}/edit`)}
      >
      Edit
      </button>

      <button className={styles.addButton}
         onClick={() => router.push(`/chat/stream/${id}`)}>
            Talk To Your Data
      </button>
      
      <a
        href={`http://192.168.8.75:8094/uploads/${id}/download_transcript`}
        download
        className={styles.headerButtons}
      >
        ⬇ Download Transcript
      </a>
      </div>

    </div>

    <pre className={styles.transcript}>
      {upload.transcript}
    </pre>
  </>
)}
  </div>

  
}

