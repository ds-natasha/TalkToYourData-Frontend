"use client";


import { useRouter } from "next/navigation";
import styles from "@/app/uploads/uploads.module.css";


export default function UploadRow({ item, onDelete, index }) {
    const router = useRouter();


    return (
        <tr className={styles.row}>
            {/* Serial No. */}
            <td className={styles.cellMuted}>
                {index}
            </td>
            <td className={styles.cell}>
                <strong>{item.title}</strong>
            </td>


            <td className={styles.cellMuted}>{item.description}</td>
            <td className={styles.cellMuted}>{item.subtitle}</td>





            <td className={styles.actions}>
                <button
                    className={`${styles.actionButton} ${styles.viewButton}`}
                    onClick={() => router.push(`/uploads/${item.id}`)}
                >
                    View
                </button>


                <button
                    className={`${styles.actionButton} ${styles.editButton}`}
                    onClick={() => router.push(`/uploads/${item.id}/edit`)}
                >
                    Edit
                </button>


                <button
                    className={`${styles.actionButton} ${styles.deleteButton}`}
                    onClick={() => onDelete(item.id)}
                >
                    Delete
                </button>
            </td>
        </tr>
    );
}

// "use client";

// import styles from "@/app/uploads/uploads.module.css";

// export default function UploadRow({ item, onDelete }) {
//     return (
//         <tr className={styles.row}>
//             <td className={styles.cell}>{item.title}</td>
//             <td className={styles.cell}>{item.description}</td>
//             <td className={styles.cell}>{item.subtitle}</td>

//             <td className={styles.cell}>
//                 <a
//                     href={item.media_url}
//                     target="_blank"
//                     className={`${styles.button} ${styles.viewButton}`}
//                     onClick={() => window.location.href = `/uploads/${item.id}`}
//                 >
//                     View
//                 </a>
//             </td>

//             <td className={styles.cell}>
//                 <button
//                     className={`${styles.button} ${styles.viewButton}`}
//                     onClick={() => window.location.href = `/uploads/${item.id}/edit`}
//                 >
//                     Edit
//                 </button>

//                 <button
//                     className={`${styles.button} ${styles.deleteButton}`}
//                     onClick={() => onDelete(item.id)}
//                 >
//                     Delete
//                 </button>
//             </td>
//         </tr>
//     );
// }
