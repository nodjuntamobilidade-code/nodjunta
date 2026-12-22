
import {
  randomBytes,
  scrypt,
  timingSafeEqual
} from 'crypto';

const KEY_LENGTH = 64;

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString('hex');

    scrypt(password, salt, KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        return reject(error);
      }

      resolve(
        `scrypt:${salt}:${derivedKey.toString('hex')}`
      );
    });
  });
}

export function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const parts = storedHash.split(':');

    if (parts.length !== 3 || parts[0] !== 'scrypt') {
      return resolve(false);
    }

    const salt = parts[1];
    const originalHash = parts[2];

    if (!/^[a-f0-9]{32}$/i.test(salt) ||
        !/^[a-f0-9]{128}$/i.test(originalHash)) {
      return resolve(false);
    }

    scrypt(password, salt, KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        return reject(error);
      }

      const originalBuffer = Buffer.from(originalHash, 'hex');

      resolve(
        timingSafeEqual(derivedKey, originalBuffer)
      );
    });
  });
}
