const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:3000/api";

export type Credential = {
  id: string;
  issuer: { id: string };
  subject: { id: string };
  type: string[];
  issuedAt: string;
  expiresAt?: string;
  claims: Record<string, unknown>;
  proof: {
    type: string;
    alg: string;
    created: string;
    publicKeyBase64: string;
    signatureBase64: string;
  };
};

export async function listCredentials(): Promise<Credential[]> {
  const res = await fetch(`${BASE}/credentials`);
  if (!res.ok) throw new Error("Failed to fetch credentials");
  return res.json();
}

export async function issueCredential(payload: {
  type?: string[];
  claims: Record<string, unknown>;
  expiresAt?: string;
}): Promise<Credential> {
  const res = await fetch(`${BASE}/credentials`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const errorMsg = err.message || err.error || `HTTP ${res.status}: Failed to issue credential`;
    console.error("Backend error details:", err);
    throw new Error(errorMsg);
  }
  return res.json();
}

export async function deleteCredential(id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`${BASE}/credentials/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to delete credential");
  }
  return res.json();
}

export function shareLink(id: string): string {
  return `${BASE}/share/${id}`;
}

export async function fetchShared(id: string): Promise<Credential> {
  const res = await fetch(shareLink(id));
  if (!res.ok) throw new Error("Shared credential not found");
  return res.json();
}

export async function verifyCredential(credential: unknown): Promise<{ valid: boolean; error?: string }> {
  const res = await fetch(`${BASE}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  if (!res.ok) throw new Error("Verification failed");
  return res.json();
}
