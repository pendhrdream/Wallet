import { Router, Request, Response, NextFunction } from "express";
import { v4 as uuid } from "uuid";
import { loadCredentials, saveCredentials } from "./storage.js";
import { getOrCreateKeys, signCredential, verifyCredential } from "./crypto.js";
import type { Credential } from "./types.js";

export const router = Router();

/**
 * Issue a new credential (self-issued by local wallet).
 * body: { claims: object, type?: string[], expiresAt?: string }
 */
router.post("/credentials", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { claims, type = ["VerifiableCredential"], expiresAt } = req.body || {};
    if (!claims || typeof claims !== "object") {
      return res.status(400).json({ error: "claims required (object)" });
    }

    const keys = await getOrCreateKeys();
    const now = new Date().toISOString();
    const id = uuid();

    const base = {
      id,
      issuer: { id: keys.issuerId },
      subject: { id: keys.issuerId }, // self-issued
      type: Array.isArray(type) ? type : [String(type)],
      issuedAt: now,
      ...(expiresAt ? { expiresAt: String(expiresAt) } : {}),
      claims
    };

    const sig = await signCredential(base);
    const credential: Credential = {
      ...base,
      proof: {
        type: "Ed25519Signature2020",
        alg: "Ed25519",
        created: now,
        publicKeyBase64: sig.publicKeyBase64,
        signatureBase64: sig.signatureBase64
      }
    };

    const list = await loadCredentials();
    list.unshift(credential);
    await saveCredentials(list);

    res.status(201).json(credential);
  } catch (e) {
    next(e);
  }
});

/** List all credentials */
router.get("/credentials", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const list = await loadCredentials();
    res.json(list);
  } catch (e) {
    next(e);
  }
});

/** Fetch by id */
router.get("/credentials/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const list = await loadCredentials();
    const found = list.find(c => c.id === req.params.id);
    if (!found) return res.status(404).json({ error: "not found" });
    res.json(found);
  } catch (e) {
    next(e);
  }
});

/** Delete by id */
router.delete("/credentials/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const list = await loadCredentials();
    const nextList = list.filter(c => c.id !== req.params.id);
    if (nextList.length === list.length) return res.status(404).json({ error: "not found" });
    await saveCredentials(nextList);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

/** Share endpoint returns the raw credential JSON by id */
router.get("/share/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const list = await loadCredentials();
    const found = list.find(c => c.id === req.params.id);
    if (!found) return res.status(404).json({ error: "not found" });
    res.json(found);
  } catch (e) {
    next(e);
  }
});

/** Verify a credential (accepts { credential } or raw credential JSON) */
router.post("/verify", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cred = req.body?.credential ?? req.body;
    if (!cred) return res.status(400).json({ error: "credential required" });
    const result = await verifyCredential(cred);
    res.json(result);
  } catch (e) {
    next(e);
  }
});
