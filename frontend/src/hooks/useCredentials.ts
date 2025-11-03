import { useCallback, useEffect, useState } from "react";
import type { Credential } from "../api";
import { listCredentials, issueCredential, deleteCredential } from "../api";

export function useCredentials() {
  const [items, setItems] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listCredentials();
      setItems(data);
    } catch (e: any) {
      const errorMsg = e?.message || "Failed to load";
      console.error('Failed to load credentials:', errorMsg, e);
      setError(errorMsg);
      // Don't block rendering on initial load error
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(async (p: { type?: string[]; claims: Record<string, unknown>; expiresAt?: string }) => {
    const created = await issueCredential(p);
    setItems((prev) => [created, ...prev]);
    return created;
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteCredential(id);
    setItems((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { items, loading, error, refresh, create, remove };
}
