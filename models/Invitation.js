import mongoose from 'mongoose';
import { EVENT_TYPES, CARD_TEMPLATES } from '@/lib/constants';

const InvitationSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: {
        values: EVENT_TYPES,
        message: '{VALUE} is not a valid event type',
      },
      default: 'Engagement',
    },
    template: {
      type: String,
      required: [true, 'Template is required'],
      default: 'engagement-floral',
      trim: true,
    },
    brideName: {
      type: String,
      trim: true,
      default: '',
    },
    groomName: {
      type: String,
      trim: true,
      default: '',
    },
    hostName: {
      type: String,
      trim: true,
      default: '',
    },
    personsCount: {
      type: Number,
      min: [1, 'Persons count must be at least 1'],
      default: 1,
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    eventTime: {
      type: String,
      trim: true,
      default: '',
    },
    venueName: {
      type: String,
      trim: true,
      default: '',
    },
    venueAddress: {
      type: String,
      trim: true,
      default: '',
    },
    mapLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: function (v) {
          if (!v) return true;
          return /^(https?:\/\/)/i.test(v);
        },
        message: 'Map link must be a valid URL starting with http:// or https://',
      },
    },
    customMessage: {
      type: String,
      trim: true,
      default: '',
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Invitation = mongoose.models.Invitation || mongoose.model('Invitation', InvitationSchema);

export default Invitation;
