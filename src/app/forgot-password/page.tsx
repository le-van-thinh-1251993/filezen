"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text.substring(0, 200));
        setError(t['auth.forgotPasswordError'] || 'An error occurred. Please try again.');
        return;
      }

      const result = await response.json();

      if (response.ok && result.success) {
        setIsSuccess(true);
      } else {
        // Show specific error messages
        const errorMessage = result.error?.message || result.error || (t['auth.forgotPasswordError'] || 'Failed to send reset email');
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      setError(t['auth.forgotPasswordError'] || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/login" className="inline-flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t['auth.backToLogin'] || 'Back to Login'}
            </Link>
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t['auth.forgotPasswordTitle'] || 'Forgot Password?'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {t['auth.forgotPasswordDescription'] || "No worries! Enter your email and we'll send you reset instructions."}
            </p>
          </div>

          {isSuccess ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {t['auth.checkEmail'] || 'Check Your Email'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {t['auth.resetEmailSent'] || "We've sent a password reset link to your email address. Please check your inbox and follow the instructions."}
              </p>
              <Link href="/login">
                <Button className="w-full">
                  {t['auth.backToLogin'] || 'Back to Login'}
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t['auth.email'] || 'Email Address'}
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t['auth.emailPlaceholder'] || 'Enter your email'}
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading 
                  ? (t['auth.sending'] || 'Sending...') 
                  : (t['auth.sendResetLink'] || 'Send Reset Link')
                }
              </Button>

              <div className="text-center">
                <Link href="/login" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  {t['auth.rememberPassword'] || 'Remember your password? Sign in'}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
