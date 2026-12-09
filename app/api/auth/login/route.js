import { NextResponse } from 'next/server';
import connectDB from '@/lib/connectDB';
import {
  createUserSessionResponse,
  migrateInitialOwnerData,
  verifyPassword,
} from '@/lib/auth';
import User from '@/models/User';

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: 'Email or password is incorrect.' },
        { status: 401 }
      );
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password || Buffer.byteLength(password, 'utf8') > 72) {
      return NextResponse.json(
        { success: false, error: 'Email or password is incorrect.' },
        { status: 401 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { success: false, error: 'Email or password is incorrect.' },
        { status: 401 }
      );
    }

    await migrateInitialOwnerData(user);
    return await createUserSessionResponse(user);
  } catch (error) {
    console.error('Login failed:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to sign in. Please try again.' },
      { status: 500 }
    );
  }
}
