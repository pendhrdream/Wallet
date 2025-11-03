import { Credential } from "../api";

type Props = {
  credential: Credential | null;
  onClose: () => void;
  notify: (msg: string, kind?: "success" | "error" | "info") => void;
};

export default function CredentialDetails({ credential, onClose, notify }: Props) {
  if (!credential) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(credential, null, 2));
    notify("Credential JSON copied", "success");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="card w-full max-w-4xl max-h-[90vh] overflow-hidden animate-fadeIn">
        <div className="flex items-center justify-between mb-6 p-6 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <span className="text-indigo-600 text-xl">📄</span>
            </div>
            <h3 className="text-xl font-bold text-slate-800">Credential Details</h3>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary px-4" onClick={copy}>📋 Copy JSON</button>
            <button className="btn px-4" onClick={onClose}>✕ Close</button>
          </div>
        </div>
        <div className="overflow-auto bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 rounded-xl p-6 m-6">
          <pre className="text-xs leading-relaxed font-mono text-slate-700">{JSON.stringify(credential, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
