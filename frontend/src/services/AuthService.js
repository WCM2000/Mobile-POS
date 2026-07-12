import { getDb } from './LocalDbService';
import { hashPassword } from '../utils/hash';

export const verifyLogin = async (username, password) => {
  const db = getDb();
  if (!db) return null;

  const passwordHash = await hashPassword(password);
  const matches = await db.getAllAsync(
    'SELECT * FROM users WHERE username = ? AND password_hash = ?',
    [username, passwordHash]
  );

  return matches.length > 0 ? matches[0] : null;
};
