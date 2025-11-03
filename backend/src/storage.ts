import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Credential } from "./types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "..", "data");
const CREDS_FILE = path.join(DATA_DIR, "credentials.json");
const KEYS_FILE = path.join(DATA_DIR, "keys.json");

export type KeyBundle = { publicKey: string; secretKey: string; issuerId: string };

async function ensureFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try { await fs.access(CREDS_FILE); } catch { await fs.writeFile(CREDS_FILE, "[]", "utf-8"); }
}

export async function loadCredentials(): Promise<Credential[]> {
  await ensureFiles();
  const raw = await fs.readFile(CREDS_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    await fs.writeFile(CREDS_FILE, "[]", "utf-8");
    return [];
  }
}

export async function saveCredentials(list: Credential[]) {
  await ensureFiles();
  await fs.writeFile(CREDS_FILE, JSON.stringify(list, null, 2), "utf-8");
}

export async function loadKeys(): Promise<KeyBundle | null> {
  try {
    const raw = await fs.readFile(KEYS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveKeys(k: KeyBundle) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(KEYS_FILE, JSON.stringify(k, null, 2), "utf-8");
}
