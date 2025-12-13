import crypto from "crypto";
import { prisma } from "./prisma";
import { createAndStoreSession, attachSessionCookie } from "./auth";
import { NextRequest, NextResponse } from "next/server";

export type OAuthProvider = "google" | "facebook" | "microsoft";

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  redirectUri: string;
  scopes: string[];
}

// OAuth configurations - cần set trong .env
export function getOAuthConfig(provider: OAuthProvider): OAuthConfig {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const redirectUri = `${baseUrl}/api/auth/oauth/${provider}/callback`;

  switch (provider) {
    case "google":
      return {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth",
        tokenUrl: "https://oauth2.googleapis.com/token",
        userInfoUrl: "https://www.googleapis.com/oauth2/v2/userinfo",
        redirectUri,
        scopes: ["openid", "email", "profile"],
      };
    case "facebook":
      return {
        clientId: process.env.FACEBOOK_CLIENT_ID || "",
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "",
        authorizationUrl: "https://www.facebook.com/v18.0/dialog/oauth",
        tokenUrl: "https://graph.facebook.com/v18.0/oauth/access_token",
        userInfoUrl: "https://graph.facebook.com/v18.0/me?fields=id,name,email,picture",
        redirectUri,
        scopes: ["email", "public_profile"],
      };
    case "microsoft":
      return {
        clientId: process.env.MICROSOFT_CLIENT_ID || "",
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET || "",
        authorizationUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
        tokenUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
        userInfoUrl: "https://graph.microsoft.com/v1.0/me",
        redirectUri,
        scopes: ["openid", "email", "profile"],
      };
  }
}

// Generate OAuth state để prevent CSRF attacks
export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Build OAuth authorization URL
export function buildOAuthUrl(provider: OAuthProvider, state: string, returnUrl?: string): string {
  const config = getOAuthConfig(provider);
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scopes.join(" "),
    state,
  });

  // Store return URL in state if provided (for redirect after login)
  if (returnUrl) {
    // Encode returnUrl into state (or use separate cookie)
    // For simplicity, we'll use state format: "randomState|returnUrl"
    const stateWithReturn = `${state}|${encodeURIComponent(returnUrl)}`;
    params.set("state", stateWithReturn);
  }

  return `${config.authorizationUrl}?${params.toString()}`;
}

// Exchange authorization code for access token
export async function exchangeCodeForToken(
  provider: OAuthProvider,
  code: string
): Promise<string> {
  const config = getOAuthConfig(provider);
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    redirect_uri: config.redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token exchange failed: ${error}`);
  }

  const data = await response.json();
  return data.access_token;
}

// Get user info from OAuth provider
export async function getUserInfo(
  provider: OAuthProvider,
  accessToken: string
): Promise<{
  id: string;
  email: string;
  name?: string;
  picture?: string;
}> {
  const config = getOAuthConfig(provider);
  const response = await fetch(config.userInfoUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user info");
  }

  const data = await response.json();

  // Normalize response từ các providers khác nhau
  switch (provider) {
    case "google":
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        picture: data.picture,
      };
    case "facebook":
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        picture: data.picture?.data?.url,
      };
    case "microsoft":
      return {
        id: data.id,
        email: data.mail || data.userPrincipalName,
        name: data.displayName,
        picture: undefined, // Microsoft Graph API cần request riêng cho picture
      };
  }
}

/**
 * Find or create user from OAuth account (iLovePDF-style flow)
 * 
 * Flow logic:
 * 1. IF OAuth account exists (same provider + providerAccountId) → Login
 * 2. ELSE IF user exists (same email) → Link OAuth account + Login
 * 3. ELSE → Auto sign up (create new user + OAuth account)
 * 
 * Key points:
 * - Email is the primary key (1 email = 1 user account)
 * - Provider is just a login method (user can have multiple providers)
 * - Auto sign up: No need to register first when using social login
 */
export async function findOrCreateOAuthUser(
  provider: OAuthProvider,
  userInfo: { id: string; email: string; name?: string; picture?: string }
) {
  // Step 1: Check if this OAuth account already exists
  // (User logged in with this provider before)
  const existingOAuthAccount = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerAccountId: {
        provider,
        providerAccountId: userInfo.id,
      },
    },
    include: { user: true },
  });

  if (existingOAuthAccount) {
    // OAuth account exists → Login directly
    return existingOAuthAccount.user;
  }

  // Step 2: Check if user exists with this email
  // (User might have registered with email/password or another OAuth provider)
  const existingUser = await prisma.user.findUnique({
    where: { email: userInfo.email },
  });

  if (existingUser) {
    // User exists → Link this OAuth account to existing user
    // This allows: Login with Google today, login with email/password tomorrow → same account
    await prisma.oAuthAccount.create({
      data: {
        userId: existingUser.id,
        provider,
        providerAccountId: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      },
    });
    return existingUser;
  }

  // Step 3: No user found → Auto sign up (create new user)
  // No need to show "register" page - just create account automatically
  const newUser = await prisma.user.create({
    data: {
      email: userInfo.email,
      passwordHash: null, // OAuth-only users don't have password
      oauthAccounts: {
        create: {
          provider,
          providerAccountId: userInfo.id,
          email: userInfo.email,
          name: userInfo.name,
          picture: userInfo.picture,
        },
      },
    },
  });

  return newUser;
}

// Complete OAuth login flow
export async function completeOAuthLogin(
  provider: OAuthProvider,
  code: string,
  req: NextRequest
): Promise<{ user: any; token: string; expiresAt: Date }> {
  // Exchange code for token
  const accessToken = await exchangeCodeForToken(provider, code);

  // Get user info
  const userInfo = await getUserInfo(provider, accessToken);

  // Find or create user
  const user = await findOrCreateOAuthUser(provider, userInfo);

  // Create session
  const { token, expiresAt } = await createAndStoreSession(user.id, req);

  return { user, token, expiresAt };
}

