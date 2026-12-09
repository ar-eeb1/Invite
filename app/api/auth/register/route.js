import { NextResponse } from 'next/server';
import connectDB from '@/lib/connectDB';
import {
  createUserSessionResponse,
  hashPassword,
  isValidSetupKey,
  migrateInitialOwnerData,
} from '@/lib/auth';
import User from '@/models/User';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 12;

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: 'Invalid registration data.' },
        { status: 400 }
      );
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid email address.' },
        { status: 400 }
      );
    }

    if (
      password.length < MIN_PASSWORD_LENGTH ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Password must be at least 12 characters and no more than 72 bytes.',
        },
        { status: 400 }
      );
    }

    await connectDB();
    await User.init();

    const isInitialOwner = !(await User.exists({}));
    if (isInitialOwner) {
      if (!process.env.AUTH_SETUP_KEY) {
        return NextResponse.json(
          { success: false, error: 'Set AUTH_SETUP_KEY before creating the first account.' },
          { status: 503 }
        );
      }

      if (!isValidSetupKey(body.setupKey)) {
        return NextResponse.json(
          { success: false, error: 'The initial setup key is invalid.' },
          { status: 403 }
        );
      }
    }

    const user = await User.create({
      email,
      passwordHash: await hashPassword(password),
      isInitialOwner,
      legacyDataMigrated: !isInitialOwner,
    });

    await migrateInitialOwnerData(user);
    return await createUserSessionResponse(user, 201);
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'That email is already registered, or initial setup just completed. Try again.' },
        { status: 409 }
      );
    }

    console.error('Registration failed:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to create the account. Please try again.' },
      { status: 500 }
    );
  }
}
