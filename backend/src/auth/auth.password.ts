import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const parameters = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const scheme = 'scrypt-v1';
const saltLength = 16;
const keyLength = 64;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, parameters, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(key);
    });
  });
}

// Run the same derivation when an email has no matching account.
export const dummyPasswordHash = `${scheme}:${randomBytes(saltLength).toString('hex')}:${Buffer.alloc(keyLength).toString('hex')}`;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(saltLength);
  const key = await deriveKey(password, salt);
  return `${scheme}:${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const [version, saltHex, keyHex] = hash.split(':');
  if (version !== scheme || !saltHex || !keyHex) return false;

  const salt = Buffer.from(saltHex, 'hex');
  const key = Buffer.from(keyHex, 'hex');
  if (salt.length !== saltLength || key.length !== keyLength) return false;

  const supplied = await deriveKey(password, salt);
  return timingSafeEqual(supplied, key);
}
