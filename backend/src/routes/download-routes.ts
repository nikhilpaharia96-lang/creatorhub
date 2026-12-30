import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { param } from "../lib/params";
import { Errors } from "../lib/errors";
import { requireAuth } from "../middleware/auth-middleware";
import { generateSignedDownloadUrl } from "../services/storage-service";
import {
  checkDownloadAllowed,
  downloadsRemaining,
  entitlementStatus,
} from "../services/download-gate";

export const downloadRouter = Router();

// Rate-limit download link generation per Section 11 (sensitive endpoint).
const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many download requests. Please try again later." } },
});

const libraryQuerySchema = z.object({
  q: z.string().trim().optional(),
  status: z.enum(["all", "available", "exhausted", "expired"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

// GET /api/downloads — current user's purchased library (search, status filter, pagination)
//
// Status depends on comparing two columns (downloadsUsed vs downloadLimit)
// plus the expiry date, which Prisma's `where` can't express, so a user's
// entitlements are loaded (bounded by what one person has bought) and
// filtered/paginated in memory using the same pure gate logic the
// download endpoint enforces.
downloadRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const query = libraryQuerySchema.parse(req.query);

    const entitlements = await prisma.entitlement.findMany({
      where: {
        userId: req.user!.userId,
        ...(query.q
          ? { product: { title: { contains: query.q, mode: "insensitive" as const } } }
          : {}),
      },
      include: {
        product: {
          select: {
            title: true,
            slug: true,
            thumbnailUrl: true,
            fileSizeBytes: true,
            tagline: true,
            version: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    const rows = entitlements.map((e) => ({
      productId: e.productId,
      product: e.product,
      purchasedAt: e.createdAt,
      downloadsUsed: e.downloadsUsed,
      downloadLimit: e.downloadLimit,
      downloadsRemaining: downloadsRemaining(e),
      expiresAt: e.expiresAt,
      status: entitlementStatus(e, now),
    }));

    const filtered = query.status === "all" ? rows : rows.filter((r) => r.status === query.status);
    const total = filtered.length;
    const start = (query.page - 1) * query.pageSize;

    res.status(200).json({
      data: filtered.slice(start, start + query.pageSize),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/downloads/stats — numbers for the library header cards
downloadRouter.get("/stats", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalOrders, ordersThisMonth, spent, entitlements, wishlistCount] = await Promise.all([
      prisma.order.count({ where: { userId, status: "PAID" } }),
      prisma.order.count({ where: { userId, status: "PAID", createdAt: { gte: monthStart } } }),
      prisma.order.aggregate({ where: { userId, status: "PAID" }, _sum: { totalAmount: true } }),
      prisma.entitlement.findMany({
        where: { userId },
        select: { expiresAt: true, downloadsUsed: true, downloadLimit: true },
      }),
      prisma.wishlistItem.count({ where: { userId } }),
    ]);

    res.status(200).json({
      data: {
        totalOrders,
        ordersThisMonth,
        totalSpent: spent._sum.totalAmount ?? 0,
        // Products the user can download right now (not expired, not exhausted).
        availableDownloads: entitlements.filter((e) => checkDownloadAllowed(e, now).allowed).length,
        wishlistCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/downloads/:productId — generates a short-lived signed URL.
// Verifies entitlement ownership, expiry, and remaining download count
// server-side before ever calling the storage service — never trust
// the client, never expose a signed URL without this check.
downloadRouter.post("/:productId", requireAuth, downloadLimiter, async (req, res, next) => {
  try {
    const entitlement = await prisma.entitlement.findUnique({
      where: {
        userId_productId: {
          userId: req.user!.userId,
          productId: param(req, "productId"),
        },
      },
      include: { product: true },
    });

    if (!entitlement) {
      next(Errors.Forbidden("You do not own this product"));
      return;
    }

    const gateResult = checkDownloadAllowed(entitlement);
    if (!gateResult.allowed) {
      next(
        gateResult.reason === "expired"
          ? Errors.Forbidden("Your download access for this product has expired")
          : Errors.Forbidden("You have reached the download limit for this product")
      );
      return;
    }

    // Count the download first (fail-safe), conditional on the counter
    // still holding the value we just validated. Two simultaneous
    // requests can both pass the gate above; only one wins this update,
    // so the limit can't be exceeded by racing clicks.
    const claimed = await prisma.entitlement.updateMany({
      where: { id: entitlement.id, downloadsUsed: entitlement.downloadsUsed },
      data: { downloadsUsed: { increment: 1 } },
    });
    if (claimed.count === 0) {
      next(Errors.Conflict("Your download is already being prepared. Please try again."));
      return;
    }

    const signedUrl = await generateSignedDownloadUrl(
      entitlement.product.fileStorageKey,
      `${entitlement.product.slug}.zip`
    );

    res.status(200).json({
      data: {
        downloadUrl: signedUrl,
        expiresInSeconds: 300,
        downloadsRemaining: downloadsRemaining({
          ...entitlement,
          downloadsUsed: entitlement.downloadsUsed + 1,
        }),
      },
    });
  } catch (err) {
    next(err);
  }
});
