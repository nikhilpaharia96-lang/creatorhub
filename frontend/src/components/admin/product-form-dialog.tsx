import { ProductImageUpload } from "@/components/admin/product-image-upload";
import { ProductFileUpload } from "@/components/admin/product-file-upload";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogCloseButton,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminProduct } from "@/types/api";
import type { CreateProductInput } from "@/types/product-forms";

const BADGES = ["BESTSELLER", "POPULAR", "NEW", "TRENDING"] as const;

const productFormSchema = z.object({
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, hyphens only"),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().min(1, "Description is required"),
  priceAmount: z.coerce.number().int().min(0, "Price cannot be negative"),
  // Kept as text so "empty" can mean "no struck-through price".
  compareAtAmount: z.string().regex(/^\d*$/, "Whole number of paise only").optional(),
  category: z.string().min(1, "Category is required"),
  tagline: z.string().max(120, "Keep it under 120 characters").optional(),
  badge: z.enum(["", ...BADGES]),
  version: z.string().min(1, "Version is required").max(32),
  thumbnailUrl: z
    .string()
    .refine((value) => value.startsWith("/") || /^https?:\/\//.test(value), "Enter a full URL or a path starting with /"),
  fileStorageKey: z.string().min(1, "File storage key is required"),
  fileSizeBytes: z.coerce.number().int().min(1, "File size is required"),
  downloadLimit: z.coerce.number().int().min(1).default(5),
  downloadExpiryDays: z.coerce.number().int().min(1).default(365),
  unlimitedDownloads: z.boolean().default(false),
  ratingAverage: z.coerce.number().min(0, "Min 0").max(5, "Max 5").default(0),
  ratingCount: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(false),
});

type ProductFormInput = z.input<typeof productFormSchema>;
type ProductFormOutput = z.output<typeof productFormSchema>;

const EMPTY_VALUES: ProductFormInput = {
  slug: "",
  title: "",
  description: "",
  priceAmount: 0,
  compareAtAmount: "",
  category: "",
  tagline: "",
  badge: "",
  version: "1.0.0",
  thumbnailUrl: "",
  fileStorageKey: "",
  fileSizeBytes: 0,
  downloadLimit: 5,
  downloadExpiryDays: 365,
  unlimitedDownloads: false,
  ratingAverage: 0,
  ratingCount: 0,
  isPublished: false,
};

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: CreateProductInput) => Promise<void>;
  isSubmitting: boolean;
  editingProduct?: AdminProduct | null;
}

export function ProductFormDialog({ open, onClose, onSubmit, isSubmitting, editingProduct }: ProductFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (editingProduct) {
      reset({
        slug: editingProduct.slug,
        title: editingProduct.title,
        description: editingProduct.description,
        priceAmount: editingProduct.priceAmount,
        compareAtAmount: editingProduct.compareAtAmount === null ? "" : String(editingProduct.compareAtAmount),
        category: editingProduct.category,
        tagline: editingProduct.tagline ?? "",
        badge: editingProduct.badge ?? "",
        version: editingProduct.version,
        thumbnailUrl: editingProduct.thumbnailUrl,
        fileStorageKey: editingProduct.fileStorageKey,
        fileSizeBytes: editingProduct.fileSizeBytes,
        downloadLimit: editingProduct.downloadLimit,
        downloadExpiryDays: editingProduct.downloadExpiryDays,
        unlimitedDownloads: editingProduct.unlimitedDownloads,
        ratingAverage: editingProduct.ratingAverage,
        ratingCount: editingProduct.ratingCount,
        isPublished: editingProduct.isPublished,
      });
    } else if (open) {
      reset(EMPTY_VALUES);
    }
  }, [editingProduct, open, reset]);

  if (!open) return null;

  const submit = handleSubmit(async (values) => {
    // On edit, an emptied optional field must be sent as null to clear it
    // (omitting it would leave the old value in place). On create, omit.
    const cleared = editingProduct ? null : undefined;
    const compareAt = values.compareAtAmount?.trim();
    const tagline = values.tagline?.trim();

    await onSubmit({
      ...values,
      tagline: tagline ? tagline : cleared,
      badge: values.badge === "" ? cleared : values.badge,
      compareAtAmount: compareAt ? Number(compareAt) : cleared,
    });
  });

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>{editingProduct ? "Edit product" : "New product"}</DialogTitle>
        <DialogCloseButton />
      </DialogHeader>

      <form onSubmit={submit} className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto pr-1">
        <Input label="Title" errorText={errors.title?.message} {...register("title")} />
        <Input
          label="Slug"
          helperText={!errors.slug ? "Used in the product URL" : undefined}
          errorText={errors.slug?.message}
          {...register("slug")}
        />
        <Input label="Category" errorText={errors.category?.message} {...register("category")} />
        <Input
          label="Tagline (optional)"
          helperText={!errors.tagline ? "Short line under the title, e.g. Next.js • Tailwind" : undefined}
          errorText={errors.tagline?.message}
          {...register("tagline")}
        />
        <Input label="Description" errorText={errors.description?.message} {...register("description")} />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price (paise)"
            type="number"
            helperText={!errors.priceAmount ? "149900 = ₹1,499" : undefined}
            errorText={errors.priceAmount?.message}
            {...register("priceAmount")}
          />
          <Input
            label="Original price (optional)"
            inputMode="numeric"
            helperText={!errors.compareAtAmount ? "Shown struck through" : undefined}
            errorText={errors.compareAtAmount?.message}
            {...register("compareAtAmount")}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 type-label text-text-primary">
            Badge
            <select
              className="focus-ring h-11 rounded-interactive border border-border-default bg-surface-base px-4 type-body"
              {...register("badge")}
            >
              <option value="">None</option>
              {BADGES.map((badge) => (
                <option key={badge} value={badge}>
                  {badge}
                </option>
              ))}
            </select>
          </label>
          <Input label="Version" errorText={errors.version?.message} {...register("version")} />
        </div>

        <ProductImageUpload
          key={`image-${editingProduct?.id ?? "new"}`}
          onUploaded={(url) => setValue("thumbnailUrl", url, { shouldValidate: true })}
        />
        <Input label="Thumbnail URL" errorText={errors.thumbnailUrl?.message} {...register("thumbnailUrl")} />
        <ProductFileUpload
          key={editingProduct?.id ?? "new"}
          onUploaded={(key, size) => {
            setValue("fileStorageKey", key, { shouldValidate: true });
            setValue("fileSizeBytes", size, { shouldValidate: true });
          }}
        />
        <Input
          label="File storage key"
          helperText={!errors.fileStorageKey ? "R2/S3 object key — never shown to customers" : undefined}
          errorText={errors.fileStorageKey?.message}
          {...register("fileStorageKey")}
        />
        <Input label="File size (bytes)" type="number" errorText={errors.fileSizeBytes?.message} {...register("fileSizeBytes")} />

        <div className="grid grid-cols-2 gap-4">
          <Input label="Download limit" type="number" {...register("downloadLimit")} />
          <Input label="Access expiry (days)" type="number" {...register("downloadExpiryDays")} />
        </div>
        <label className="flex items-center gap-2 type-body-small text-text-primary">
          <input type="checkbox" className="focus-ring" {...register("unlimitedDownloads")} />
          Unlimited downloads (ignores the download limit; expiry still applies)
        </label>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Rating (0–5)"
            type="number"
            step="0.1"
            helperText={!errors.ratingAverage ? "Managed here until customer reviews launch" : undefined}
            errorText={errors.ratingAverage?.message}
            {...register("ratingAverage")}
          />
          <Input label="Rating count" type="number" errorText={errors.ratingCount?.message} {...register("ratingCount")} />
        </div>

        <label className="flex items-center gap-2 type-body-small text-text-primary">
          <input type="checkbox" className="focus-ring" {...register("isPublished")} />
          Published (visible to customers)
        </label>

        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingProduct ? "Save changes" : "Create product"}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
