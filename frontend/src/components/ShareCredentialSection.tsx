import { Credential } from "../api";
import { shareLink } from "../api";

type Props = {
  credential: Credential | null;
  onCopy: () => void;
  onLink: () => void;
  onView: () => void;
};

export default function ShareCredentialSection({ credential, onCopy, onLink, onView }: Props) {
  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold mb-4">Share Credential</h2>
      <div className="flex gap-3">
        <button
          className="btn flex-1 bg-white text-slate-700"
          onClick={onCopy}
          disabled={!credential}
        >
          Copy
        </button>
        <button
          className="btn flex-1 bg-white text-slate-400 border-slate-200"
          onClick={onLink}
          disabled={!credential}
        >
          Link
        </button>
        <button
          className="btn flex-1 bg-white text-blue-600 border-blue-300 hover:bg-blue-50"
          onClick={onView}
          disabled={!credential}
        >
          View
        </button>
      </div>
    </div>
  );
}

