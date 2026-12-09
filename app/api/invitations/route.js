import connectDB from '@/lib/connectDB';
import { getAuthenticatedUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    await connectDB();
    const invitations = await Invitation.find({ ownerId: user._id }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: invitations });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch invitations' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: 'Invalid invitation data' }, { status: 400 });
    }

    const invitation = await Invitation.create({ ...body, ownerId: user._id });

    return NextResponse.json(
      { success: true, message: 'Invitation created successfully', data: invitation },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating invitation:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save invitation' },
      { status: 400 }
    );
  }
}
