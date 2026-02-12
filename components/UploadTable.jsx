"use client";


import UploadRow from "./UploadRow";


export default function UploadTable({ uploads, onDelete }) {
if (!uploads?.length) {
return (
<tr>
<td colSpan={6} style={{ textAlign: "center", padding: "15px" }}>
No uploads yet. Click <strong>Add New</strong> to get started.
</td>
</tr>
);
}


return (
<>
{uploads.map((item, idx) => (
    <UploadRow key={item.id} item={item} onDelete={onDelete} index={idx + 1}/>
))}
</>
);
}