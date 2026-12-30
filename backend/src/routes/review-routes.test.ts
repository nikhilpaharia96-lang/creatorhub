import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  entitlement: { findUnique: vi.fn() },
  review: { upsert: vi.fn(), aggregate: vi.fn(async () => ({ _avg: { rating: 4 }, _count: 1 })) },
  product: { update: vi.fn() },
}));
vi.mock("../lib/prisma", () => ({ prisma: db }));

let app: express.Express;
let cookie: string;

beforeAll(async () => {
  for (const k of ["DATABASE_URL", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET", "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"]) vi.stubEnv(k, "x");
  vi.stubEnv("JWT_ACCESS_SECRET", "a".repeat(32));
  vi.stubEnv("JWT_REFRESH_SECRET", "b".repeat(32));
  vi.stubEnv("CLIENT_ORIGIN", "http://localhost");
  const { signAccessToken } = await import("../services/auth-service.js");
  const { reviewRouter } = await import("./review-routes.js");
  cookie = `accessToken=${signAccessToken({ userId: "u1", role: "CUSTOMER" })}`;
  app = express().use(express.json(), cookieParser()).use("/", reviewRouter);
});

const put = () => request(app).post("/p1").set("Cookie", cookie).send({ rating: 4, comment: "Good" });

describe("reviews", () => {
  it("refuses someone who has not bought the product", async () => {
    db.entitlement.findUnique.mockResolvedValueOnce(null);
    await put();
    expect(db.review.upsert).not.toHaveBeenCalled();
  });

  it("saves a buyer's review and updates the rating", async () => {
    db.entitlement.findUnique.mockResolvedValueOnce({ id: "e1" });
    expect((await put()).status).toBe(200);
    expect(db.product.update).toHaveBeenCalledWith({ where: { id: "p1" }, data: { ratingAverage: 4, ratingCount: 1 } });
  });
});
