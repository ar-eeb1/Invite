import connectDB from '@/lib/connectDB';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';
import FloralEngagementTemplate from '@/components/templates/isFloralTemplate';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export const instant = false;

export async function generateMetadata({ params, searchParams }) {
  const { id } = await params;
  const search = await searchParams;
  const guestToken = typeof search?.guest === 'string' ? search.guest : '';

  await connectDB();
  const invitation = await Invitation.findById(id).lean();

  if (!invitation) {
    return { title: 'Invitation Not Found' };
  }

  const guest =
    /^[A-Za-z0-9_-]{43}$/.test(guestToken)
      ? await Guest.findOne({ invitationId: id, shareToken: guestToken }).lean()
      : null;

  const couple =
    [invitation.groomName, invitation.brideName].filter(Boolean).join(' & ') ||
    'Engagement Celebration';
  const eventName = invitation.eventType || 'Invitation Card';

  const formattedDate = invitation.eventDate
    ? new Date(invitation.eventDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  // Personalized title when sent to a specific guest/family
  const title = guest?.familyName
    ? `Invitation for ${guest.familyName} — ${couple}'s ${eventName}`
    : `${couple} — ${eventName}`;

  const description =
    invitation.customMessage ||
    `Together with our families, we joyfully invite you to celebrate the ${eventName} of ${couple}${
      formattedDate ? ` on ${formattedDate}` : ''
    }${
      invitation.venueName ? ` at ${invitation.venueName}` : ''
    }. Tap to open invitation card.`;

  // High-resolution preview image for WhatsApp, iMessage, Facebook, Twitter, Telegram
  const previewImage =
    invitation.eventType === 'Engagement' ||
    ['engagement', 'engagement-floral', 'wedding-floral'].includes(invitation.template)
      ? 'https://res.cloudinary.com/dliahmplq/image/upload/v1797188664/Pastel_Graduation_Engagement_Invitation_Template_yzqyuh.png'
      : 'https://res.cloudinary.com/dliahmplq/image/upload/v1797188664/Pastel_Graduation_Engagement_Invitation_Template_yzqyuh.png';

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: previewImage,
          width: 576,
          height: 1024,
          alt: `${couple} Invitation Card`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [previewImage],
    },
  };
}

export default async function InvitationPage({ params, searchParams }) {
  const { id } = await params;
  const search = await searchParams;
  const guestToken = typeof search?.guest === 'string' ? search.guest : '';

  await connectDB();

  let invitation = null;
  let guest = null;

  try {
    invitation = await Invitation.findById(id).lean();
    if (/^[A-Za-z0-9_-]{43}$/.test(guestToken)) {
      guest = await Guest.findOne({ invitationId: id, shareToken: guestToken }).lean();
    }
  } catch (error) {
    notFound();
  }

  if (!invitation) {
    notFound();
  }

  const serialized = {
    ...invitation,
    _id: invitation._id.toString(),
    ownerId: invitation.ownerId?.toString() ?? null,
    eventDate: invitation.eventDate ? invitation.eventDate.toISOString() : null,
    createdAt: invitation.createdAt ? invitation.createdAt.toISOString() : null,
    updatedAt: invitation.updatedAt ? invitation.updatedAt.toISOString() : null,
  };

  const serializedGuest = guest
    ? {
        ...guest,
        _id: guest._id.toString(),
        invitationId: guest.invitationId.toString(),
      }
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f9f6f0] via-[#fbf9f5] to-[#f4eee5] px-4 py-8 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition"
          >
            ← Back to Dashboard
          </Link>

          {serializedGuest && (
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-neutral-800 border border-stone-300">
              Personalized for {serializedGuest.familyName}
            </span>
          )}
        </div>

        {/* Render the Floral Engagement Card Template with Cover & Reveal Effect */}
        <FloralEngagementTemplate invitation={serialized} guest={serializedGuest} />
      </div>
    </div>
  );
}
