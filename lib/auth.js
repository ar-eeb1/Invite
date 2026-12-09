import 'server-only';

import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/connectDB';
import Guest from '@/models/Guest';
import Invitation from '@/models/Invitation';
import Session from '@/models/Session';
import User from '@/models/User';

export const SESSION_COOKIE = 'invitecard_session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
const BCRYPT_ROUNDS = 12;

export function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export function isValidSetupKey(candidate) {
  const expected = process.env.AUTH_SETUP_KEY;
  if (!expected || typeof candidate !== 'string') return false;

  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  );
}

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function createSession(userId) {
  await connectDB();
  await Session.init();

  const token = randomBytes(32).toString('base64url');
  await Session.create({
    tokenHash: hashSessionToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000),
  });
  return token;
}

export async function migrateInitialOwnerData(user) {
  if (!user.isInitialOwner || user.legacyDataMigrated) return;

  await connectDB();
  await Invitation.updateMany(
    { $or: [{ ownerId: { $exists: false } }, { ownerId: null }] },
    { $set: { ownerId: user._id } }
  );

  await Guest.init();
  const guestsWithoutTokens = await Guest.find({
    $or: [{ shareToken: { $exists: false } }, { shareToken: null }],
  })
    .select('_id')
    .lean();

  for (let index = 0; index < guestsWithoutTokens.length; index += 250) {
    const batch = guestsWithoutTokens.slice(index, index + 250);
    await Guest.bulkWrite(
      batch.map(({ _id }) => ({
        updateOne: {
          filter: { _id, shareToken: null },
          update: { $set: { shareToken: randomBytes(32).toString('base64url') } },
        },
      })),
      { ordered: false }
    );
  }

  await User.updateOne(
    { _id: user._id, legacyDataMigrated: false },
    { $set: { legacyDataMigrated: true } }
  );
}

export async function getAuthenticatedUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  await connectDB();
  const session = await Session.findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;

  const user = await User.findById(session.userId)
    .select('_id email isInitialOwner legacyDataMigrated')
    .lean();
  if (!user) return null;

  await migrateInitialOwnerData(user);
  return user;
}

export async function createUserSessionResponse(user, status = 200) {
  const token = await createSession(user._id);
  const response = NextResponse.json(
    { success: true, user: { id: user._id.toString(), email: user.email } },
    { status }
  );
  setSessionCookie(response, token);
  return response;
}
