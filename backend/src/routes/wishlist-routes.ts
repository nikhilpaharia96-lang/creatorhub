import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { param } from "../lib/params";
import { Errors } from "../lib/errors";
import { requireAuth } from "../middleware/auth-middleware";
import { wishlistStats } from "../services/wishlist-stats";

export const wishlistRouter = Router();

wishlistRouter.use(requireAuth);

// GET /api/wishlist — items (newest first) plus summary stats
wishlistRouter.get("/", async (req, res, next) => {
  try {
    const rows = await prisma.wishlistItem.findMany({
      where: { userId: req.user!.userId },
      include: {
        product: {
          select: {
            id: true,
            slug: true,
            title: true,
            description: true,
            priceAmount: true,
            currency: true,
            category: true,
            thumbnailUrl: true,
            fileSizeBytes: true,
            createdAt: true,
            tagline: true,
            badge: true,
            version: true,
            compareAtAmount: true,
            ratingAverage: true,
            ratingCount: true,
            unlimitedDownloads: true,
            downloadLimit: true,
            isPublished: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Products unpublished after being wishlisted are hidden rather than
    // surfacing an entry the user can't act on.
    const visible = rows.filter((row) => row.product.isPublished);
    const productIds = visible.map((row) => row.product.id);

    const salesRows =
      productIds.length > 0
        ? await prisma.orderItem.groupBy({
            by: ["productId"],
            where: { productId: { in: productIds }, order: { status: "PAID" } },
            _count: { _all: true },
          })
        : [];
    const salesByProduct = new Map(salesRows.map((row) => [row.productId, row._count._all]));

    const items = visible.map((row) => {
      const { isPublished: _isPublished, ...product } = row.product;
      return {
        ...product,
        addedAt: row.createdAt,
        salesCount: salesByProduct.get(product.id) ?? 0,
      };
    });

    res.status(200).json({ data: { items, stats: wishlistStats(items) } });
  } catch (err) {
    next(err);
  }
});

const addSchema = z.object({ productId: z.string().min(1) });

// POST /api/wishlist — add a product to wishlist (idempotent)
wishlistRouter.post("/", async (req, res, next) => {
  try {
    const { productId } = addSchema.parse(req.body);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isPublished) {
      next(Errors.NotFound("Product not found"));
      return;
    }

    await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: req.user!.userId, productId } },
      create: { userId: req.user!.userId, productId },
      update: {},
    });

    res.status(200).json({ data: { success: true } });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/wishlist/:productId
wishlistRouter.delete("/:productId", async (req, res, next) => {
  try {
    await prisma.wishlistItem.deleteMany({
      where: { userId: req.user!.userId, productId: param(req, "productId") },
    });
    res.status(200).json({ data: { success: true } });
  } catch (err) {
    next(err);
  }
});
