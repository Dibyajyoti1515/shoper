import { z } from 'zod';

export const userCreateSchema = z.object({ name: z.string(), email: z.string().email(), password: z.string(), role: z.string().default('user') });
export const loginSchema = z.object({ email: z.string(), password: z.string() });
