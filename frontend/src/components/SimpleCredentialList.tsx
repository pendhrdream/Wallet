import { Credential } from "../api";

type Props = {
  items: Credential[];
  loading: boolean;
  error: string | null;
  onShare: (c: Credential) => void;
};

export default function SimpleCredentialList({ items, loading, error, onShare }: Props) {
  const getDisplayName = (credential: Credential): string => {
    // Extract a friendly name from the credential type or claims
    const typeName = credential.type.find(t => t !== "VerifiableCredential") || credential.type[0] || "Credential";
    return typeName.replace(/([A-Z])/g, ' $1').trim();
  };

  if (loading) {
    return (
      <div className="card p-6">
        <h2 className="text-lg font-bold mb-4">Credentials</h2>
        <div className="text-center py-8 text-slate-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6">
        <h2 className="text-lg font-bold mb-4">Credentials</h2>
        <div className="text-red-600 text-sm">{error}</div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold mb-4">Credentials</h2>
      {items.length === 0 ? (
        <div className="text-center py-8 text-slate-500 text-sm">No credentials yet</div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-4 text-sm text-slate-500 mb-2 pb-2 border-b border-slate-200">
            <div className="font-semibold">Credential</div>
            <div className="text-right font-semibold">Issued</div>
          </div>
          {items.map((c) => (
            <div
              key={c.id}
              className="grid grid-cols-2 gap-4 py-2 hover:bg-slate-50 rounded px-2 cursor-pointer transition-colors"
              onClick={() => onShare(c)}
            >
              <div className="text-sm text-slate-800 font-medium">{getDisplayName(c)}</div>
              <div className="text-sm text-slate-600 text-right">
                {new Date(c.issuedAt).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

