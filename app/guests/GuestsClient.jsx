'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  UserPlus,
  Users,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Plus,
  Minus,
  Mail,
  ArrowLeft,
  Calendar,
  MapPin,
} from 'lucide-react';
import CardExporter from '@/components/CardExporter';
import LogoutButton from '@/components/LogoutButton';

const PRESET_SHOW_OPTIONS = [
  'With Family',
  '2 Persons',
  '3 Persons',
  '4 Persons',
  '5 Persons',
  '1 Person',
];

function GuestsContent() {
  const searchParams = useSearchParams();
  const initialCardId = searchParams.get('cardId');

  const [invitations, setInvitations] = useState([]);
  const [activeCardId, setActiveCardId] = useState(initialCardId || '');
  const [guests, setGuests] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loadingGuests, setLoadingGuests] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Form inputs
  const [familyName, setFamilyName] = useState('');
  const [showType, setShowType] = useState('With Family');
  const [isCustomShow, setIsCustomShow] = useState(false);
  const [customShowText, setCustomShowText] = useState('');
  const [actualCount, setActualCount] = useState(8);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  const familyInputRef = useRef(null);

  // Fetch all invitations
  useEffect(() => {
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
          if (!activeCardId && result.data.length > 0) {
            setActiveCardId(result.data[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load invitations:', err);
      } finally {
        setLoadingCards(false);
      }
    };
    fetchInvitations();
  }, [activeCardId]);

  // Fetch guests whenever activeCardId changes
  const fetchGuests = async (cardId) => {
    if (!cardId) return;
    setLoadingGuests(true);
    setError('');
    try {
      const res = await fetch(`/api/guests?invitationId=${cardId}`);
      if (res.status === 401) {
        window.location.replace('/login');
        return;
      }

      const result = await res.json();
      if (result.success) {
        setGuests(result.data);
      } else {
        setError(result.error || 'Failed to fetch guest list');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingGuests(false);
    }
  };

  useEffect(() => {
    if (activeCardId) {
      fetchGuests(activeCardId);
    }
  }, [activeCardId]);

  // Add Guest handler
  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!activeCardId) {
      setError('Please select or create an invitation card first');
      return;
    }
    if (!familyName.trim()) {
      setError('Family Name is required');
      return;
    }

    setIsAdding(true);
    setError('');

    const resolvedShowText = isCustomShow
      ? customShowText.trim() || 'With Family'
      : showType;

    try {
      const res = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId: activeCardId,
          familyName: familyName.trim(),
          showText: resolvedShowText,
          actualCount: Math.max(1, Number(actualCount) || 1),
        }),
      });

      const result = await res.json();
      if (res.status === 401) {
        window.location.replace('/login');
        return;
      }

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to add guest');
      }

      setGuests((prev) => [result.data, ...prev]);
      setFamilyName('');
      setCustomShowText('');
      if (familyInputRef.current) {
        familyInputRef.current.focus();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  // Delete Guest handler
  const handleDeleteGuest = async (id) => {
    try {
      const res = await fetch(`/api/guests?id=${id}`, { method: 'DELETE' });
      if (res.status === 401) {
        window.location.replace('/login');
        return;
      }

      const result = await res.json();
      if (result.success) {
        setGuests((prev) => prev.filter((g) => g._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete guest:', err);
    }
  };

  // Copy Link handler
  const handleCopyLink = (guest) => {
    if (typeof window !== 'undefined' && activeCardId && guest.shareToken) {
      const url = `${window.location.origin}/invitation/${activeCardId}?guest=${guest.shareToken}`;
      navigator.clipboard.writeText(url);
      setCopiedId(guest._id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const activeCard = invitations.find((i) => i._id === activeCardId);
  const totalActual = guests.reduce(
    (sum, g) => sum + (Number(g.actualCount) || 0),
    0
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Top Navigation & Header */}
      <div className="space-y-4 border-b border-stone-200/80 pb-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
          <LogoutButton />

          {/* Switch Event Card */}
          {invitations.length > 1 && (
            <div className="flex items-center gap-2">
              <Label className="text-xs font-medium text-neutral-500 hidden sm:inline">
                Select Card:
              </Label>
              <Select value={activeCardId} onValueChange={setActiveCardId}>
                <SelectTrigger className="w-64 text-xs h-8 bg-white border-stone-300">
                  <SelectValue placeholder="Choose invitation" />
                </SelectTrigger>
                <SelectContent>
                  {invitations.map((inv) => (
                    <SelectItem key={inv._id} value={inv._id}>
                      {[inv.groomName, inv.brideName].filter(Boolean).join(' & ') ||
                        inv.eventType ||
                        'Card'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold tracking-tight text-neutral-900">
              Guest List Database
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Personalize card invitations, copy recipient share links, and track total headcounts for catering.
            </p>
          </div>

          {/* Live Stats */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 border border-stone-200 shadow-2xs">
              <Mail className="h-4 w-4 text-stone-500" />
              <div>
                <div className="text-base font-bold text-neutral-900 leading-none">
                  {guests.length}
                </div>
                <div className="text-[10px] text-neutral-400 uppercase font-semibold">
                  Cards to Send
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-[#8b263e]/10 px-4 py-2 border border-[#8b263e]/20 shadow-2xs">
              <Users className="h-4 w-4 text-[#8b263e]" />
              <div>
                <div className="text-base font-bold text-[#8b263e] leading-none">
                  {totalActual}
                </div>
                <div className="text-[10px] text-[#8b263e]/80 uppercase font-semibold">
                  Headcount (Actual)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Card Info Strip */}
        {activeCard && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600 bg-white/70 rounded-xl p-3 border border-stone-200/80">
            <span className="font-serif font-bold text-neutral-900 text-sm">
              {[activeCard.groomName, activeCard.brideName].filter(Boolean).join(' & ')}
            </span>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-semibold text-stone-700 text-[11px]">
              {activeCard.eventType}
            </span>
            {activeCard.eventDate && (
              <span className="flex items-center gap-1 text-stone-500">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(activeCard.eventDate).toLocaleDateString()}
              </span>
            )}
            {activeCard.venueName && (
              <span className="flex items-center gap-1 text-stone-500 truncate max-w-xs">
                <MapPin className="h-3.5 w-3.5" />
                {activeCard.venueName}
              </span>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* ADD GUEST FORM (Spacious, Fast, Elegant)                     */}
      {/* ------------------------------------------------------------- */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm font-bold tracking-wider text-neutral-800 uppercase">
            <UserPlus className="h-4 w-4 text-[#8b263e]" />
            <span>Add Guest Entry</span>
          </div>
          <span className="text-xs text-neutral-400 hidden sm:inline">
            Type name & press Enter to add instantly
          </span>
        </div>

        <form onSubmit={handleAddGuest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            {/* Family / Guest Name */}
            <div className="sm:col-span-5 space-y-1.5">
              <Label htmlFor="family" className="text-xs font-semibold text-neutral-700">
                Family / Recipient Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="family"
                ref={familyInputRef}
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="e.g. Mr and Mrs Saleem"
                className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400"
                required
              />
            </div>

            {/* Show On Card */}
            <div className="sm:col-span-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-neutral-700">
                  Show On Card
                </Label>
                <button
                  type="button"
                  onClick={() => setIsCustomShow(!isCustomShow)}
                  className="text-[11px] text-[#8b263e] hover:underline font-semibold"
                >
                  {isCustomShow ? 'Use Preset' : 'Custom Text'}
                </button>
              </div>

              {!isCustomShow ? (
                <Select value={showType} onValueChange={setShowType}>
                  <SelectTrigger className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400">
                    <SelectValue placeholder="Display option" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRESET_SHOW_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  value={customShowText}
                  onChange={(e) => setCustomShowText(e.target.value)}
                  placeholder="e.g. Along with Family"
                  className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400"
                  autoFocus
                />
              )}
            </div>

            {/* Actual Headcount */}
            <div className="sm:col-span-3 space-y-1.5">
              <Label
                htmlFor="actual"
                className="text-xs font-semibold text-neutral-700"
                title="Estimated actual headcount for catering"
              >
                Actual Headcount
              </Label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 flex items-center">
                  <button
                    type="button"
                    onClick={() => setActualCount((prev) => Math.max(1, Number(prev) - 1))}
                    className="absolute left-1.5 p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                    tabIndex={-1}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <Input
                    id="actual"
                    type="number"
                    min="1"
                    value={actualCount}
                    onChange={(e) => setActualCount(e.target.value)}
                    className="bg-white text-xs h-10 border-stone-300 text-center font-bold px-7"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setActualCount((prev) => Number(prev) + 1)}
                    className="absolute right-1.5 p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                    tabIndex={-1}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={isAdding}
                  className="bg-[#8b263e] hover:bg-[#721f32] text-white text-xs h-10 px-5 font-semibold shrink-0 cursor-pointer shadow-xs"
                >
                  {isAdding ? 'Adding...' : '+ Add'}
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Tag Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-medium text-neutral-400 mr-1">
              Quick Selection:
            </span>
            {PRESET_SHOW_OPTIONS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setShowType(tag);
                  setIsCustomShow(false);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  !isCustomShow && showType === tag
                    ? 'bg-[#8b263e] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 border border-stone-200 hover:bg-stone-200/80'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* GUEST TABLE (Matching PDF Reference Layout)                   */}
      {/* ------------------------------------------------------------- */}
      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs">
        {loadingGuests ? (
          <div className="py-24 text-center text-xs text-neutral-500">
            Loading guests...
          </div>
        ) : guests.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-400">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold text-neutral-800">No guests added yet</h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
              Use the form above to add recipient family names and generate personalized links.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-700 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-6">Family Name</th>
                  <th className="py-3.5 px-4 text-center">Show</th>
                  <th className="py-3.5 px-4 text-center">Actual</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-100 font-medium text-neutral-700">
                {guests.map((g) => {
                  const isCopied = copiedId === g._id;
                  return (
                    <tr
                      key={g._id}
                      className="hover:bg-stone-50/80 transition duration-150"
                    >
                      {/* Family Name */}
                      <td className="py-4 px-6 font-semibold text-neutral-900 text-sm">
                        {g.familyName}
                      </td>

                      {/* Show on card */}
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block rounded-full bg-stone-100 border border-stone-200 px-3 py-0.5 text-xs font-medium text-stone-800">
                          {g.showText}
                        </span>
                      </td>

                      {/* Actual Count */}
                      <td className="py-4 px-4 text-center font-bold text-neutral-900 text-base">
                        {g.actualCount}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          {/* Copy Link Button */}
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleCopyLink(g)}
                            className={`h-8 px-3.5 text-xs font-bold tracking-wider rounded-lg transition duration-200 cursor-pointer shadow-2xs ${
                              isCopied
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-neutral-900 text-white hover:bg-neutral-800'
                            }`}
                          >
                            {isCopied ? (
                              <span className="inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5" /> COPIED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5">
                                <Copy className="h-3.5 w-3.5" /> COPY LINK
                              </span>
                            )}
                          </Button>

                          {/* Save Card PNG Button (Pages 1 & 2) */}
                          <CardExporter
                            invitation={activeCard}
                            guest={g}
                            variant="icon"
                          />

                          {/* Open Direct Preview in new tab */}
                          <a
                            href={`/invitation/${activeCardId}?guest=${g.shareToken}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition"
                            title="Open personalized card in new tab"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>

                          {/* Delete Guest */}
                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(g._id)}
                            className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            title="Delete guest"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Table Footer matching user reference */}
              <tfoot>
                <tr className="border-t-2 border-stone-200 bg-stone-50 font-bold text-neutral-900">
                  <td className="py-4 px-6 text-xs uppercase tracking-wider">
                    TOTAL ({guests.length} Cards)
                  </td>
                  <td className="py-4 px-4 text-center text-xs text-stone-500 font-normal">
                    Total Headcount:
                  </td>
                  <td className="py-4 px-4 text-center text-lg font-extrabold text-[#8b263e]">
                    {totalActual}
                  </td>
                  <td className="py-4 px-6 text-right text-xs text-stone-500 font-normal">
                    people counted
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GuestsPage() {
  return (
    <main className="min-h-screen bg-[#faf8f5] p-6 sm:p-10">
      <Suspense
        fallback={
          <div className="py-24 text-center text-sm text-neutral-500">
            Loading guest list...
          </div>
        }
      >
        <GuestsContent />
      </Suspense>
    </main>
  );
}
