import { useState } from "react";
import { verifyCredential } from "../api";

type Props = {
  notify: (msg: string, kind?: "success" | "error" | "info") => void;
};

export default function VerifyPane({ notify }: Props) {
  const [jsonText, setJsonText] = useState<string>("{\n  \n}");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<{ valid: boolean; error?: string } | null>(null);

  const handleVerify = async () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e: any) {
      notify("Invalid JSON", "error");
      return;
    }
    setVerifying(true);
    try {
      const res = await verifyCredential(parsed);
      setResult(res);
      notify(res.valid ? "Credential is VALID" : "Credential is INVALID", res.valid ? "success" : "error");
    } catch (e: any) {
      setResult(null);
      notify(e.message || "Verification error", "error");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold mb-4">Verify Credential</h2>
      <div className="space-y-4">
        <div>
          <textarea
            className="textarea h-32 font-mono text-sm"
            placeholder="Paste credential here..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />
        </div>
        <button className="btn-primary w-full py-2.5" onClick={handleVerify} disabled={verifying}>
          {verifying ? "Verifying…" : "Verify Credential"}
        </button>

        {result && (
          <div className={`rounded-lg px-4 py-3 text-sm font-medium border-2 ${
            result.valid 
              ? "bg-green-50 border-green-300 text-green-800" 
              : "bg-red-50 border-red-300 text-red-800"
          }`}>
            {result.valid ? "✅ Signature valid" : `❌ Invalid: ${result.error || "unknown error"}`}
          </div>
        )}
      </div>
    </div>
  );
}
