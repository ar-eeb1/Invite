'use client';

import { useEffect, useState } from 'react';
import AddInvitationDialog from '@/components/AddInvitationDialog';
import FloralEngagementTemplate from '@/components/templates/isFloralTemplate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Link from 'next/link';
import { CARD_TEMPLATES } from '@/lib/constants';
import LogoutButton from '@/components/LogoutButton';

export default function Home({ email }) {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewCard, setPreviewCard] = useState(null);

  const fetchInvitations = async () => {
    try {
      const res = await fetch('/api/invitations');
      if (res.status === 401) {
        window.location.replace('/login');
        return;
      }

      const result = await res.json();
      if (result.success) {
        setInvitations(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch invitations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleAdded = (newInv) => {
    setInvitations((prev) => [newInv, ...prev]);
    setPreviewCard(newInv);
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] p-6 sm:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header & Create Buttons */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-amber-200/60 pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold tracking-tight text-neutral-900">
              Invitation Cards
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Create and manage digital wedding invitation cards and personalized guest lists.
            </p>
          </div>

          {/* Action Buttons: Create Invite Card + Create Guest List at right side */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-neutral-500">{email}</span>
            <LogoutButton />
            <AddInvitationDialog onInvitationAdded={handleAdded}>
              <Button className="bg-[#8b263e] hover:bg-[#721f32] text-white font-medium shadow-sm">
                + Create Invitation Card
              </Button>
            </AddInvitationDialog>

            {/* Guest List Page Link */}
            <Link href="/guests">
              <Button
                variant="outline"
                className="border-neutral-300 font-semibold text-neutral-800 shadow-xs hover:bg-neutral-100"
              >
                📋 Guest List
              </Button>
            </Link>
          </div>
        </div>

        {/* Invitations List / Grid */}
        <div>
          {loading ? (
            <div className="py-16 text-center text-sm text-neutral-500">
              Loading cards from database...
            </div>
          ) : invitations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-300/80 bg-white/70 p-12 text-center shadow-xs">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-neutral-800">No invitation cards created yet</h3>
              <p className="text-sm text-neutral-500 mt-1 mb-5 max-w-md mx-auto">
                Create your first invitation card template with event dates, couple names, and venue details.
              </p>
              <div className="flex items-center justify-center gap-3">
                <AddInvitationDialog onInvitationAdded={handleAdded}>
                  <Button className="bg-[#8b263e] hover:bg-[#721f32] text-white">
                    Create First Invitation Card
                  </Button>
                </AddInvitationDialog>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invitations.map((inv) => {
                const tmpl =
                  CARD_TEMPLATES.find((t) => t.id === inv.template) || CARD_TEMPLATES[0];
                const thumbnail = tmpl?.image || CARD_TEMPLATES[0].image;

                return (
                  <div
                    key={inv._id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-xs transition hover:shadow-xl hover:border-amber-400"
                  >
                    {/* Card Thumbnail Header */}
                    <div className="relative h-44 w-full bg-stone-100 overflow-hidden border-b border-amber-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumbnail}
                        alt="Template Preview"
                        className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src = tmpl?.fallback || '/templates/engagement-bg.jpg';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                      <div className="absolute top-3 left-3">
                        <span className="rounded-full bg-white/90 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-bold text-[#8b263e] shadow-xs">
                          {inv.eventType}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h3 className="font-serif font-bold text-lg leading-tight drop-shadow-sm truncate">
                          {[inv.groomName, inv.brideName].filter(Boolean).join(' & ') || 'Invitation Card'}
                        </h3>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Date & Venue */}
                        <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                          <span>📅 {new Date(inv.eventDate).toLocaleDateString()}</span>
                          {inv.eventTime && <span>• {inv.eventTime}</span>}
                        </div>

                        {inv.venueName && (
                          <p className="text-xs text-neutral-500 mt-1.5 truncate">
                            📍 {inv.venueName}
                          </p>
                        )}

                        {/* Card ID */}
                        <div className="mt-3 rounded-lg bg-amber-50/60 border border-amber-200/60 px-2.5 py-1 text-[11px] text-amber-900 font-mono flex items-center justify-between">
                          <span className="text-neutral-500 font-sans text-[10px]">Card ID:</span>
                          <span className="truncate max-w-[170px]">{inv._id}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setPreviewCard(inv)}
                            className="text-xs font-semibold text-[#8b263e] hover:underline underline-offset-4"
                          >
                            Preview
                          </button>

                          <Link
                            href={`/guests?cardId=${inv._id}`}
                            className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 underline underline-offset-4"
                          >
                            👥 Guests
                          </Link>
                        </div>

                        <Link
                          href={`/invitation/${inv._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#8b263e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#721f32] transition"
                        >
                          <span>View Card</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Preview Modal */}
      {previewCard && (
        <Dialog open={!!previewCard} onOpenChange={(open) => !open && setPreviewCard(null)}>
          <DialogContent className="max-w-md max-h-[96vh] overflow-y-auto p-4 bg-[#f8f5ee] border-amber-300">
            <DialogHeader className="mb-1">
              <DialogTitle className="text-center font-serif text-lg text-[#5a1c27]">
                {previewCard.eventType} Card Preview
              </DialogTitle>
            </DialogHeader>
            <FloralEngagementTemplate invitation={previewCard} isPreview={false} />
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}
