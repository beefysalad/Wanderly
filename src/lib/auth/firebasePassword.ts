import { createCipheriv, scrypt, timingSafeEqual } from "node:crypto";

// Passwords made while the app used Firebase keep working: Firebase's hashes were copied over and are
// checked its way, a scrypt key that encrypts the project's signer key.
// See https://github.com/firebase/scrypt.
const PREFIX = "firebase:";
const KEY_LENGTH = 32;
const MAX_MEMORY = 64 * 1024 * 1024;

export interface FirebaseHashSettings {
  signerKey: string;
  saltSeparator: string;
  rounds: number;
  memCost: number;
}

/** The project's settings, from Firebase console > Authentication > Users > Password hash parameters. */
export function firebaseHashSettings(): FirebaseHashSettings {
  const signerKey = process.env.FIREBASE_HASH_SIGNER_KEY;
  const saltSeparator = process.env.FIREBASE_HASH_SALT_SEPARATOR;
  const rounds = Number(process.env.FIREBASE_HASH_ROUNDS);
  const memCost = Number(process.env.FIREBASE_HASH_MEM_COST);
  if (!signerKey || !saltSeparator || !rounds || !memCost) {
    throw new Error("The FIREBASE_HASH_* settings are missing, so passwords from Firebase can't be checked");
  }
  return { signerKey, saltSeparator, rounds, memCost };
}

/** How a Firebase hash is stored, so it can be told apart from our own. */
export function storedFirebasePassword({ hash, salt }: { hash: string; salt: string }): string {
  return `${PREFIX}${salt}:${hash}`;
}

export function isFirebasePassword(stored: string): boolean {
  return stored.startsWith(PREFIX);
}

const fromBase64 = (value: string) => Buffer.from(value, "base64");

function deriveKey(password: string, salt: Buffer, { rounds, memCost }: FirebaseHashSettings): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, { N: 2 ** memCost, r: rounds, p: 1, maxmem: MAX_MEMORY }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/** Whether `password` is the one behind a stored Firebase hash. */
export async function verifyFirebasePassword(
  stored: string,
  password: string,
  settings: FirebaseHashSettings = firebaseHashSettings(),
): Promise<boolean> {
  const [salt, hash] = stored.slice(PREFIX.length).split(":");
  if (!isFirebasePassword(stored) || !salt || !hash) return false;

  const key = await deriveKey(password, Buffer.concat([fromBase64(salt), fromBase64(settings.saltSeparator)]), settings);
  const cipher = createCipheriv("aes-256-ctr", key, Buffer.alloc(16));
  const actual = Buffer.concat([cipher.update(fromBase64(settings.signerKey)), cipher.final()]);
  const expected = fromBase64(hash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
