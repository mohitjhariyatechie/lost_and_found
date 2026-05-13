import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    sourceItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    candidateItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    score: {
      type: Number,
      required: true,
      index: true
    },
    modelName: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['suggested', 'dismissed', 'converted_to_claim', 'resolved'],
      default: 'suggested',
      index: true
    },
    generatedAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

matchSchema.index({ sourceItemId: 1, candidateItemId: 1 }, { unique: true });

export const Match = mongoose.model('Match', matchSchema);
