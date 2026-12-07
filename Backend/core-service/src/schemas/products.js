import { z } from 'zod';

export const productCreateSchema = z.object({ name: z.string(), price: z.number(), stock: z.number().int(), description: z.string().max(500), discount: z.number(), mfg: z.coerce.date(), exp: z.coerce.date() });
