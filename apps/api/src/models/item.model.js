import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['open', 'under_review', 'claimed'],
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

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['open', 'under_review', 'claimed'],
      default: 'open',
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    brand: {
      type: String,
      default: ''
    },
    color: {
      type: String,
      default: ''
    },
    reportedDate: {
      type: Date,
      required: true,
      index: true
    },
    reportedLocation: {
      type: String,
      required: true,
      trim: true
    },
    depositLocation: {
      type: String,
      default: null
    },
    imagePath: {
      type: String,
      default: null
    },
    thumbnailPath: {
      type: String,
      default: null
    },
    imageHash: {
      type: String,
      default: null
    },
    embeddingVector: {
      type: [Number],
      default: []
    },
    embeddingVersion: {
      type: String,
      default: null
    },
    matchingStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'skipped'],
      default: 'skipped'
    },
    reportedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    currentApprovedClaimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
      default: null
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true
    },
    archivedAt: {
      type: Date,
      default: null
    },
    archivedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    handedOverAt: {
      type: Date,
      default: null
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

itemSchema.index({
  name: 'text',
  description: 'text',
  reportedLocation: 'text'
});

export const Item = mongoose.model('Item', itemSchema);
