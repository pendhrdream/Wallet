export type Credential = {
    id: string;
    issuer: { id: string };
    subject: { id: string };
    type: string[];
    issuedAt: string;
    expiresAt?: string;
    claims: Record<string, unknown>;
    proof: {
      type: "Ed25519Signature2020";
      alg: "Ed25519";
      created: string;
      publicKeyBase64: string;
      signatureBase64: string;
    };
  };
  
  export type VerifyResult = { valid: boolean; error?: string };
  