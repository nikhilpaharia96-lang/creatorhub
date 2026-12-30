/**
 * Mirrors backend src/types/product-schemas.ts createProductSchema /
 * updateProductSchema exactly.
 */
export interface CreateProductInput {
  slug: string;
  title: string;
  description: string;
  priceAmount: number;
  category: string;
  thumbnailUrl: string;
  fileStorageKey: string;
  fileSizeBytes: number;
  isPublished: boolean;
  downloadLimit: number;
  downloadExpiryDays: number;
  unlimitedDownloads: boolean;
  /** null clears the value on update; omit on create. */
  tagline?: string | null;
  badge?: "BESTSELLER" | "POPULAR" | "NEW" | "TRENDING" | null;
  version: string;
  compareAtAmount?: number | null;
  ratingAverage: number;
  ratingCount: number;
}

export type UpdateProductInput = Partial<CreateProductInput>;
