import { z } from 'zod'

export const listingUpsertSchema = z.object({
  id: z.string().optional(),
  type: z.enum(['sale', 'rent']),
  title: z.string().min(1),
  price: z.number().int().nonnegative(),
  unit: z.string().min(1),
  area_m2: z.number().nonnegative(),
  community: z.string().default(''),
  address: z.string().default(''),
  phone: z.string().default(''),
  tags: z.array(z.string()).default([]),
  cover_url: z.string().default(''),
  gallery: z.array(z.string()).default([]),
  vr_url: z.string().default(''),
  wechat_qr_url: z.string().default(''),
  description: z.string().default(''),
  is_published: z.boolean().default(true)
})

export const messageCreateSchema = z.object({
  name: z.string().min(1).max(40),
  phone: z.string().max(30).default(''),
  content: z.string().min(1).max(500)
})

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
})

