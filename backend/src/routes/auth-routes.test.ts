import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";

const user = { id: "u1", email: "a@b.co", name: "A", role: "CUSTOMER", passwordHash: "", tokenVersion: 0 };
vi.mock("../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async () => ({ ...user })),
      update: vi.fn(async ({ data }) => {
        if (data.passwordHash) user.passwordHash = data.passwordHash;
        if (data.tokenVersion) user.tokenVersion += 1;
        return { ...user };
      }),
    },
  },
}));

let app: express.Express;
let auth: typeof import("../services/auth-service.js");

beforeAll(async () => {
  for (const k of ["DATABASE_URL", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET", "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"]) vi.stubEnv(k, "x");
  vi.stubEnv("JWT_ACCESS_SECRET", "a".repeat(32));
  vi.stubEnv("JWT_REFRESH_SECRET", "b".repeat(32));
  vi.stubEnv("CLIENT_ORIGIN", "http://localhost");
  auth = await import("../services/auth-service.js");
  const { authRouter } = await import("./auth-routes.js");
  app = express().use(express.json(), cookieParser()).use("/", authRouter);
  user.passwordHash = await auth.hashPassword("oldpassword");
});

describe("change password", () => {
  const access = () => `accessToken=${auth.signAccessToken({ userId: "u1", role: "CUSTOMER" })}`;
  const change = (currentPassword: string) =>
    request(app).post("/change-password").set("Cookie", access()).send({ currentPassword, newPassword: "newpassword" });

  it("rejects a wrong current password", async () => {
    expect((await change("nope")).status).toBe(400);
  });

  it("revokes older refresh tokens", async () => {
    const old = auth.signRefreshToken({ userId: "u1", tokenVersion: 0 });
    expect((await change("oldpassword")).status).toBe(200);
    expect((await request(app).post("/refresh").set("Cookie", `refreshToken=${old}`)).status).toBe(401);
  });
});
