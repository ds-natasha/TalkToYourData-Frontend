"use client";
import { useState, useEffect } from "react";

import styles from "./uploads.module.css";
import { useRouter } from "next/navigation";
import { FaDatabase, FaBrain, FaSearch, FaLock, FaFolder, FaFileAlt, FaChevronRight, FaChevronDown } from "react-icons/fa";
export default function UploadsPage() {
const [uploads, setUploads] = useState([]);
const router = useRouter();


const [categories, setCategories] = useState([]);
const [openFolders, setOpenFolders] = useState({});
const getUploads = async () => {
const res = await fetch("/api/uploads/");
const data = await res.json();
setUploads(data);
};


useEffect(() => {
getUploads();
    getCategories();
}, []);


const getCategories = async () => {
    try {
        const res = await fetch("/api/categories/");
        const data = await res.json();
        setCategories(data.categories);

        // Set initial state for open folders (all closed by default)
        const initialOpenState = {};
        data.categories.forEach(category => {
            initialOpenState[category] = false;
        });
        setOpenFolders(initialOpenState);
    } catch (error) {
        console.error("Failed to fetch categories:", error);
    }
};


const deleteUpload = async (id) => {
if (!confirm("Delete this upload?")) return;
await fetch(`/api/uploads/${id}`, { method: "DELETE" });
getUploads();
};

const toggleFolder = (category) => {
    setOpenFolders(prevOpenFolders => ({
        ...prevOpenFolders,
        [category]: !prevOpenFolders[category]
    }));
};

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

const refreshData = () => {
getCategories();
getUploads();
};


return (
<div className={styles.container}>



{/* HERO */}
<div className={styles.hero}>
<h1 className={styles.title}>Talk to your DATA</h1>
<p className={styles.description}>
Transform your documents into actionable intelligence with AI-powered data interaction. Upload files securely and unlock deep, contextual understanding across your data.
Search smarter with fast semantic retrieval that finds meaning, not just keywords. Gain instant insights from your documents—accurate, secure, and effortless.
</p>
{/* </div> */}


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
onClick={() => router.push("/upload")}
>
+ Add New
</button>
</div>
    <div>
        {categories.map(category => (
            <div key={category} className={styles.categoryContainer}>
                <div className={styles.categoryHeader} onClick={() => toggleFolder(category)}>
                    <span className={styles.folderIcon}>
                        {openFolders[category] ? <FaChevronDown size={20} /> : <FaChevronRight size={20} />}
                        <FaFolder size={20} />
                    </span>
                    {category}
                </div>
                {openFolders[category] && (
                    <ul className={styles.uploadList}>
                        {(groupedUploads[category] || []).map(upload => (
                            <li key={upload.id} className={styles.uploadItem}>
                                <FaFileAlt size={16} className={styles.fileIcon} />
                                <span className={styles.uploadTitle}>{upload.title}</span>
                                <button
                                    className={styles.deleteButton}
                                    onClick={() => deleteUpload(upload.id)}
                                >
                                    Delete
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        ))}
        </div>
</div>
);
}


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
