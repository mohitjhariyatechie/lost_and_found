import { z } from 'zod';

const baseItemSchema = z.object({
  type: z.enum(['lost', 'found']),
  name: z.string().min(2),
  category: z.string().min(2),
  description: z.string().min(5),
  brand: z.string().optional().default(''),
  color: z.string().optional().default(''),
  reportedDate: z.coerce.date(),
  reportedLocation: z.string().min(2),
  depositLocation: z.string().optional()
});

export const createItemSchema = baseItemSchema.superRefine((value, context) => {
  if (value.type === 'found' && !value.depositLocation) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['depositLocation'],
      message: 'depositLocation is required for found items'
    });
  }
});

export const updateItemSchema = baseItemSchema.partial();

export const listItemsQuerySchema = z.object({
  q: z.string().optional(),
  type: z.enum(['lost', 'found']).optional(),
  category: z.string().optional(),
  status: z.enum(['open', 'under_review', 'claimed']).optional(),
  reportedLocation: z.string().optional(),
  reportedFrom: z.coerce.date().optional(),
  reportedTo: z.coerce.date().optional(),
  mine: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((value) => value === 'true'),
  page: z.string().optional(),
  pageSize: z.string().optional()
});
