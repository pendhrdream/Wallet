import { useState } from "react";
import SimpleCredentialList from "./components/SimpleCredentialList";
import ShareCredentialSection from "./components/ShareCredentialSection";
import DeleteSection from "./components/DeleteSection";
import CredentialDetails from "./components/CredentialDetails";
import IssueForm from "./components/IssueForm";
import VerifyPane from "./components/VerifyPane";
import { useCredentials } from "./hooks/useCredentials";
import type { Credential } from "./api";
import { shareLink } from "./api";

type Toast = { id: number; msg: string; kind: "success" | "error" | "info" };

export default function App() {
  const { items, loading, error, create, remove } = useCredentials();
  const [selected, setSelected] = useState<Credential | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = (msg: string, kind: Toast["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2500);
  };

  const handleIssue = async (payload: { type?: string[]; claims: Record<string, unknown>; expiresAt?: string }) => {
    try {
      await create(payload);
      notify("Credential issued successfully", "success");
      setShowIssueModal(false); // Close modal on success
    } catch (e: any) {
      notify(e.message || "Failed to issue credential", "error");
      // Don't close modal on error, so user can fix and try again
    }
  };

  const handleShareCopy = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(JSON.stringify(selected, null, 2));
    notify("Credential JSON copied", "success");
  };

  const handleShareLink = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(shareLink(selected.id));
    notify("Share link copied", "success");
  };
  
  return (
    <div className="min-h-screen bg-slate-100" style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <h1 className="text-2xl font-bold text-center text-slate-900">
            Verifiable Credential Wallet
          </h1>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-8 grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <SimpleCredentialList
            items={items}
            loading={loading}
            error={error}
            onShare={(c) => setSelected(c)}
          />
          <ShareCredentialSection
            credential={selected}
            onCopy={handleShareCopy}
            onLink={handleShareLink}
            onView={() => {
              if (selected) {
                setShowDetails(true);
              }
            }}
          />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="card p-6">
            <button
              className="btn-primary w-full py-3 text-base font-semibold"
              onClick={() => setShowIssueModal(true)}
            >
              Issue Credential
            </button>
          </div>
          
          <VerifyPane notify={notify} />
          
          <DeleteSection
            credential={selected}
            onDelete={remove}
            notify={notify}
          />
        </div>
      </main>

      {/* Issue Credential Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="card w-full max-w-2xl max-h-[90vh] overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between mb-6 p-6 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <span className="text-indigo-600 text-xl">✨</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Issue Credential</h3>
              </div>
              <button 
                className="btn px-4" 
                onClick={() => setShowIssueModal(false)}
              >
                ✕ Close
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <IssueForm
                onIssue={handleIssue}
                notify={notify}
              />
            </div>
          </div>
        </div>
      )}

      {/* Credential Details Modal */}
      {showDetails && selected && (
        <CredentialDetails 
          credential={selected} 
          onClose={() => {
            setShowDetails(false);
            setSelected(null);
          }} 
          notify={notify} 
        />
      )}

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 space-y-3 z-50">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl px-4 py-3 text-sm font-semibold shadow-lg border-2 backdrop-blur-sm animate-fadeIn min-w-[300px]
              ${t.kind === "success" 
                ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 text-green-800" 
                : t.kind === "error" 
                ? "bg-gradient-to-r from-red-50 to-rose-50 border-red-300 text-red-800"
                : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 text-blue-800"}`}>
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {t.kind === "success" ? "✅" : t.kind === "error" ? "❌" : "ℹ️"}
              </span>
              <span>{t.msg}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
