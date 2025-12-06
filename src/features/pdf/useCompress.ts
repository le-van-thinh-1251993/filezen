"use client";

export function useCompress() {
  // This hook can be expanded to manage compress-specific state
  const endpoint = "/api/pdf/compress";

  return { endpoint };
}