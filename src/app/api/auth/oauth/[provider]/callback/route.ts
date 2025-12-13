import { NextRequest, NextResponse } from "next/server";
import {
  completeOAuthLogin,
  type OAuthProvider,
} from "@/lib/oauth";
import { attachSessionCookie } from "@/lib/auth";
import { createErrorResponse } from "@/lib/middleware";
import { withLogging } from "@/lib/middleware";
import { getClientIp } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> | { provider: string } }
) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const resolvedParams = params instanceof Promise ? await params : params;
      const provider = resolvedParams.provider.toLowerCase() as OAuthProvider;

      // Validate provider
      if (!["google", "facebook", "microsoft"].includes(provider)) {
        return createErrorResponse(
          "OAUTH_001",
          "Invalid OAuth provider",
          400,
          requestId
        );
      }

      // Get authorization code và state từ query params
      const searchParams = req.nextUrl.searchParams;
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const error = searchParams.get("error");

      // Check for OAuth errors
      if (error) {
        logger.warn("OAuth error", { provider, error });
        return NextResponse.redirect(
          new URL(`/login?error=oauth_${error}`, req.url)
        );
      }

      if (!code || !state) {
        logger.warn("OAuth callback missing code or state", { provider });
        return NextResponse.redirect(
          new URL("/login?error=oauth_invalid", req.url)
        );
      }

      // Verify state (prevent CSRF)
      // Handle state with returnUrl: "state|returnUrl" or just "state"
      const stateParts = state.split("|");
      const actualState = stateParts[0];
      const returnUrlFromState = stateParts[1] ? decodeURIComponent(stateParts[1]) : null;
      
      const storedState = req.cookies.get(`oauth_state_${provider}`)?.value;
      const storedReturnUrl = req.cookies.get(`oauth_return_${provider}`)?.value || returnUrlFromState || "/";
      
      if (!storedState || storedState !== actualState) {
        logger.warn("OAuth state mismatch", { provider });
        return NextResponse.redirect(
          new URL("/login?error=oauth_state_mismatch", req.url)
        );
      }

      // Complete OAuth login
      const { user, token, expiresAt } = await completeOAuthLogin(
        provider,
        code,
        req
      );

      const ip = getClientIp(req);
      logger.info("OAuth login successful", {
        userId: user.id,
        email: user.email,
        provider,
      });
      logger.info("OAuth login successful", {
        userId: user.id,
        email: user.email,
        ip,
        provider,
      });

      // Get return URL (where user was before login)
      const returnUrl = storedReturnUrl || "/";
      
      // Clear state cookies
      const response = NextResponse.redirect(new URL(returnUrl, req.url));
      response.cookies.delete(`oauth_state_${provider}`);
      response.cookies.delete(`oauth_return_${provider}`);

      // Attach session cookie
      attachSessionCookie(response, token, expiresAt);

      return response;
    } catch (error: any) {
      const resolvedParams = params instanceof Promise ? await params : params;
      const providerName = resolvedParams?.provider || "unknown";
      logger.error("OAuth callback error", {
        error: error.message,
        stack: error.stack,
        provider: providerName,
      });
      return NextResponse.redirect(
        new URL(`/login?error=oauth_failed`, req.url)
      );
    }
  });
}

