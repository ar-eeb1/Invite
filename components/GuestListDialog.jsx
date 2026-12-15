'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
  Sparkles,
} from 'lucide-react';
import CardExporter from '@/components/CardExporter';

const PRESET_SHOW_OPTIONS = [
  'With Family',
  'none',
  '2 Persons',
  '3 Persons',
  '4 Persons',
  '5 Persons',
  '1 Person',
];

export default function GuestListDialog({
  invitations = [],
  selectedInvitationId,
  children,
}) {
  const [open, setOpen] = useState(false);
  const [activeCardId, setActiveCardId] = useState(selectedInvitationId || '');
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Form states
  const [familyName, setFamilyName] = useState('');
  const [showType, setShowType] = useState('With Family');
  const [isCustomShow, setIsCustomShow] = useState(false);
  const [customShowText, setCustomShowText] = useState('');
  const [actualCount, setActualCount] = useState(8);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  const familyInputRef = useRef(null);

  // Sync activeCardId if passed prop changes or pick first invitation
  useEffect(() => {
    if (selectedInvitationId) {
      setActiveCardId(selectedInvitationId);
    } else if (!activeCardId && invitations.length > 0) {
      setActiveCardId(invitations[0]._id);
    }
  }, [selectedInvitationId, invitations, activeCardId]);

  // Fetch guests for active card
  const fetchGuests = async (cardId) => {
    if (!cardId) return;
    setLoading(true);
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
        setError(result.error || 'Failed to load guest list');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && activeCardId) {
      fetchGuests(activeCardId);
    }
  }, [open, activeCardId]);

  // Handle Add Guest
  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!activeCardId) {
      setError('Please select an invitation card first');
      return;
    }
    if (!familyName.trim()) {
      setError('Please enter family or guest name');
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
      // Keep selected showType or reset
      if (familyInputRef.current) {
        familyInputRef.current.focus();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  // Handle Delete Guest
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

  // Handle Copy Link
  const handleCopyLink = (guest) => {
    if (typeof window !== 'undefined' && activeCardId && guest.shareToken) {
      const url = `${window.location.origin}/invitation/${activeCardId}?guest=${guest.shareToken}`;
      navigator.clipboard.writeText(url);
      setCopiedId(guest._id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const totalActual = guests.reduce(
    (sum, g) => sum + (Number(g.actualCount) || 0),
    0
  );

  const activeCard = invitations.find((i) => i._id === activeCardId);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button
            variant="outline"
            className="border-neutral-300 font-medium hover:bg-neutral-100"
          >
            Guest List
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="w-[60rem] h-[40rem] flex flex-col m-10 bg-white rounded-2xl shadow-2xl">
        <DialogHeader className="border-b border-stone-200/80 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-[#8b263e]">
                  <Users className="h-4 w-4" />
                </span>
                <DialogTitle className="text-xl sm:text-2xl font-serif font-bold text-neutral-900">
                  Guest List & Headcount Tracker
                </DialogTitle>
              </div>
              <DialogDescription className="text-xs text-neutral-500 mt-1">
                Manage recipients, customize how their names appear on the card, and count expected guests.
              </DialogDescription>
            </div>
          </div>

        </DialogHeader>


        {/* Quick Stat Badges */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-1.5 border border-stone-200 text-xs">
            <Mail className="h-3.5 w-3.5 text-neutral-500" />
            <span className="font-semibold text-neutral-800">{guests.length}</span>
            <span className="text-neutral-500 text-[11px]">Cards</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-[#8b263e]/10 px-3 py-1.5 border border-[#8b263e]/20 text-xs text-[#8b263e]">
            <Users className="h-3.5 w-3.5" />
            <span className="font-bold">{totalActual}</span>
            <span className="text-[11px] opacity-80">Persons Total</span>
          </div>
        </div>

        {/* Invitation Card Selector (if multiple cards exist) */}
        {invitations.length > 1 && (
          <div className="mt-3 flex items-center gap-2 pt-2 border-t border-stone-100">
            <Label className="text-xs font-medium text-neutral-500 whitespace-nowrap">
              Current Card:
            </Label>
            <Select value={activeCardId} onValueChange={setActiveCardId}>
              <SelectTrigger className="w-full sm:w-80 text-xs h-8 bg-stone-50">
                <SelectValue placeholder="Choose invitation card" />
              </SelectTrigger>
              <SelectContent>
                {invitations.map((inv) => (
                  <SelectItem key={inv._id} value={inv._id}>
                    {[inv.groomName, inv.brideName].filter(Boolean).join(' & ') ||
                      inv.eventType ||
                      'Untitled Card'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* ADD GUEST FORM (CLEAN, MODERN, SPACIOUS)                     */}
        {/* ------------------------------------------------------------- */}
        <div className="rounded-2xl border border-stone-200/90 bg-stone-50/70 p-4 sm:p-5 shadow-xs transition">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-800 uppercase">
              <UserPlus className="h-4 w-4 text-[#8b263e]" />
              <span>Add Guest Entry</span>
            </div>
            <span className="text-[11px] text-neutral-400">
              Press Enter to add quickly
            </span>
          </div>

          <form onSubmit={handleAddGuest} className="">
            <div className="flex flex-col w-full items-start">
              <div className="w-full py-2">
                <Label
                  htmlFor="family-input"
                  className="text-xs font-semibold text-neutral-700 flex items-center gap-1"
                >
                  <span>Family / Guest Name</span>
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="family-input"
                  ref={familyInputRef}
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="e.g. Mr and Mrs Saleem"
                  className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400 shadow-2xs"
                  required
                />
              </div>

              {/* Show Format (4 Cols) */}
              <div className="w-full flex flex-col py-2">
                <div className="flex items-center justify-between w-full">
                  <Label className="text-xs font-semibold text-neutral-700 w-full ">
                    Show On Card
                  </Label>
                  <button
                    type="button"
                    onClick={() => setIsCustomShow(!isCustomShow)}
                    className="text-[10px] text-[#8b263e] hover:underline font-medium "
                  >
                    {isCustomShow ? 'Use Preset' : 'Custom Text'}
                  </button>
                </div>

                {!isCustomShow ? (
                  <Select
                    value={showType}
                    onValueChange={(val) => setShowType(val)}
                  >
                    <SelectTrigger className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400 shadow-2xs">
                      <SelectValue placeholder="Select display tag" />
                    </SelectTrigger>
                    <SelectContent className={'mt-10 bg-white w-full flex'}>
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
                    placeholder="e.g. Along with family & kids"
                    className="bg-white text-xs h-10 border-stone-300 focus-visible:ring-stone-400 shadow-2xs"
                    autoFocus
                  />
                )}
              </div>

              {/* Actual Headcount (3 Cols) */}
              <div className="sm:col-span-3 space-y-1.5">
                <Label
                  htmlFor="headcount-input"
                  className="text-xs font-semibold text-neutral-700"
                  title="Estimated headcount for food/catering calculations"
                >
                  Actual Headcount
                </Label>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1 flex items-center">
                    <button
                      type="button"
                      onClick={() => setActualCount((prev) => Math.max(1, Number(prev) - 1))}
                      className="absolute left-1.5 p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                      tabIndex={-1}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <Input
                      id="headcount-input"
                      type="number"
                      min="1"
                      value={actualCount}
                      onChange={(e) => setActualCount(e.target.value)}
                      className="bg-white text-xs h-10 border-stone-300 text-center font-bold px-7 shadow-2xs focus-visible:ring-stone-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setActualCount((prev) => Number(prev) + 1)}
                      className="absolute right-1.5 p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                      tabIndex={-1}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={isAdding}
                    className="bg-[#8b263e] hover:bg-[#721f32] text-white text-xs h-10 px-4 font-semibold shadow-xs shrink-0 cursor-pointer"
                  >
                    {isAdding ? 'Adding...' : '+ Add'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick-Pick Tag Chips for Fast Entry */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-medium text-neutral-400 mr-1">
                Quick Tags:
              </span>
              {PRESET_SHOW_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setShowType(tag);
                    setIsCustomShow(false);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition cursor-pointer ${!isCustomShow && showType === tag
                    ? 'bg-[#8b263e] text-white shadow-2xs'
                    : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-100'
                    }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* GUEST LIST TABLE (CLEAN, MATCHES USER REFERENCE)              */}
        {/* ------------------------------------------------------------- */}
        <div className="mt-4 rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-xs">
          {loading ? (
            <div className="py-20 text-center text-xs text-neutral-500">
              Loading guest records...
            </div>
          ) : guests.length === 0 ? (
            <div className="py-14 text-center px-4">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-400">
                <Users className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-neutral-700">No guests added yet</p>
              <p className="text-xs text-neutral-400 mt-0.5 max-w-sm mx-auto">
                Type the family name above and click &quot;+ Add&quot; to build your recipient list.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/80 text-stone-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4 sm:px-6">Family Name</th>
                    <th className="py-3 px-4 text-center">Show</th>
                    <th className="py-3 px-4 text-center">Actual</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100 font-medium text-neutral-700">
                  {guests.map((g) => {
                    const isCopied = copiedId === g._id;
                    return (
                      <tr
                        key={g._id}
                        className="hover:bg-stone-50/70 transition duration-150 group"
                      >
                        {/* Family Name */}
                        <td className="py-3 px-4 sm:px-6 font-semibold text-neutral-900">
                          {g.familyName}
                        </td>

                        {/* Show on card */}
                        <td className="py-3 px-4 text-center">
                          <span className="inline-block rounded-full bg-stone-100 border border-stone-200/60 px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
                            {g.showText}
                          </span>
                        </td>

                        {/* Actual Count */}
                        <td className="py-3 px-4 text-center font-bold text-neutral-900 text-sm">
                          {g.actualCount}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 sm:px-6 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {/* Copy Link Button */}
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleCopyLink(g)}
                              className={`h-7 px-3 text-[11px] font-bold tracking-wider rounded-lg transition duration-200 cursor-pointer shadow-2xs ${isCopied
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-neutral-900 text-white hover:bg-neutral-800'
                                }`}
                            >
                              {isCopied ? (
                                <span className="inline-flex items-center gap-1">
                                  <Check className="h-3 w-3" /> COPIED
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <Copy className="h-3 w-3" /> COPY LINK
                                </span>
                              )}
                            </Button>

                            {/* Save Card PNG Button (Pages 1 & 2) */}
                            <CardExporter
                              invitation={activeCard}
                              guest={g}
                              variant="icon"
                              className="h-7 px-2.5 text-[11px]"
                            />

                            {/* Open Direct Preview in new tab */}
                            <a
                              href={`/invitation/${activeCardId}?guest=${g.shareToken}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition"
                              title="Open personalized card in new tab"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>

                            {/* Delete Guest */}
                            <button
                              type="button"
                              onClick={() => handleDeleteGuest(g._id)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete guest"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                    <td className="py-3.5 px-4 sm:px-6 text-xs uppercase tracking-wider">
                      TOTAL ({guests.length} Cards)
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs text-stone-500 font-normal">
                      Total Headcount:
                    </td>
                    <td className="py-3.5 px-4 text-center text-base font-extrabold text-[#8b263e]">
                      {totalActual}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right text-xs text-stone-500 font-normal">
                      people counted
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog >
  );
}
