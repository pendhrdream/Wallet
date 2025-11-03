import { Credential } from "../api";

type Props = {
  credential: Credential | null;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, kind?: "success" | "error" | "info") => void;
};

export default function DeleteSection({ credential, onDelete, notify }: Props) {
  const handleDelete = async () => {
    if (!credential) return;
    if (!confirm(`Are you sure you want to delete "${credential.type.join(', ')}" credential?`)) return;
    
    try {
      await onDelete(credential.id);
      notify("Credential deleted successfully", "success");
    } catch (e: any) {
      notify(e.message || "Failed to delete credential", "error");
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold mb-4">Delete</h2>
      <button
        className="btn w-full text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
        onClick={handleDelete}
        disabled={!credential}
      >
        Delete Credential
      </button>
    </div>
  );
}

