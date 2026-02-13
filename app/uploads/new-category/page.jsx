"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "../uploads.module.css";
import { FaArrowLeft } from "react-icons/fa";

export default function NewCategoryPage() {
    const router = useRouter();
    const [categoryName, setCategoryName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!categoryName.trim()) {
            alert("Please provide a category name.");
            return;
        }

        setLoading(true);
        try {
            // 1. Create the category
            const createRes = await fetch("/api/categories/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: categoryName.trim(),
                    description: description.trim()
                })
            });

            if (!createRes.ok) {
                const err = await createRes.json();
                throw new Error(err.message || "Failed to create category");
            }

            router.push("/uploads");
        } catch (error) {
            console.error(error);
            alert(error.message || "Error creating category.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <button className={styles.backButton} onClick={() => router.back()}>
                <FaArrowLeft /> Back
            </button>

            <h1 className={styles.title} style={{ marginTop: "40px" }}>Create New Category</h1>

            <div className={styles.formGroup} style={{ maxWidth: '600px', margin: '0 auto 40px' }}>
                <label className={styles.label} style={{ display: 'block', marginBottom: '10px', fontSize: '1.1rem' }}>Category Name</label>
                <input
                    type="text"
                    className={styles.input}
                    placeholder="e.g., Financial Reports"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    style={{ width: '100%', padding: '12px', fontSize: '1rem' }}
                />
            </div>

            <div className={styles.formGroup} style={{ maxWidth: '600px', margin: '0 auto 40px' }}>
                <label className={styles.label} style={{ display: 'block', marginBottom: '10px', fontSize: '1.1rem' }}>Description (Optional)</label>
                <textarea
                    className={styles.textarea}
                    placeholder="Brief description of this category..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ width: '100%', padding: '12px', fontSize: '1rem', minHeight: '100px' }}
                />
            </div>

            <div className={styles.headerRow} style={{ justifyContent: 'center' }}>
                <button
                    className={styles.addButton}
                    onClick={handleCreate}
                    disabled={loading || !categoryName.trim()}
                    style={{ padding: "12px 30px", fontSize: "1.1rem" }}
                >
                    {loading ? "Creating..." : "Create Category"}
                </button>
            </div>
        </div>
    );
}
