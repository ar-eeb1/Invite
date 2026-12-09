'use client';

import { useState } from 'react';
import Link from 'next/link';
import CardExporter from '@/components/CardExporter';

const BG_IMAGE =
  '/templates/engagement-bg.jpg';
const FALLBACK_IMAGE = '/templates/template-sm.jpg';

export default function FloralEngagementTemplate({
  invitation,
  guest,
  isPreview = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!invitation) return null;

  const {
    _id,
    eventType = 'Engagement',
    brideName,
    groomName,
    hostName,
    eventDate,
    eventTime,
    venueName,
    venueAddress,
    mapLink,
    customMessage,
    contactNumber,
  } = invitation;

  const guestFamilyName = guest?.familyName || 'Mr and Mrs Saleem';
  const guestShowText = guest?.showText || 'With Family';

  const formattedDate = eventDate
    ? new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    : '';

  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined' && _id) {
      const guestParam = guest?.shareToken ? `?guest=${guest.shareToken}` : '';
      const url = `${window.location.origin}/invitation/${_id}${guestParam}`;
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Engagement Card Frame (Aspect 9:16) */}
      <div
        id="invitation-card"
        className="relative w-full max-w-[420px] aspect-[9/16] overflow-hidden rounded-2xl shadow-2xl border border-stone-200/80 bg-stone-100"
      >
        {/* Background Artwork */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BG_IMAGE}
          alt={`${eventType || 'Engagement'} Invitation Background`}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />

        {/* ------------------------------------------------------------- */}
        {/* PAGE 1: COVER PAGE (Envelope view with big heading)           */}
        {/* Smooth GPU-accelerated cross-fade out on open                */}
        {/* ------------------------------------------------------------- */}
        <div
          className={`absolute top-[17%] left-[10%] right-[10%] bottom-[23%] z-10 flex flex-col items-center justify-between text-center px-2 py-4 transition-all duration-700 ease-in-out ${isOpen
              ? 'opacity-0 scale-95 pointer-events-none -translate-y-3'
              : 'opacity-100 scale-100 pointer-events-auto translate-y-0'
            }`}
        >
          {/* Top Badge */}
          <div className="space-y-1">
          

            {/* Big Heading: "Invitation Card" */}
            <h1 className="font-cinzel text-2xl sm:text-[28px] font-bold tracking-[0.16em] text-[#221c19] uppercase leading-tight mt-6">
              Invitation Card
            </h1>

            <div className="mx-auto flex items-center justify-center gap-1.5 text-[#8f7d71] text-xs pt-0.5">
              <span>❧</span>
              <span className="h-px w-10 bg-[#8f7d71]/40" />
              <span>❦</span>
            </div>
          </div>

          {/* Middle: Family Name & Show Text */}
          <div className="my-auto py-3 space-y-1 w-full bg-white/60 rounded-xl p-3 border border-stone-200/70 shadow-xs">
            <p className="font-cormorant text-xs font-semibold tracking-wider text-[#52443b] uppercase">
              To:
            </p>
            <h2 className="font-script text-3xl sm:text-4xl text-[#1a1715] leading-tight font-bold">
              {guestFamilyName}
            </h2>
            <p className="font-cinzel text-[11px] sm:text-xs font-bold tracking-wider text-[#6e5546] pt-0.5">
              ({guestShowText})
            </p>
          </div>

          {/* Bottom: "Tap to Show Card" Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleOpen}
              className="inline-flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#6e584a] via-[#8c7465] to-[#b39a88] text-white shadow-md border-2 border-white ring-2 ring-[#8c7465]/30 group-hover:scale-110 group-active:scale-95 transition-transform duration-300">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>

              <span className="font-cinzel text-xs font-bold tracking-[0.2em] text-[#221c19] uppercase underline underline-offset-4 group-hover:text-black transition-colors">
                Tap To Show Card
              </span>
            </button>
          </div>
        </div>

        {/* Full clickable touch target for cover when closed */}
        {!isOpen && (
          <button
            type="button"
            onClick={handleOpen}
            aria-label={`Open ${eventType || 'Engagement'} invitation`}
            className="absolute inset-0 z-20 block h-full w-full cursor-pointer touch-manipulation border-0 bg-transparent p-0"
          />
        )}

        {/* ------------------------------------------------------------- */}
        {/* PAGE 2: ACTUAL CARD REVEALED (Full details visible)           */}
        {/* Smooth GPU-accelerated bloom & cross-fade in                 */}
        {/* ------------------------------------------------------------- */}
        <div
          className={`absolute top-[17%] left-[10%] right-[10%] bottom-[23%] z-10 flex flex-col items-center justify-between text-center px-2 py-2 transition-all duration-700 ease-in-out ${isOpen
              ? 'opacity-100 scale-100 pointer-events-auto translate-y-0 delay-150'
              : 'opacity-0 scale-95 pointer-events-none translate-y-3'
            }`}
        >
          {/* Top Flip/Back control */}
          <div className="w-full flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1 text-[10px] font-cinzel font-bold text-[#7a6456] hover:text-black uppercase tracking-wider p-1 cursor-pointer bg-white/70 rounded-md px-2 border border-stone-200/60 shadow-2xs hover:bg-white transition"
            >
              <span>↩ Cover</span>
            </button>
          </div>

          {/* Tagline & Host */}
          <div className="space-y-0.5">
            <p className="font-cinzel text-[11px] font-bold tracking-[0.26em] text-[#5c4a3f] uppercase">
              {eventType || 'Engagement Invitation'}
            </p>

            <p className="font-cormorant text-xs sm:text-sm italic font-semibold text-[#3b312b] leading-tight">
              {hostName ? `Together with ${hostName},` : 'Together with our families,'}
            </p>

            <p className="font-cinzel text-[9px] sm:text-[10px] tracking-widest text-[#6e5546] uppercase font-semibold">
              request the honor of your presence
            </p>
          </div>

          {/* Couple Names in Elegant Joining Handwriting */}
          <div className="my-1 w-full">
            <h1 className="font-script text-3xl sm:text-[40px] text-[#1a1715] leading-tight capitalize font-bold">
              {groomName || 'Groom Name'}
            </h1>

            <div className="flex items-center justify-center gap-2 my-0.5">
              <span className="h-px w-10 bg-[#9c897c]/60" />
              <span className="font-script text-2xl sm:text-3xl text-[#7e6454] leading-none font-normal">
                &
              </span>
              <span className="h-px w-10 bg-[#9c897c]/60" />
            </div>

            <h1 className="font-script text-3xl sm:text-[40px] text-[#1a1715] leading-tight capitalize font-bold">
              {brideName || 'Bride Name'}
            </h1>
          </div>

          {/* Floral Motif Divider */}
          <div className="flex items-center justify-center gap-2 text-[#8f7d71] text-xs">
            <span>❧</span>
            <span className="h-px w-12 bg-[#8f7d71]/50" />
            <span>❦</span>
          </div>

          {/* Date & Time */}
          {eventDate && (
            <div className="text-center">
              <p className="font-cinzel text-xs sm:text-sm font-bold text-[#1a1715] tracking-wider leading-tight">
                {formattedDate}
              </p>
              {eventTime && (
                <p className="font-cormorant text-xs sm:text-sm font-bold italic text-[#4a3e37] mt-0.5">
                  at {eventTime}
                </p>
              )}
            </div>
          )}

          {/* Venue */}
          {(venueName || venueAddress) && (
            <div className="max-w-[96%] text-center">
              {venueName && (
                <p className="font-cinzel text-xs sm:text-[13px] font-bold text-[#1a1715] tracking-wide leading-tight">
                  📍 {venueName}
                </p>
              )}
              {venueAddress && (
                <p className="font-cormorant text-[11px] sm:text-xs font-medium text-[#4a3e37] line-clamp-2 leading-tight mt-0.5">
                  {venueAddress}
                </p>
              )}
            </div>
          )}

          {/* Map Link & RSVP */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {mapLink && (
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-cinzel inline-flex items-center gap-1 rounded-full bg-[#52443b]/15 border border-[#52443b]/30 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-[#221c19] hover:bg-[#52443b]/25 transition"
              >
                <span>View Location</span>
                <span>↗</span>
              </a>
            )}

            {contactNumber && (
              <a
                href={`tel:${contactNumber}`}
                className="font-cormorant text-xs font-bold text-[#382b24] hover:underline"
              >
                RSVP: {contactNumber}
              </a>
            )}
          </div>

          {/* Custom Message */}
          {customMessage && (
            <p className="font-cormorant text-[10px] sm:text-[11px] italic font-medium text-[#4a3e37] max-w-[90%] line-clamp-2 leading-tight">
              &ldquo;{customMessage}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons Toolbar */}
      {!isPreview && _id && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-sm hover:bg-neutral-50 active:scale-95 transition"
          >
            <svg
              className="h-4 w-4 text-neutral-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
              />
            </svg>
            <span>{copied ? 'Link Copied! ✓' : 'Copy Share Link'}</span>
          </button>

          {/* Save PNG Button for Page 1 & Page 2 */}
          <CardExporter
            invitation={invitation}
            guest={guest}
            variant="button"
          />

          <Link
            href={`/invitation/${_id}${guest?.shareToken ? `?guest=${guest.shareToken}` : ''}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-neutral-800 active:scale-95 transition"
          >
            <span>Open Full Page Card</span>
            <span>↗</span>
          </Link>
        </div>
      )}
    </div>
  );
}
