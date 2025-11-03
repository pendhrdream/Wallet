import { useState } from "react";

type Props = {
  onIssue: (payload: { type?: string[]; claims: Record<string, unknown>; expiresAt?: string }) => Promise<void>;
  notify: (msg: string, kind?: "success" | "error" | "info") => void;
};

export default function IssueForm({ onIssue, notify }: Props) {
  const [typeInput, setTypeInput] = useState("VerifiableCredential,GymMembership");
  const [claimsText, setClaimsText] = useState(`{\n  "memberId": "12345",\n  "level": "gold"\n}`);
  const [expiresAt, setExpiresAt] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let claims: Record<string, unknown>;
    try {
      claims = JSON.parse(claimsText);
      if (typeof claims !== "object" || claims === null) throw new Error("Claims must be a JSON object");
    } catch (err: any) {
      notify(`Invalid claims JSON: ${err.message}`, "error");
      return;
    }

    const type = typeInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await onIssue({ type, claims, expiresAt: expiresAt || undefined });
      notify("Credential issued", "success");
    } catch (err: any) {
      notify(err.message || "Failed to issue", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Type(s) (comma separated)</label>
          <input className="input" value={typeInput} onChange={(e) => setTypeInput(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Claims (JSON)</label>
          <textarea
            className="textarea h-40 font-mono text-xs"
            value={claimsText}
            onChange={(e) => setClaimsText(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Expires At (ISO 8601, optional)</label>
          <input className="input" placeholder="2026-01-01T00:00:00Z" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <button className="btn-primary px-4" disabled={submitting} type="submit">
            {submitting ? "Issuing..." : "Issue"}
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setTypeInput("VerifiableCredential,GymMembership");
              setClaimsText('{\n  "memberId": "12345",\n  "level": "gold"\n}');
              setExpiresAt("");
            }}>
            Reset
          </button>
        </div>
      </form>
  );
}
