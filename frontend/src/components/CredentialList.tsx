import { useMemo, useState } from "react";
import { Credential, shareLink } from "../api";

type Props = {
  items: Credential[];
  loading: boolean;
  error: string | null;
  onView: (c: Credential) => void;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, kind?: "success" | "error" | "info") => void;
};

export default function CredentialList({ items, loading, error, onView, onDelete, notify }: Props) {
  const [filter, setFilter] = useState("");
  const filtered = useMemo(() => {
    if (!filter.trim()) return items;
    const q = filter.toLowerCase();
    return items.filter((c) => c.id.toLowerCase().includes(q) || c.type.join(",").toLowerCase().includes(q));
  }, [items, filter]);

  const copyJson = async (c: Credential) => {
    await navigator.clipboard.writeText(JSON.stringify(c, null, 2));
    notify("Credential JSON copied", "success");
  };
  const copyShare = async (c: Credential) => {
    await navigator.clipboard.writeText(shareLink(c.id));
    notify("Share link copied", "success");
  };

  return (
    <div className="card p-6 animate-fadeIn shadow-xl">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <span className="text-indigo-600 text-lg">📋</span>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Your Credentials</h2>
        </div>
        <input
          className="input max-w-xs"
          placeholder="Search by id or type…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <div className="text-sm text-slate-500 font-medium">Loading credentials...</div>
          </div>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-sm text-red-700 font-medium">
          ⚠️ {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-4xl">📭</span>
          </div>
          <p className="text-slate-600 font-medium text-base mb-1">No credentials yet</p>
          <p className="text-slate-400 text-sm">Issue your first credential using the form on the left</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="py-3 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">ID</th>
                <th className="py-3 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Type</th>
                <th className="py-3 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Issued</th>
                <th className="py-3 px-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Expires</th>
                <th className="py-3 px-2 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-slate-200 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-2 font-mono text-xs text-slate-700">{c.id.substring(0, 8)}...</td>
                  <td className="py-3 px-2">
                    <div className="flex flex-wrap gap-1.5">
                      {c.type.map((t) => (
                        <span key={t} className="badge">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-sm text-slate-600">{new Date(c.issuedAt).toLocaleDateString()}</td>
                  <td className="py-3 px-2 text-sm text-slate-600">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : <span className="text-slate-400">-</span>}</td>
                  <td className="py-3 px-2">
                    <div className="flex justify-end gap-2 flex-wrap">
                      <button className="btn text-xs px-3 py-1.5" onClick={() => onView(c)}>👁️ View</button>
                      <button className="btn text-xs px-3 py-1.5" onClick={() => copyJson(c)}>📋 Copy</button>
                      <button className="btn text-xs px-3 py-1.5" onClick={() => copyShare(c)}>🔗 Share</button>
                      <button
                        className="btn text-xs px-3 py-1.5 text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
                        onClick={async () => {
                          if (!confirm("Delete this credential?")) return;
                          try {
                            await onDelete(c.id);
                            notify("Credential deleted", "success");
                          } catch (e: any) {
                            notify(e.message || "Delete failed", "error");
                          }
                        }}>
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
