import { z } from 'zod';

export const createClaimSchema = z.object({
  identifyingDescription: z.string().min(5),
  lossContext: z.string().min(5),
  identifyingMarks: z.string().optional().default(''),
  proofImageUrl: z.string().nullable().optional().default(null)
});

export const reviewClaimSchema = z.object({
  note: z.string().optional(),
  reason: z.string().optional()
});
