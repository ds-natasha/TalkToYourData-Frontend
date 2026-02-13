"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import UploadTable from "@/components/UploadTable";
import styles from "../../uploads.module.css";
import { FaArrowLeft } from "react-icons/fa";

export default function CategoryPage() {
    const params = useParams();
    const router = useRouter();
    const [uploads, setUploads] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [errorModal, setErrorModal] = useState({ show: false, message: '' });
    const categoryName = decodeURIComponent(params.category);

    const getUploads = async () => {
        try {
            const res = await fetch("/api/uploads/");
            const data = await res.json();
            // Filter by category
            const filtered = data.filter(u => {
                const cat = u.category || 'Uncategorized';
                return cat === categoryName;
            });
            setUploads(filtered);
        } catch (error) {
            console.error("Failed to fetch uploads:", error);
        }
    };

    useEffect(() => {
        if (params.category) {
            getUploads();
        }
    }, [params.category]);

    const deleteUpload = async (id) => {
        if (!confirm("Delete this upload?")) return;
        await fetch(`/api/uploads/${id}`, { method: "DELETE" });
        getUploads();
    };

    const confirmDeleteCategory = async () => {
        try {
            const res = await fetch(`/api/categories/${encodeURIComponent(categoryName)}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                router.push('/uploads');
            } else {
                const errData = await res.json();
                setShowDeleteModal(false);
                setErrorModal({ show: true, message: errData.detail || 'Failed to delete category' });
            }
        } catch (e) {
            console.error(e);
            setShowDeleteModal(false);
            setErrorModal({ show: true, message: 'Error deleting category' });
        }
    };

    return (
        <div className={styles.container}>
            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                }}>
                    <div style={{
                        background: '#ffffff',
                        padding: '24px',
                        borderRadius: '12px',
                        maxWidth: '400px',
                        width: '90%',
                        textAlign: 'center',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                        border: '1px solid #e5e7eb'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '12px', color: '#111827' }}>Delete Category</h3>
                        <p style={{ color: '#4b5563', marginBottom: '24px' }}>
                            Are you sure you want to delete category <strong>"{categoryName}"</strong>?
                            <br /><span style={{ fontSize: '0.9em', color: '#6b7280' }}>(Action cannot be undone)</span>
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    background: '#e5e7eb',
                                    color: '#374151',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteCategory}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    background: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Modal */}
            {errorModal.show && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1100, // Higher than delete modal if needed
                }}>
                    <div style={{
                        background: '#ffffff',
                        padding: '24px',
                        borderRadius: '12px',
                        maxWidth: '400px',
                        width: '90%',
                        textAlign: 'center',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                        border: '1px solid #e5e7eb'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '12px', color: '#ef4444' }}>Error</h3>
                        <p style={{ color: '#4b5563', marginBottom: '24px' }}>
                            {errorModal.message}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <button
                                onClick={() => setErrorModal({ show: false, message: '' })}
                                style={{
                                    padding: '8px 24px',
                                    borderRadius: '6px',
                                    background: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button className={styles.backButton} onClick={() => router.push("/uploads")}>
                <FaArrowLeft /> Back
            </button>

            <h1 className={styles.title} style={{ marginTop: '40px' }}>
                {categoryName}
            </h1>

            <div className={styles.headerRow}>
                <button
                    className={styles.addButton}
                    onClick={() => router.push(`/chat/category/${encodeURIComponent(categoryName)}`)}
                    style={{ marginRight: '10px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                >
                    Talk To Your Data
                </button>
                <button
                    className={styles.addButton}
                    onClick={() => router.push(`/upload?category=${encodeURIComponent(categoryName)}`)}
                >
                    + Add New File
                </button>
                <button
                    className={styles.addButton}
                    onClick={() => setShowDeleteModal(true)}
                    style={{ background: '#ef4444', marginLeft: '10px' }}
                >
                    Delete Category
                </button>
            </div>

            <table className={styles.table}>
                <thead className={styles.thead}>
                    <tr>
                        <th className={styles.th}>#</th>
                        <th className={styles.th}>Title</th>
                        <th className={styles.th}>Description</th>
                        <th className={styles.th}>Subtitle</th>
                        <th className={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <UploadTable uploads={uploads} onDelete={deleteUpload} />
                </tbody>
            </table>
        </div>
    );
}
