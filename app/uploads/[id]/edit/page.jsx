"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { use } from "react";
import styles from "@/app/uploads/uploads.module.css";

export default function EditUpload({ params }) {
    const { id } = params;
    const router = useRouter();

    const [form, setForm] = useState({
        title: "",
        subtitle: "",
        description: "",
        status: false,
    });

    useEffect(() => {
        fetch(`/api/uploads/${id}`)
            .then(res => res.json())
            .then(data =>
                setForm({
                    title: data.title || "",
                    subtitle: data.subtitle || "",
                    description: data.description || "",
                    // status: data.status || false,
                })
            );
    }, [id]);

    const updateUpload = async () => {
        await fetch(`/api/uploads/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(form),
            cache: "no-store",
        });

        router.push(`/uploads/${id}`);
        router.refresh();
    };

    return (
        <div className={styles.container}>
            <button onClick={() => router.back()} className={styles.addButton}>
                &larr; All Uploads
            </button>
            <h1 className={styles.title}>Edit Upload</h1>

            <form className={styles.form} onSubmit={(e) => { e.preventDefault(); updateUpload(); }}>
                <div className={styles.formGroup}>
                    <label className={styles.label}>Title</label>
                    <input
                        className={styles.input}
                        value={form.title}
                        onChange={e => setForm({ ...form, title: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Subtitle</label>
                    <input
                        className={styles.input}
                        value={form.subtitle}
                        onChange={e => setForm({ ...form, subtitle: e.target.value })}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Description</label>
                    <textarea
                        className={styles.textarea}
                        value={form.description}
                        onChange={e => setForm({ ...form, description: e.target.value })}
                        rows={4}
                    />
                </div>

                {/* <div className={styles.formGroup}>
                    <input
                        type="checkbox"
                        checked={form.status}
                        onChange={e => setForm({ ...form, status: e.target.checked })}
                    />
                    <label className={styles.label}>Active</label>
                </div> */}

                <button
                    type="submit"
                    className={`${styles.actionButton} ${styles.viewButton}`}
                >
                    Save Changes
                </button>
            </form>
        </div>
    );
}
