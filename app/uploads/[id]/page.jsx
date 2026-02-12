import UploadView from "@/components/UploadView";

export default async function ViewUpload({ params }) {

    const { id } = await params;   // ⬅ Correct for Next 15

    return (
        <UploadView id={id} />
    );
}
