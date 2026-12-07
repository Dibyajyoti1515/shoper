import { z } from 'zod';

export const orderCreateSchema = z.object({ user_id: z.string(), product_ids: z.array(z.string()), total_amount: z.number(), delivery_user_id: z.string().nullable().optional() });
