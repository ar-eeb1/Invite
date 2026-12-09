import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';

const GuestSchema = new mongoose.Schema(
  {
    invitationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invitation',
      required: [true, 'Invitation ID is required'],
      index: true,
    },
    shareToken: {
      type: String,
      required: true,
      default: () => randomBytes(32).toString('base64url'),
      unique: true,
      sparse: true,
    },
    familyName: {
      type: String,
      required: [true, 'Family name is required'],
      trim: true,
    },
    showText: {
      type: String,
      required: [true, 'Show text is required (e.g. With Family, 2 Person)'],
      trim: true,
      default: 'With Family',
    },
    actualCount: {
      type: Number,
      required: [true, 'Actual head count is required'],
      min: [1, 'Actual count must be at least 1'],
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

const Guest = mongoose.models.Guest || mongoose.model('Guest', GuestSchema);

export default Guest;
