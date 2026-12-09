import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/connectDB';
import {
  clearSessionCookie,
  hashSessionToken,
  SESSION_COOKIE,
} from '@/lib/auth';
import Session from '@/models/Session';

export async function POST() {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (token) {
      await connectDB();
      await Session.deleteOne({ tokenHash: hashSessionToken(token) });
    }

    const response = NextResponse.json({ success: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    console.error('Logout failed:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to sign out. Please try again.' },
      { status: 500 }
    );
  }
}
