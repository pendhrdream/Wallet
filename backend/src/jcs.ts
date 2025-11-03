/**
 * Deterministic JSON stringify (replacement for canonicalize)
 * Ensures keys are sorted for consistent output
 */
function deterministicStringify(obj: unknown): string {
  if (obj === null) {
    return "null";
  }
  if (obj === undefined) {
    return "undefined";
  }
  if (typeof obj !== "object") {
    return JSON.stringify(obj);
  }
  
  // Sort keys recursively for deterministic output
  if (Array.isArray(obj)) {
    return "[" + obj.map(deterministicStringify).join(",") + "]";
  }
  
  const keys = Object.keys(obj).sort();
  const pairs = keys.map(key => {
    const value = (obj as any)[key];
    return JSON.stringify(key) + ":" + deterministicStringify(value);
  });
  return "{" + pairs.join(",") + "}";
}

/**
 * JSON Canonicalization Scheme wrapper.
 * Uses deterministic JSON.stringify instead of canonicalize library
 * to avoid ES module import issues.
 */
export function jcs(input: unknown): string {
  if (input === undefined || input === null) {
    throw new Error("JCS input cannot be undefined or null");
  }
  
  try {
    return deterministicStringify(input);
  } catch (e: any) {
    console.error("JCS error for input:", input);
    console.error("JCS error details:", e);
    // Last resort: use regular JSON.stringify
    try {
      return JSON.stringify(input);
    } catch (e2: any) {
      throw new Error(`JCS canonicalization error: ${e?.message || e2?.message || String(e)}`);
    }
  }
}
