"use server";

import fs from "fs/promises";
import path from "path";

const TEMP_DIR = path.join(process.cwd(), "temp");
const TEMP_LIFETIME = 1000 * 60 * 60; // 1 hour

export async function cleanupTempFiles() {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
    const files = await fs.readdir(TEMP_DIR);
    for (const file of files) {
      const filePath = path.join(TEMP_DIR, file);
      const stats = await fs.stat(filePath);
      if (Date.now() - stats.mtime.getTime() > TEMP_LIFETIME) {
        await fs.unlink(filePath);
      }
    }
  } catch (error) {
    console.error("Error cleaning up temp files:", error);
  }
}