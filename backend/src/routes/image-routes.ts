import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { param } from "../lib/params";
import { Errors } from "../lib/errors";
import { requireAuth, requireAdmin } from "../middleware/auth-middleware";

export const imageRouter = Router();

const uploadSchema = z.object({ data: z.string().min(1).max(900_000) });

imageRouter.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const bytes = Buffer.from(uploadSchema.parse(req.body).data, "base64");
    // Trust the file's own header, not what the client says it is.
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      next(Errors.Validation("Only JPEG images are accepted"));
      return;
    }
    const image = await prisma.image.create({ data: { data: bytes }, select: { id: true } });
    res.status(201).json({ data: { url: `/api/images/${image.id}` } });
  } catch (err) {
    next(err);
  }
});

imageRouter.get("/:id", async (req, res, next) => {
  try {
    const image = await prisma.image.findUnique({ where: { id: param(req, "id") } });
    if (!image) {
      next(Errors.NotFound("Image not found"));
      return;
    }
    res.set("Cache-Control", "public, max-age=31536000, immutable").type("image/jpeg").send(Buffer.from(image.data));
  } catch (err) {
    next(err);
  }
});
