'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EVENT_TYPES, CARD_TEMPLATES } from '@/lib/constants';

const INITIAL_FORM = {
  eventType: 'Engagement',
  template: 'engagement-floral',
  brideName: '',
  groomName: '',
  hostName: '',
  eventDate: '',
  eventTime: '',
  venueName: '',
  venueAddress: '',
  mapLink: '',
  customMessage: '',
  contactNumber: '',
};

export default function AddInvitationDialog({ onInvitationAdded, children }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create invitation');
      }

      setFormData(INITIAL_FORM);
      setOpen(false);
      if (onInvitationAdded) {
        onInvitationAdded(data.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button>Create Invitation Card</Button>}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Invitation Card</DialogTitle>
          <DialogDescription>
            Configure your event details and choose a template. Guest lists can be linked later.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Event Type */}
            <div className="space-y-1.5">
              <Label htmlFor="eventType">Event Type *</Label>
              <Select
                value={formData.eventType}
                onValueChange={(val) => handleSelectChange('eventType', val)}
              >
                <SelectTrigger id="eventType" className="w-full">
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Template */}
            <div className="space-y-1.5">
              <Label htmlFor="template">Card Template *</Label>
              <Select
                value={formData.template}
                onValueChange={(val) => handleSelectChange('template', val)}
              >
                <SelectTrigger id="template" className="w-full">
                  <SelectValue placeholder="Choose template" />
                </SelectTrigger>
                <SelectContent>
                  {CARD_TEMPLATES.map((tmpl) => (
                    <SelectItem key={tmpl.id} value={tmpl.id}>
                      {tmpl.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Groom Name */}
            <div className="space-y-1.5">
              <Label htmlFor="groomName">Groom Name</Label>
              <Input
                id="groomName"
                name="groomName"
                value={formData.groomName}
                onChange={handleChange}
                placeholder="e.g. Alexander Hayes"
              />
            </div>

            {/* Bride Name */}
            <div className="space-y-1.5">
              <Label htmlFor="brideName">Bride Name</Label>
              <Input
                id="brideName"
                name="brideName"
                value={formData.brideName}
                onChange={handleChange}
                placeholder="e.g. Sophia Montgomery"
              />
            </div>

            {/* Host Name */}
            <div className="space-y-1.5">
              <Label htmlFor="hostName">Host / Family Name</Label>
              <Input
                id="hostName"
                name="hostName"
                value={formData.hostName}
                onChange={handleChange}
                placeholder="e.g. Mr. & Mrs. Montgomery"
              />
            </div>

            {/* Contact Number */}
            <div className="space-y-1.5">
              <Label htmlFor="contactNumber">Contact / RSVP Number</Label>
              <Input
                id="contactNumber"
                name="contactNumber"
                type="tel"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="+1 234 567 8900"
              />
            </div>

            {/* Event Date */}
            <div className="space-y-1.5">
              <Label htmlFor="eventDate">Event Date *</Label>
              <Input
                id="eventDate"
                name="eventDate"
                type="date"
                required
                value={formData.eventDate}
                onChange={handleChange}
              />
            </div>

            {/* Event Time */}
            <div className="space-y-1.5">
              <Label htmlFor="eventTime">Event Time</Label>
              <Input
                id="eventTime"
                name="eventTime"
                type="text"
                value={formData.eventTime}
                onChange={handleChange}
                placeholder="e.g. 06:30 PM"
              />
            </div>

            {/* Venue Name */}
            <div className="space-y-1.5">
              <Label htmlFor="venueName">Venue Name</Label>
              <Input
                id="venueName"
                name="venueName"
                value={formData.venueName}
                onChange={handleChange}
                placeholder="e.g. The Rosewood Grand Ballroom"
              />
            </div>

            {/* Map Link */}
            <div className="space-y-1.5">
              <Label htmlFor="mapLink">Map Link (URL)</Label>
              <Input
                id="mapLink"
                name="mapLink"
                type="url"
                value={formData.mapLink}
                onChange={handleChange}
                placeholder="https://maps.google.com/..."
              />
            </div>
          </div>

          {/* Venue Address */}
          <div className="space-y-1.5">
            <Label htmlFor="venueAddress">Venue Address</Label>
            <Input
              id="venueAddress"
              name="venueAddress"
              value={formData.venueAddress}
              onChange={handleChange}
              placeholder="e.g. 124 Grand Avenue, Beverly Hills, CA"
            />
          </div>

          {/* Custom Message */}
          <div className="space-y-1.5">
            <Label htmlFor="customMessage">Invitation Note / Custom Message</Label>
            <Textarea
              id="customMessage"
              name="customMessage"
              rows={3}
              value={formData.customMessage}
              onChange={handleChange}
              placeholder="Your presence will make our celebration even more memorable..."
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating Card...' : 'Save Invitation Card'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
