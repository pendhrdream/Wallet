/**
 * Ed25519 signing & verification for credentials.
 * Keys are generated on first run and stored in /data/keys.json.
 */
import nacl from "tweetnacl";

import { jcs } from "./jcs.js";
import { loadKeys, saveKeys } from "./storage.js";
import type { KeyBundle } from "./storage.js";
import type { VerifyResult } from "./types.js";


function toB64(u8: Uint8Array) { return Buffer.from(u8).toString("base64"); }
function fromB64(s: string) { return new Uint8Array(Buffer.from(s, "base64")); }

export async function getOrCreateKeys(): Promise<KeyBundle> {
  const existing = await loadKeys();
  
  // Validate existing keys before using them
  if (existing) {
    // Check if keys have all required fields
    if (!existing.publicKey || !existing.secretKey || !existing.issuerId) {
      console.warn("Existing keys are invalid (missing fields), regenerating...");
    } else {
      // Verify keys are valid base64 and can be decoded
      try {
        const pubKey = fromB64(existing.publicKey);
        const secKey = fromB64(existing.secretKey);
        
        // Additional validation: check they're not empty
        if (pubKey.length === 0 || secKey.length === 0) {
          throw new Error("Keys are empty");
        }
        
        return existing;
      } catch (e) {
        console.warn("Keys file corrupted (invalid base64), regenerating...", e);
      }
    }
  }

  // Create new keys
  console.log("Generating new keys...");
  const kp = nacl.sign.keyPair();
  const issuerId = "did:example:local";
  const kb: KeyBundle = {
    publicKey: toB64(kp.publicKey),
    secretKey: toB64(kp.secretKey),
    issuerId
  };
  
  // Validate generated keys
  if (!kb.publicKey || !kb.secretKey || !kb.issuerId) {
    throw new Error("Failed to generate valid keys");
  }
  
  // Verify we can decode them
  try {
    fromB64(kb.publicKey);
    fromB64(kb.secretKey);
  } catch (e: any) {
    throw new Error(`Generated keys are invalid: ${e?.message}`);
  }
  
  await saveKeys(kb);
  console.log("Keys saved successfully");
  return kb;
}

export async function signCredential(payloadWithoutProof: unknown) {
  if (payloadWithoutProof === undefined || payloadWithoutProof === null) {
    throw new Error("Cannot sign: payload is undefined or null");
  }
  
  // Get or create keys (with validation)
  let kb: KeyBundle;
  try {
    kb = await getOrCreateKeys();
  } catch (e: any) {
    throw new Error(`Failed to get/create keys: ${e?.message || String(e)}`);
  }
  
  // Validate keys are present and valid
  if (!kb || !kb.secretKey || !kb.publicKey || !kb.issuerId) {
    throw new Error(`Keys are missing or invalid. Got: ${JSON.stringify({ 
      hasSecretKey: !!kb?.secretKey, 
      hasPublicKey: !!kb?.publicKey, 
      hasIssuerId: !!kb?.issuerId 
    })}`);
  }
  
  const canonical = jcs(payloadWithoutProof);
  if (!canonical || typeof canonical !== "string") {
    throw new Error(`JCS returned invalid value: ${typeof canonical}. Payload: ${JSON.stringify(payloadWithoutProof).substring(0, 100)}`);
  }
  
  // Ensure canonical is a valid string before creating Buffer
  if (typeof canonical !== "string" || canonical.length === 0) {
    throw new Error(`Invalid canonical string: ${typeof canonical}, length: ${canonical?.length}`);
  }
  
  const message = Buffer.from(canonical, "utf-8");
  
  // Validate secretKey before using it
  let secretKeyBytes: Uint8Array;
  try {
    secretKeyBytes = fromB64(kb.secretKey);
    if (!secretKeyBytes || secretKeyBytes.length === 0) {
      throw new Error("Decoded secretKey is empty");
    }
  } catch (e: any) {
    throw new Error(`Failed to decode secretKey: ${e?.message || String(e)}`);
  }
  
  const sig = nacl.sign.detached(message, secretKeyBytes);
  return {
    signatureBase64: toB64(sig),
    publicKeyBase64: kb.publicKey,
  };
}

export async function verifyCredential(fullCred: any): Promise<VerifyResult> {
  try {
    const { proof, ...unsigned } = fullCred ?? {};
    if (!proof) return { valid: false, error: "Missing proof" };
    if (proof.alg !== "Ed25519") return { valid: false, error: "Unsupported alg" };
    if (!proof.signatureBase64 || !proof.publicKeyBase64) {
      return { valid: false, error: "Incomplete proof" };
    }
    const msg = Buffer.from(jcs(unsigned), "utf-8");
    const ok = nacl.sign.detached.verify(
      msg,
      fromB64(proof.signatureBase64),
      fromB64(proof.publicKeyBase64)
    );
    return ok ? { valid: true } : { valid: false, error: "Signature invalid" };
  } catch (e: any) {
    return { valid: false, error: e?.message || "Verification error" };
  }
}
