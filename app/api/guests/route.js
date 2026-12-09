import connectDB from '@/lib/connectDB';
import { getAuthenticatedUser } from '@/lib/auth';
import Guest from '@/models/Guest';
import Invitation from '@/models/Invitation';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const invitationId = searchParams.get('invitationId');

    if (!invitationId || !mongoose.isValidObjectId(invitationId)) {
      return NextResponse.json(
        { success: false, error: 'A valid invitationId query parameter is required' },
        { status: 400 }
      );
    }

    const invitation = await Invitation.exists({ _id: invitationId, ownerId: user._id });
    if (!invitation) {
      return NextResponse.json({ success: false, error: 'Invitation not found' }, { status: 404 });
    }

    const guests = await Guest.find({ invitationId }).sort({ createdAt: -1 }).lean();
    const totalActual = guests.reduce((sum, g) => sum + (Number(g.actualCount) || 0), 0);

    return NextResponse.json({
      success: true,
      data: guests,
      totalCards: guests.length,
      totalActual,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch guests' },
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
    const { invitationId, familyName, showText, actualCount } = body;

    if (!invitationId || !familyName || !mongoose.isValidObjectId(invitationId)) {
      return NextResponse.json(
        { success: false, error: 'A valid invitationId and familyName are required' },
        { status: 400 }
      );
    }

    const invitation = await Invitation.exists({ _id: invitationId, ownerId: user._id });
    if (!invitation) {
      return NextResponse.json({ success: false, error: 'Invitation not found' }, { status: 404 });
    }

    const guest = await Guest.create({
      invitationId,
      familyName: familyName.trim(),
      showText: showText?.trim() || 'With Family',
      actualCount: Number(actualCount) || 1,
    });

    return NextResponse.json(
      { success: true, message: 'Guest added successfully', data: guest },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add guest' },
      { status: 400 }
    );
  }
}

export async function DELETE(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: 'A valid guest ID is required' },
        { status: 400 }
      );
    }

    const guest = await Guest.findById(id).select('invitationId').lean();
    if (!guest) {
      return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
    }

    const invitation = await Invitation.exists({
      _id: guest.invitationId,
      ownerId: user._id,
    });
    if (!invitation) {
      return NextResponse.json({ success: false, error: 'Guest not found' }, { status: 404 });
    }

    await Guest.deleteOne({ _id: id, invitationId: guest.invitationId });
    return NextResponse.json({ success: true, message: 'Guest deleted' });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete guest' },
      { status: 500 }
    );
  }
}
