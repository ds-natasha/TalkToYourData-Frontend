"use client";
import { useState, useEffect } from "react";

import styles from "./uploads.module.css";
import { useRouter } from "next/navigation";
import { FaDatabase, FaBrain, FaSearch, FaLock, FaFolder } from "react-icons/fa";

const UploadsPage = () => {
    const [uploads, setUploads] = useState([]);
    const [categoriesList, setCategoriesList] = useState([]);
    const router = useRouter();

    const getUploads = async () => {
        try {
            const res = await fetch("/api/uploads/");
            const data = await res.json();
            setUploads(data);
        } catch (error) {
            console.error("Failed to fetch uploads:", error);
        }
    };

    const getCategories = async () => {
        try {
            const res = await fetch("/api/categories/");
            const data = await res.json();
            setCategoriesList(data.categories || []);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        }
    };

    useEffect(() => {
        getUploads();
        getCategories();
    }, []);

    const groupUploadsByCategory = (uploads) => {
        return uploads.reduce((acc, upload) => {
            const category = upload.category || 'Uncategorized';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(upload);
            return acc;
        }, {});
    };

    const groupedUploads = groupUploadsByCategory(uploads);

    // Combine fetched categories and those derived from uploads
    // Use Set to ensure uniqueness
    const allCategories = new Set(categoriesList);

    // Add "Uncategorized" if there are uncategorized uploads
    if (groupedUploads['Uncategorized'] && groupedUploads['Uncategorized'].length > 0) {
        allCategories.add('Uncategorized');
    }

    // Add any other categories found in uploads that might not be in the list (though list should cover it)
    Object.keys(groupedUploads).forEach(cat => allCategories.add(cat));

    const sortedCategories = Array.from(allCategories).sort();

    return (
        <div className={styles.container}>
            {/* HERO */}
            <div className={styles.hero}>
                <h1 className={styles.title}>Talk to your DATA</h1>
                <p className={styles.description}>
                    Transform your documents into actionable intelligence with AI-powered data interaction. Upload files securely and unlock deep, contextual understanding across your data.
                    Search smarter with fast semantic retrieval that finds meaning, not just keywords. Gain instant insights from your documents—accurate, secure, and effortless.
                </p>

                {/* TECH POINTS */}
                <div className={styles.techCard}>
                    <FaDatabase className={styles.techIcon} />
                    <span>Data-aware document processing</span>
                </div>

                <div className={styles.techCard}>
                    <FaBrain className={styles.techIcon} />
                    <span>AI-driven contextual understanding</span>
                </div>

                <div className={styles.techCard}>
                    <FaSearch className={styles.techIcon} />
                    <span>Fast semantic search & retrieval</span>
                </div>

                <div className={styles.techCard}>
                    <FaLock className={styles.techIcon} />
                    <span>Secure file storage & access</span>
                </div>
            </div>

            {/* ACTION BAR */}
            <div className={styles.headerRow}>
                <button
                    className={styles.addButton}
                    onClick={() => router.push("/uploads/new-category")}
                >
                    + Create Category
                </button>
            </div>

            <div className={styles.folderGrid}>
                {sortedCategories.length > 0 ? (
                    sortedCategories.map(category => (
                        <div
                            key={category}
                            className={styles.folderCard}
                            onClick={() => router.push(`/uploads/category/${encodeURIComponent(category)}`)}
                        >
                            <FaFolder className={styles.folderIconLarge} />
                            <div className={styles.folderName}>{category}</div>
                            <div className={styles.folderCount}>
                                {groupedUploads[category]?.length || 0} files
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No uploads found.</p>
                )}
            </div>
        </div >
    );
}

export default UploadsPage;


// "use client";

// import { useState, useEffect } from "react";
// import UploadTable from "@/components/UploadTable";
// import styles from "./uploads.module.css";
// import { useRouter } from "next/navigation";

// export default function UploadsPage() {
//     const [uploads, setUploads] = useState([]);
//     const router = useRouter();

//     const getUploads = async () => {
//         const res = await fetch("/api/uploads/");
//         console.log("Fetch uploads response:", res);
//         const data = await res.json();
//         setUploads(data);
//     };

//     useEffect(() => {
//         getUploads();
//     }, []);

//     const deleteUpload = async (id) => {
//         if (!confirm("Delete this upload?")) return;
//         await fetch(`/api/uploads/${id}`, { method: "DELETE" });
//         getUploads();
//     };

//     return (
//         <div className={styles.container}>
//             <h1 className={styles.title}>Uploads</h1>

//         <div className={styles.headerRow}>
//         <button className={styles.addButton}
//          onClick={() => router.push("/upload")}>
//             Add New
//             </button>
//         </div>
//             <table className={styles.table}>
//                 <thead className={styles.thead}>
//                     <tr>
//                         <th className={styles.th}>Title</th>
//                         <th className={styles.th}>Description</th>
//                         <th className={styles.th}>Subtitle</th>
//                         <th className={styles.th}>File</th>
//                         <th className={styles.th}>Actions</th>
//                     </tr>
//                 </thead>

//                 {/*──── TABLE BODY ────*/}
//                 <tbody>
//                     <UploadTable uploads={uploads} onDelete={deleteUpload} />
//                 </tbody>
//             </table>
//         </div>
//     );
// }
