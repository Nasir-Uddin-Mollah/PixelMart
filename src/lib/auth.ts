import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { getDb, getMongoClient } from "./db";

const db = await getDb();
const client = await getMongoClient();

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

const extraTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  appName: "PixelMart",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: Array.from(
    new Set([
      "http://localhost:3000",
      "http://localhost:5000",
      ...extraTrustedOrigins,
    ])
  ),
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: {
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {}),
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "buyer",
        required: false,
        input: false,
      },
      accountStatus: {
        type: "string",
        defaultValue: "active",
        required: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
      storeName: {
        type: "string",
        required: false,
      },
      storeDescription: {
        type: "string",
        required: false,
      },
      cart: {
        type: "string[]",
        defaultValue: [],
        required: false,
        input: false,
      },
      wishlist: {
        type: "string[]",
        defaultValue: [],
        required: false,
        input: false,
      },
      verificationStatus: {
        type: "string",
        defaultValue: "none",
        required: false,
        input: false,
      },
    },
  },
  plugins: [jwt(), nextCookies()],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password || "");

        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must contain at least one uppercase letter, one lowercase letter, and at least 6 characters",
          });
        }
      }
    }),
  },
});
