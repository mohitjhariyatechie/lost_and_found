import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2),
  rollNumber: z.string().min(2),
  branch: z.string().min(2),
  year: z.coerce.number().int().min(1).max(10),
  email: z.string().email(),
  phoneNumber: z.string().min(10),
  password: z
    .string()
    .min(8)
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a digit')
});

export const loginSchema = z.object({
  rollNumber: z.string().min(2),
  password: z.string().min(8)
});
