import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { param } from "../lib/params";
import { Errors } from "../lib/errors";
import { requireAuth } from "../middleware/auth-middleware";

export const reviewRouter = Router();

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).default(""),
});

reviewRouter.get("/:productId", async (req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: param(req, "productId") },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, rating: true, comment: true, createdAt: true, user: { select: { name: true } } },
    });
    res.json({ data: reviews });
  } catch (err) {
    next(err);
  }
});

reviewRouter.post("/:productId", requireAuth, async (req, res, next) => {
  try {
    const data = reviewSchema.parse(req.body);
    const userId = req.user!.userId;
    const productId = param(req, "productId");
    const owned = await prisma.entitlement.findUnique({ where: { userId_productId: { userId, productId } } });
    if (!owned) {
      next(Errors.Forbidden("Only buyers of this product can review it"));
      return;
    }
    await prisma.review.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId, ...data },
      update: data,
    });
    const stats = await prisma.review.aggregate({ where: { productId }, _avg: { rating: true }, _count: true });
    await prisma.product.update({
      where: { id: productId },
      data: { ratingAverage: stats._avg.rating ?? 0, ratingCount: stats._count },
    });
    res.json({ data: { success: true } });
  } catch (err) {
    next(err);
  }
});
