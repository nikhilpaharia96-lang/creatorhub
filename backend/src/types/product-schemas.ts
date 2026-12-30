import { z } from "zod";

export const productListQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;

export const createProductSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  priceAmount: z.number().int().min(0),
  category: z.string().min(1),
  // Absolute URL (CDN/R2) or a site-relative path ("/seed/x.svg").
  thumbnailUrl: z.union([z.string().url(), z.string().regex(/^\/[^\s]*$/, "Enter a valid URL or a path starting with /")]),
  fileStorageKey: z.string().min(1),
  fileSizeBytes: z.number().int().min(1),
  isPublished: z.boolean().default(false),
  downloadLimit: z.number().int().min(1).default(5),
  downloadExpiryDays: z.number().int().min(1).default(365),
  unlimitedDownloads: z.boolean().default(false),
  tagline: z.string().trim().max(120).optional(),
  badge: z.enum(["BESTSELLER", "POPULAR", "NEW", "TRENDING"]).optional(),
  version: z.string().trim().min(1).max(32).default("1.0.0"),
  compareAtAmount: z.number().int().min(1).optional(),
  ratingAverage: z.number().min(0).max(5).default(0),
  ratingCount: z.number().int().min(0).default(0),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

// Partial update. The optional storefront fields also accept null so an admin
// can clear them (remove a badge, tagline or struck-through price).
export const updateProductSchema = createProductSchema.partial().extend({
  tagline: z.string().trim().max(120).nullable().optional(),
  badge: z.enum(["BESTSELLER", "POPULAR", "NEW", "TRENDING"]).nullable().optional(),
  compareAtAmount: z.number().int().min(1).nullable().optional(),
});
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
