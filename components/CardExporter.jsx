'use client';

import { useState, useRef } from 'react';
import { toPng } from 'html-to-image';
import { Download, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ENGAGEMENT_BACKGROUND_IMAGE,
  GRADUATION_BACKGROUND_IMAGE,
  WEDDING_BACKGROUND_IMAGE,
} from '@/lib/constants';

export default function CardExporter({
  invitation,
  guest,
  variant = 'button', // 'button' | 'icon' | 'menu'
  className = '',
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [done, setDone] = useState(false);

  const page1Ref = useRef(null);
  const page2Ref = useRef(null);
  const page3Ref = useRef(null);

  if (!invitation) return null;

  const {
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

  const safeFileName = (guestFamilyName || 'Invitation')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_');

  const downloadPage = async (ref, fileName) => {
    if (!ref.current) return;

    const dataUrl = await toPng(ref.current, {
      pixelRatio: 2.5,
      quality: 0.98,
      cacheBust: true,
    });

    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = async () => {
    setIsExporting(true);
    setDone(false);

    try {
      await downloadPage(page1Ref, `${safeFileName}-Page-1-Cover.png`);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await downloadPage(page2Ref, `${safeFileName}-Page-2-Graduation.png`);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await downloadPage(page3Ref, `${safeFileName}-Page-3-Engagement.png`);

      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (err) {
      console.error('Failed to export card PNGs:', err);
      alert('Could not save PNG. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      {variant === 'icon' ? (
        <Button
          type="button"
          size="sm"
          onClick={handleDownload}
          disabled={isExporting}
          className={`h-8 px-2.5 text-xs font-bold tracking-wider rounded-lg transition duration-200 cursor-pointer shadow-2xs ${
            done
              ? 'bg-emerald-600 text-white'
              : 'bg-[#8b263e] text-white hover:bg-[#721f32]'
          } ${className}`}
          title="Save all 3 sections as PNG"
        >
          {isExporting ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> SAVING...
            </span>
          ) : done ? (
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" /> SAVED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" /> SAVE
            </span>
          )}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={handleDownload}
          disabled={isExporting}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-sm hover:bg-neutral-50 active:scale-95 transition ${className}`}
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#8b263e]" />
              <span>Saving all 3 sections...</span>
            </>
          ) : done ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-700">PNGs Saved! ✓</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4 text-neutral-600" />
              <span>Save all 3 sections as PNG</span>
            </>
          )}
        </Button>
      )}

      {/* Offscreen high-resolution render targets for PNG export */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] z-[-1] opacity-100 flex flex-col gap-8"
      >
        {/* ============================================================== */}
        {/* TARGET 1: PAGE 1 (COVER)                                       */}
        {/* ============================================================== */}
        <div
          ref={page1Ref}
          style={{ width: '420px', height: '746px' }}
          className="relative overflow-hidden rounded-2xl bg-stone-100 shadow-none border-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={WEDDING_BACKGROUND_IMAGE}
            alt="Card Background"
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
            crossOrigin="anonymous"
          />

          <div className="absolute top-[17%] left-[10%] right-[10%] bottom-[23%] flex flex-col items-center justify-between text-center px-2 py-4">
            <div className="space-y-1">
              
              <h1 className="font-cinzel text-2xl font-bold tracking-[0.12em] text-[#5b3e1b] uppercase leading-tight">
                A Celebration of Love
              </h1>
              <div className="mx-auto flex items-center justify-center gap-1.5 text-[#8f7d71] text-xs pt-0.5">
                <span>❧</span>
                <span className="h-px w-10 bg-[#8f7d71]/40" />
                <span>❦</span>
              </div>
              <p className="font-cormorant text-sm italic font-semibold text-[#6d5740]">
                Two milestones, one unforgettable evening
              </p>
            </div>

            <div className="my-auto py-3 space-y-1 w-full bg-white/70 rounded-xl p-4 border border-stone-200/80 shadow-xs">
              <p className="font-cormorant text-xs font-semibold tracking-wider text-[#52443b] uppercase">
                To:
              </p>
              <h2 className="font-script text-4xl text-[#1a1715] leading-tight font-bold">
                {guestFamilyName}
              </h2>
              <p className="font-cinzel text-xs font-bold tracking-wider text-[#6e5546] pt-0.5">
                ({guestShowText})
              </p>
            </div>

            <div className="pt-2 flex flex-col items-center gap-1">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#6e584a] via-[#8c7465] to-[#b39a88] text-white shadow-md border-2 border-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-cinzel text-xs font-bold tracking-[0.2em] text-[#221c19] uppercase">
                Open Invitation
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TARGET 2: PAGE 2 (GRADUATION ANNOUNCEMENT)                    */}
        {/* ============================================================== */}
        <div
          ref={page2Ref}
          style={{ width: '420px', height: '746px' }}
          className="relative overflow-hidden rounded-2xl bg-stone-100 shadow-none border-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={GRADUATION_BACKGROUND_IMAGE}
            alt="Card Background"
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
            crossOrigin="anonymous"
          />

          <div className="absolute inset-x-[8%] top-[15%] rounded-2xl border border-[#b99450]/40 bg-[#fffaf0]/85 px-5 py-5 text-center shadow-lg">
            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#846532]">
              The Cap & Gown Moment
            </p>
            <h1 className="mt-2 font-script text-6xl font-bold leading-tight text-[#3d3024]">
              {groomName || 'Areeb'}
            </h1>
            <p className="mx-auto mt-2 max-w-[19rem] font-cormorant text-lg font-semibold leading-snug text-[#514332]">
              has graduated and would love to celebrate this special milestone
              with you!
            </p>
            <div className="mx-auto my-3 flex items-center justify-center gap-2 text-[#a27a34]">
              <span className="h-px w-8 bg-[#a27a34]/50" />
              <span aria-hidden="true">✦</span>
              <span className="h-px w-8 bg-[#a27a34]/50" />
            </div>
            <p className="inline-flex rounded-full border border-[#9d7a3d]/35 bg-[#f5ecd8]/90 px-4 py-1.5 font-cinzel text-xs font-bold uppercase tracking-[0.12em] text-[#684a20]">
              Degree&apos;d &amp; Ring&apos;d.
            </p>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TARGET 3: PAGE 3 (ENGAGEMENT ANNOUNCEMENT)                     */}
        {/* ============================================================== */}
        <div
          ref={page3Ref}
          style={{ width: '420px', height: '746px' }}
          className="relative overflow-hidden rounded-2xl bg-stone-100 shadow-none border-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ENGAGEMENT_BACKGROUND_IMAGE}
            alt="Card Background"
            className="absolute inset-0 w-full h-full object-fill pointer-events-none"
            crossOrigin="anonymous"
          />

          <div className="absolute inset-x-[9%] top-[7%] bottom-[8%] flex flex-col items-center justify-between rounded-2xl border border-[#b99450]/30 bg-[#fffaf0]/80 px-4 py-4 text-center shadow-lg">
            <div className="space-y-1">
              <p className="font-cinzel text-[10px] font-bold tracking-[0.2em] text-[#846532] uppercase">
                Engagement Celebration
              </p>
              <p className="font-cormorant text-xs italic font-semibold text-[#514332]">
                {hostName ? `Together with ${hostName},` : 'Together with our families,'}
              </p>
              <p className="font-cinzel text-[9px] tracking-widest text-[#6e5546] uppercase font-semibold">
                request the honor of your presence
              </p>
            </div>

            <div className="my-1 w-full">
              <h1 className="font-script text-[40px] text-[#3d3024] leading-tight capitalize font-bold">
                {groomName || 'Groom Name'}
              </h1>
              <div className="flex items-center justify-center gap-2 my-0.5">
                <span className="h-px w-10 bg-[#9c897c]/60" />
                <span className="font-script text-3xl text-[#7e6454] leading-none font-normal">&</span>
                <span className="h-px w-10 bg-[#9c897c]/60" />
              </div>
              <h1 className="font-script text-[40px] text-[#3d3024] leading-tight capitalize font-bold">
                {brideName || 'Bride Name'}
              </h1>
            </div>

            {eventDate && (
              <div className="text-center">
                <p className="font-cinzel text-xs font-bold text-[#3d3024] tracking-wider leading-tight">
                  {formattedDate}
                </p>
                {eventTime && (
                  <p className="font-cormorant text-xs font-bold italic text-[#514332] mt-0.5">
                    at {eventTime}
                  </p>
                )}
              </div>
            )}

            {(venueName || venueAddress) && (
              <div className="max-w-[96%] text-center">
                {venueName && (
                  <p className="font-cinzel text-xs font-bold text-[#3d3024] tracking-wide leading-tight">
                    {venueName}
                  </p>
                )}
                {venueAddress && (
                  <p className="font-cormorant text-[11px] font-medium text-[#514332] line-clamp-2 leading-tight mt-0.5">
                    {venueAddress}
                  </p>
                )}
              </div>
            )}

            {contactNumber && (
              <p className="font-cormorant text-xs font-bold text-[#382b24]">
                RSVP: {contactNumber}
              </p>
            )}

            {customMessage && (
              <p className="font-cormorant text-[10px] italic font-medium text-[#4a3e37] max-w-[90%] line-clamp-2 leading-tight">
                &ldquo;{customMessage}&rdquo;
              </p>
            )}

            {mapLink && (
              <p className="font-cinzel text-[9px] font-bold uppercase tracking-widest text-[#684a20]">
                View Location
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
