import { NextRequest, NextResponse } from "next/server";
import { buildOAuthUrl, generateOAuthState, getOAuthConfig, type OAuthProvider } from "@/lib/oauth";
import { createErrorResponse } from "@/lib/middleware";
import { generateRequestId } from "@/lib/logger";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> | { provider: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const provider = resolvedParams.provider.toLowerCase() as OAuthProvider;

    // Validate provider
    if (!["google", "facebook", "microsoft"].includes(provider)) {
      const requestId = generateRequestId();
      return createErrorResponse(
        "OAUTH_001",
        "Invalid OAuth provider",
        400,
        requestId
      );
    }

    // Check if OAuth credentials are configured
    const config = getOAuthConfig(provider);
    if (!config.clientId || !config.clientSecret) {
      const envVarName = provider === "google" 
        ? "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET"
        : provider === "facebook"
        ? "FACEBOOK_CLIENT_ID and FACEBOOK_CLIENT_SECRET"
        : "MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET";
      
      const requestId = generateRequestId();
      return createErrorResponse(
        "OAUTH_002",
        `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth is not configured. Please set ${envVarName} in your .env file.`,
        500,
        requestId
      );
    }

    // Get return URL (where to redirect after login)
    const returnUrl = req.nextUrl.searchParams.get("returnUrl") || "/";

    // Generate state để prevent CSRF
    const state = generateOAuthState();

    // Store state and returnUrl in cookie
    const response = NextResponse.redirect(buildOAuthUrl(provider, state, returnUrl));
    response.cookies.set(`oauth_state_${provider}`, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development",
      sameSite: "lax",
      maxAge: 600, // 10 minutes
    });
    // Store return URL separately
    response.cookies.set(`oauth_return_${provider}`, returnUrl, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development",
      sameSite: "lax",
      maxAge: 600, // 10 minutes
    });

    return response;
  } catch (error: any) {
    console.error("OAuth initiation error:", error);
    const requestId = generateRequestId();
    return createErrorResponse(
      "OAUTH_500",
      `Internal server error: ${error.message || "Unknown error"}`,
      500,
      requestId
    );
  }
}

