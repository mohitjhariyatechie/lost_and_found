import mongoose from 'mongoose';

const claimStatusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      required: true
    },
    changedAt: {
      type: Date,
      required: true
    },
    changedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    note: {
      type: String,
      default: ''
    }
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true
    },
    claimantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true
    },
    identifyingDescription: {
      type: String,
      required: true
    },
    lossContext: {
      type: String,
      required: true
    },
    identifyingMarks: {
      type: String,
      default: ''
    },
    proofImageUrl: {
      type: String,
      default: null
    },
    reviewedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reviewNote: {
      type: String,
      default: null
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    statusHistory: {
      type: [claimStatusHistorySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

export const Claim = mongoose.model('Claim', claimSchema);
