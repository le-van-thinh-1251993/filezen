import { NextRequest, NextResponse } from "next/server";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { existsSync, statSync } from "node:fs";
import { access, chmod, copyFile, mkdir, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";

type Platform = "tiktok" | "douyin" | "youtube" | "facebook" | "drive" | "web";
type Mode = "single" | "channel" | "media_auto" | "album";
type Quality = "best" | "highest" | "medium" | "lowest" | `${number}p`;
type Action = "submit" | "preview" | "open_folder";
type JobStatus = "submitted" | "running" | "completed" | "failed";

const ALLOWED_MODES = new Set<Mode>(["single", "channel", "media_auto", "album"]);
const ALLOWED_PLATFORMS = new Set<Platform>(["tiktok", "douyin", "youtube", "facebook", "drive", "web"]);
const ALLOWED_ACTIONS = new Set<Action>(["submit", "preview", "open_folder"]);

type ExternalJob = {
  id: string;
  platform: Platform;
  task: string;
  label: string;
  status: JobStatus;
  created_at: string;
  updated_at: string;
  progress: number;
  message: string;
  error: string | null;
  result: {
    message?: string;
    download_dir?: string;
    new_files?: string[];
  } | null;
};

export const runtime = "nodejs";
export const maxDuration = 60;

type YtDlpRunner = {
  command: string;
  prefix: string[];
};

const externalJobs = new Map<string, ExternalJob>();
const RUNTIME_TMP_DIR = String(
  process.env.TMPDIR
  || process.env.TEMP
  || process.env.TMP
  || "/tmp",
).trim() || "/tmp";
const IS_SERVERLESS_RUNTIME = Boolean(
  process.env.VERCEL
  || process.env.AWS_LAMBDA_FUNCTION_NAME
  || process.env.LAMBDA_TASK_ROOT,
);
const RUN_EXTERNAL_JOBS_SYNC = String(
  process.env.VIDEO_EXTERNAL_JOB_MODE
  || (IS_SERVERLESS_RUNTIME ? "sync" : "async"),
).toLowerCase() === "sync";
const DEFAULT_DOWNLOAD_BASE = IS_SERVERLESS_RUNTIME
  ? path.join(RUNTIME_TMP_DIR, "Volume")
  : path.join(process.cwd(), "Volume");
const DOWNLOAD_BASE = process.env.VIDEO_DOWNLOAD_ROOT || DEFAULT_DOWNLOAD_BASE;
const DOWNLOAD_FOLDER = process.env.VIDEO_DOWNLOAD_FOLDER || "Download";
const DOWNLOAD_ROOT = process.env.VIDEO_DOWNLOAD_DIR || path.join(DOWNLOAD_BASE, DOWNLOAD_FOLDER);
const RESOLVED_DOWNLOAD_BASE = path.resolve(DOWNLOAD_BASE);
const RESOLVED_DOWNLOAD_ROOT = path.resolve(DOWNLOAD_ROOT);
const SAFE_OUTPUT_TEMPLATE = "%(title).120s [%(id)s].%(ext)s";

function resolveFfmpegPath(): string {
  const normalizeFfmpegExecutable = (value: string) => {
    const candidate = String(value || "").trim();
    if (!candidate) {
      return "";
    }

    const resolved = path.resolve(candidate);
    try {
      const stats = statSync(resolved);
      if (stats.isFile()) {
        return resolved;
      }

      if (stats.isDirectory()) {
        const fileName = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
        const nestedExecutable = path.join(resolved, fileName);
        if (existsSync(nestedExecutable)) {
          return nestedExecutable;
        }
      }
    } catch {
    }

    return "";
  };

  const fromEnv = String(process.env.VIDEO_FFMPEG_PATH || "").trim();
  if (fromEnv) {
    const normalized = normalizeFfmpegExecutable(fromEnv);
    if (normalized) {
      return normalized;
    }
  }

  const bundledExecutable = path.join(
    process.cwd(),
    "node_modules",
    "ffmpeg-static",
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg",
  );
  const normalizedBundled = normalizeFfmpegExecutable(bundledExecutable);
  if (normalizedBundled) {
    return normalizedBundled;
  }

  return "";
}

const RESOLVED_FFMPEG_PATH = (() => {
  return resolveFfmpegPath();
})();
const HAS_FFMPEG = Boolean(RESOLVED_FFMPEG_PATH);
const INTERNAL_SUBMIT_MODE = process.env.VIDEO_INTERNAL_SUBMIT_MODE || "external";
const CHANNEL_DOWNLOAD_LIMIT = (() => {
  const raw = Number(process.env.VIDEO_CHANNEL_MAX_ITEMS || 12);
  if (!Number.isFinite(raw)) {
    return 12;
  }
  return Math.min(Math.max(Math.floor(raw), 1), 50);
})();
const YT_DLP_MISSING = "yt-dlp chưa sẵn sàng trên server. Đang thử tự khởi tạo runtime binary, vui lòng thử lại sau vài giây.";

const YT_DLP_RUNTIME_DIR = String(
  process.env.VIDEO_YT_DLP_CACHE_DIR
  || RUNTIME_TMP_DIR
  || (process.platform === "win32" ? process.cwd() : "/tmp"),
).trim();

const YT_DLP_RUNTIME_BINARY = path.join(
  YT_DLP_RUNTIME_DIR,
  process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp",
);
const YT_DLP_RUNTIME_COOKIES_FILE = path.join(YT_DLP_RUNTIME_DIR, "yt-dlp.cookies.txt");

const YT_DLP_COOKIES_FILE = String(
  process.env.VIDEO_YTDLP_COOKIES_FILE
  || process.env.YTDLP_COOKIES_FILE
  || "",
).trim();

const YT_DLP_COOKIES_B64 = String(
  process.env.VIDEO_YTDLP_COOKIES_B64
  || process.env.YTDLP_COOKIES_B64
  || "",
).trim();

const YT_DLP_COOKIES_RAW = String(
  process.env.VIDEO_YTDLP_COOKIES
  || process.env.YTDLP_COOKIES
  || "",
).trim();

const YT_DLP_COOKIES_FROM_BROWSER = String(
  process.env.VIDEO_YTDLP_COOKIES_FROM_BROWSER
  || process.env.YTDLP_COOKIES_FROM_BROWSER
  || "",
).trim();

const YT_DLP_YOUTUBE_EXTRACTOR_ARGS = String(
  process.env.VIDEO_YTDLP_YOUTUBE_EXTRACTOR_ARGS
  || process.env.YTDLP_YOUTUBE_EXTRACTOR_ARGS
  || "",
).trim();

const YT_DLP_RUNTIME_URLS: string[] = (() => {
  const configured = String(process.env.VIDEO_YT_DLP_DOWNLOAD_URL || "").trim();
  if (configured) {
    return configured.split(/[\s,]+/).map((item) => item.trim()).filter(Boolean);
  }

  if (process.platform === "win32") {
    return [
      "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe",
    ];
  }

  if (process.platform === "darwin") {
    return [
      "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos",
      "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp",
    ];
  }

  if (process.platform === "linux") {
    if (process.arch === "arm64") {
      return [
        "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux_aarch64",
        "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux",
        "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp",
      ];
    }

    return [
      "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux",
      "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp",
    ];
  }

  return ["https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp"];
})();

let cachedYtDlpRunner: YtDlpRunner | null = null;
let lastYtDlpProbeAt = 0;
let ytDlpBootstrapPromise: Promise<string | null> | null = null;
let lastYtDlpProbeDiagnostic = "";
let resolvedYoutubeCookiesPath: string | null = null;
let youtubeCookieSource: "none" | "file" | "b64" | "raw" | "browser" | "invalid" = "none";

const YT_DLP_RETRY_MS = 5000;

function buildYtDlpCandidates(): YtDlpRunner[] {
  const candidates: YtDlpRunner[] = [];
  const cjsRequire = createRequire(import.meta.url);

  const configuredBinary = String(process.env.VIDEO_YT_DLP_PATH || "").trim();
  if (configuredBinary) {
    candidates.push({ command: configuredBinary, prefix: [] });
  }

  const bundledBinaryPaths: string[] = [];
  try {
    const ytdlpExecPkg = cjsRequire.resolve("yt-dlp-exec/package.json");
    bundledBinaryPaths.push(
      path.join(
        path.dirname(ytdlpExecPkg),
        "bin",
        process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp",
      ),
    );
  } catch {
  }

  const cwdBinaryPath = path.join(
    process.cwd(),
    "node_modules",
    "yt-dlp-exec",
    "bin",
    process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp",
  );
  bundledBinaryPaths.push(cwdBinaryPath);

  for (const bundledPath of bundledBinaryPaths) {
    candidates.push({ command: bundledPath, prefix: [] });
  }

  candidates.push(
    { command: "yt-dlp", prefix: [] },
    { command: "yt-dlp.exe", prefix: [] },
    { command: "py", prefix: ["-m", "yt_dlp"] },
    { command: "py.exe", prefix: ["-m", "yt_dlp"] },
    { command: "python", prefix: ["-m", "yt_dlp"] },
    { command: "python3", prefix: ["-m", "yt_dlp"] },
  );

  if (process.platform === "win32") {
    const systemRoot = process.env.SystemRoot || "C:\\Windows";
    candidates.push({ command: path.join(systemRoot, "py.exe"), prefix: ["-m", "yt_dlp"] });

    const appData = process.env.APPDATA;
    if (appData) {
      candidates.push({ command: path.join(appData, "Python", "Scripts", "yt-dlp.exe"), prefix: [] });
    }

    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) {
      for (const version of ["Python313", "Python312", "Python311", "Python310"]) {
        candidates.push({
          command: path.join(localAppData, "Programs", "Python", version, "Scripts", "yt-dlp.exe"),
          prefix: [],
        });
      }
    }
  }

  const unique = new Set<string>();
  return candidates.filter((candidate) => {
    if (/[\\/]/.test(candidate.command) && !existsSync(candidate.command)) {
      return false;
    }

    const key = `${candidate.command}|${candidate.prefix.join(" ")}`;
    if (unique.has(key)) return false;
    unique.add(key);
    return true;
  });
}

const ytDlpCandidates: YtDlpRunner[] = buildYtDlpCandidates();

function getNowIso() {
  return new Date().toISOString();
}

function normalizeMaxItems(value: unknown, fallback: number, max = 200): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return fallback;
  }
  return Math.min(Math.max(Math.floor(numeric), 1), max);
}

function isValidQuality(value: unknown): value is Quality {
  if (typeof value !== "string") return false;
  return ["best", "highest", "medium", "lowest"].includes(value) || /^\d{3,4}p$/.test(value);
}

function isInternalPlatform(platform: Platform) {
  return platform === "tiktok" || platform === "douyin";
}

function extractInternalDetailId(value: string, platform: Platform): string {
  const input = String(value || "").trim();
  if (!input) return "";
  if (/^\d{19}$/.test(input)) return input;

  const tiktokPattern = /(?:\/video\/|\/photo\/)(\d{19})|\b(\d{19})\b/;
  const douyinPattern = /(?:\/(?:video|note|slides)\/|modal_id=)(\d{19})|\b(\d{19})\b/;
  const match = (platform === "tiktok" ? tiktokPattern : douyinPattern).exec(input);
  return match?.[1] ?? match?.[2] ?? "";
}

function detectInternalMediaKind(value: string, platform: Platform): "video" | "album" {
  const input = String(value || "").trim().toLowerCase();
  if (!input) return "video";

  if (platform === "tiktok") {
    if (input.includes("/photo/")) return "album";
    return "video";
  }

  if (/\/(?:note|slides)\//i.test(input)) {
    return "album";
  }
  return "video";
}

function deriveChannelIdentifier(raw: string): string {
  const value = String(raw || "").trim();
  if (!value) {
    return "";
  }

  const tiktokMatch = /tiktok\.com\/@([^/?#]+)/i.exec(value);
  if (tiktokMatch?.[1]) {
    return `@${tiktokMatch[1]}`;
  }

  const douyinMatch = /douyin\.com\/user\/([^/?#]+)/i.exec(value);
  if (douyinMatch?.[1]) {
    return douyinMatch[1];
  }

  const youtubeMatch = /youtube\.com\/(?:@([^/?#]+)|channel\/([^/?#]+))/i.exec(value);
  if (youtubeMatch?.[1]) {
    return `@${youtubeMatch[1]}`;
  }
  if (youtubeMatch?.[2]) {
    return youtubeMatch[2];
  }

  return value;
}

function normalizeYoutubeSingleUrl(raw: string): string {
  const value = String(raw || "").trim();
  if (!value) return value;

  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
      if (!id) return value;
      return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
    }

    if (!/youtube\.com$/.test(host) && !/\.youtube\.com$/.test(host)) {
      return value;
    }

    const shorts = /^\/shorts\/([^/?#]+)/i.exec(parsed.pathname);
    if (shorts?.[1]) {
      return `https://www.youtube.com/watch?v=${encodeURIComponent(shorts[1])}`;
    }

    if (parsed.pathname === "/watch") {
      const videoId = parsed.searchParams.get("v") || "";
      if (!videoId) return value;
      return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    }

    return value;
  } catch {
    return value;
  }
}

function normalizeCookieText(rawContent: string) {
  const decoded = String(rawContent || "")
    .replace(/\r\n/g, "\n")
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .trim();

  if (!decoded) {
    return "";
  }

  if (/^#\s*netscape\s+http\s+cookie\s+file/i.test(decoded)) {
    return decoded;
  }

  return `# Netscape HTTP Cookie File\n${decoded}`;
}

function looksLikeYoutubeCookieText(value: string) {
  const text = String(value || "");
  return /netscape\s+http\s+cookie\s+file/i.test(text)
    || /\.youtube\.com\t/i.test(text)
    || /\t(?:SID|HSID|SSID|SAPISID|LOGIN_INFO)\t/i.test(text);
}

function decodeCookieFromMaybeBase64(value: string) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  if (looksLikeYoutubeCookieText(raw)) {
    youtubeCookieSource = "raw";
    return raw;
  }

  const compact = raw.replace(/\s+/g, "");
  const candidates = [
    compact,
    compact.replace(/-/g, "+").replace(/_/g, "/"),
  ];

  for (const encoded of candidates) {
    if (!encoded) {
      continue;
    }

    try {
      const decoded = Buffer.from(encoded, "base64").toString("utf8").replace(/^\uFEFF/, "");
      if (looksLikeYoutubeCookieText(decoded)) {
        youtubeCookieSource = "b64";
        return decoded;
      }
    } catch {
    }
  }

  youtubeCookieSource = "invalid";
  return "";
}

async function resolveYoutubeCookiesPath() {
  if (resolvedYoutubeCookiesPath && existsSync(resolvedYoutubeCookiesPath)) {
    return resolvedYoutubeCookiesPath;
  }

  youtubeCookieSource = "none";

  if (YT_DLP_COOKIES_FILE) {
    const fromFile = path.resolve(YT_DLP_COOKIES_FILE);
    if (existsSync(fromFile)) {
      youtubeCookieSource = "file";
      resolvedYoutubeCookiesPath = fromFile;
      return fromFile;
    }
  }

  let cookieContent = "";

  if (YT_DLP_COOKIES_B64) {
    cookieContent = decodeCookieFromMaybeBase64(YT_DLP_COOKIES_B64);
  }

  if (!cookieContent && YT_DLP_COOKIES_RAW) {
    youtubeCookieSource = "raw";
    cookieContent = YT_DLP_COOKIES_RAW;
  }

  const normalizedCookie = normalizeCookieText(cookieContent);
  if (!normalizedCookie) {
    return "";
  }

  await mkdir(path.dirname(YT_DLP_RUNTIME_COOKIES_FILE), { recursive: true });
  await writeFile(YT_DLP_RUNTIME_COOKIES_FILE, normalizedCookie, { encoding: "utf8" });

  if (process.platform !== "win32") {
    await chmod(YT_DLP_RUNTIME_COOKIES_FILE, 0o600);
  }

  resolvedYoutubeCookiesPath = YT_DLP_RUNTIME_COOKIES_FILE;
  return resolvedYoutubeCookiesPath;
}

function normalizeYtDlpCommandError(rawError: string) {
  const message = String(rawError || "").trim();
  if (!message) {
    return "Download failed";
  }

  if (/sign in to confirm you're not a bot|use --cookies-from-browser or --cookies/i.test(message)) {
    const envState = YT_DLP_COOKIES_B64
      ? (youtubeCookieSource === "invalid" ? "VIDEO_YTDLP_COOKIES_B64 invalid" : `VIDEO_YTDLP_COOKIES_B64 (${youtubeCookieSource})`)
      : (YT_DLP_COOKIES_FILE ? "VIDEO_YTDLP_COOKIES_FILE" : "missing");

    return `YouTube đang yêu cầu xác thực. Cookie server hiện: ${envState}. Kiểm tra env đúng environment (Preview/Production), redeploy sau khi lưu env, và refresh cookies mới nếu đã hết hạn.`;
  }

  return message;
}

function mapYtDlpMissingError(rawError: unknown) {
  const message = String(rawError || "");
  if (!message.startsWith("YT_DLP_MISSING")) {
    return String(rawError || "");
  }

  const detail = message.slice("YT_DLP_MISSING".length).replace(/^:\s*/, "").trim();
  if (!detail) {
    return YT_DLP_MISSING;
  }

  return `${YT_DLP_MISSING} (${detail})`;
}

async function appendYoutubeRuntimeArgs(args: string[], platform: Platform) {
  if (platform !== "youtube") {
    return;
  }

  args.push("--js-runtimes", "node");
  args.push("--remote-components", "ejs:github");

  if (YT_DLP_YOUTUBE_EXTRACTOR_ARGS) {
    args.push("--extractor-args", YT_DLP_YOUTUBE_EXTRACTOR_ARGS);
  }

  const cookiesPath = await resolveYoutubeCookiesPath();
  if (cookiesPath) {
    args.push("--cookies", cookiesPath);
  } else if (YT_DLP_COOKIES_FROM_BROWSER) {
    youtubeCookieSource = "browser";
    args.push("--cookies-from-browser", YT_DLP_COOKIES_FROM_BROWSER);
  }
}

function buildSafeWindowsFilename(fileName: string): string {
  const parsed = path.parse(fileName);
  const idMatch = /\[([A-Za-z0-9_-]{6,})\]\s*$/i.exec(parsed.name)
    || /(?:^|[^A-Za-z0-9_-])(\d{12,})(?:[^A-Za-z0-9_-]|$)/.exec(parsed.name);

  const normalizedBase = parsed.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const cleanedBase = normalizedBase
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, " ")
    .replace(/[｜]/g, " ")
    .replace(/[^A-Za-z0-9\-_. ]/g, " ")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[_\-.]+|[_\-.]+$/g, "")
    .trim();

  const idPart = String(idMatch?.[1] || "").trim();
  const prefix = (cleanedBase || "video").slice(0, 48);
  const composedBase = idPart ? `${prefix}_${idPart}` : prefix;
  const safeBase = (composedBase || "video").slice(0, 80).replace(/^[_\-.]+|[_\-.]+$/g, "") || "video";
  const safeExtRaw = parsed.ext || ".mp4";
  const safeExtClean = safeExtRaw.replace(/[^A-Za-z0-9.]/g, "");
  const safeExt = safeExtClean.startsWith(".") ? safeExtClean : `.${safeExtClean || "mp4"}`;
  return `${safeBase}${safeExt}`;
}

function resolvePlatformInputUrl(platform: Platform, input: string, mode?: Mode): string {
  const value = String(input || "").trim();
  if (!value) return "";

  if (platform === "youtube" && mode !== "channel") {
    return normalizeYoutubeSingleUrl(value);
  }

  if (platform === "drive") {
    const fileIdMatch = /\/d\/([a-zA-Z0-9_-]+)/.exec(value) || /[?&]id=([a-zA-Z0-9_-]+)/.exec(value);
    if (fileIdMatch?.[1]) {
      return `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
    }
  }

  return value;
}

function looksLikeUrl(value: string): boolean {
  return /^https?:\/\//i.test(String(value || "").trim());
}

function detectPlatformFromUrl(rawInput: string): Platform | null {
  const input = String(rawInput || "").trim().toLowerCase();
  if (!looksLikeUrl(input)) {
    return null;
  }

  if (/tiktok\.com|vt\.tiktok\.com/.test(input)) return "tiktok";
  if (/douyin\.com/.test(input)) return "douyin";
  if (/youtube\.com|youtu\.be/.test(input)) return "youtube";
  if (/facebook\.com|fb\.watch/.test(input)) return "facebook";
  if (/drive\.google\.com/.test(input)) return "drive";
  return "web";
}

function getPlatformLabel(platform: Platform): string {
  if (platform === "tiktok") return "TikTok";
  if (platform === "douyin") return "Douyin";
  if (platform === "youtube") return "YouTube";
  if (platform === "facebook") return "Facebook";
  if (platform === "drive") return "Google Drive";
  return "Web Link";
}

function resolveChannelExternalInput(platform: Platform, input: string) {
  const value = String(input || "").trim();
  if (!value) return value;
  if (looksLikeUrl(value)) return value;

  if (platform === "tiktok") {
    if (value.startsWith("@")) {
      return `https://www.tiktok.com/${value}`;
    }
    return `https://www.tiktok.com/@${value}`;
  }

  if (platform === "douyin") {
    return `https://www.douyin.com/user/${value}`;
  }

  return value;
}

function resolveDetailExternalInput(platform: Platform, mode: Mode, input: string) {
  const value = String(input || "").trim();
  if (!value) return value;
  if (looksLikeUrl(value)) return value;

  if (!/^\d{19}$/.test(value)) {
    return value;
  }

  if (platform === "tiktok") {
    if (mode === "album") {
      return `https://www.tiktok.com/@_/photo/${value}`;
    }
    return `https://www.tiktok.com/@_/video/${value}`;
  }

  if (platform === "douyin") {
    if (mode === "album") {
      return `https://www.douyin.com/note/${value}`;
    }
    return `https://www.douyin.com/video/${value}`;
  }

  return value;
}

function isPathInside(parent: string, child: string): boolean {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

async function openFolderOnHost(inputPath: string) {
  const resolved = path.resolve(inputPath);
  const allowedRoots = [RESOLVED_DOWNLOAD_BASE, RESOLVED_DOWNLOAD_ROOT];

  if (!allowedRoots.some((root) => isPathInside(root, resolved))) {
    throw new Error("Folder path is outside allowed download directory");
  }

  await mkdir(resolved, { recursive: true });
  await access(resolved);
  const metadata = await stat(resolved);
  if (!metadata.isDirectory()) {
    throw new Error("Folder is not a directory");
  }

  if (process.platform === "win32") {
    const child = spawn("cmd.exe", ["/c", "start", "", resolved], {
      detached: true,
      windowsHide: true,
      stdio: "ignore",
    });
    child.unref();
    return;
  }

  if (process.platform === "darwin") {
    const child = spawn("open", [resolved], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();
    return;
  }

  const child = spawn("xdg-open", [resolved], {
    detached: true,
    stdio: "ignore",
  });
  child.unref();
}

function getServiceBaseUrl() {
  const raw = process.env.TIKTOK_SERVICE_URL || "http://127.0.0.1:5555";
  return raw.replace(/\/+$/, "");
}

function getServiceToken() {
  return process.env.TIKTOK_SERVICE_TOKEN || "";
}

async function callTikTokService(path: string, init: RequestInit = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = new Headers(init.headers || {});
    const token = getServiceToken();
    if (token) {
      headers.set("token", token);
    }

    return await fetch(`${getServiceBaseUrl()}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeServiceError(payload: any, fallback: string) {
  if (!payload) {
    return fallback;
  }
  if (typeof payload === "string") {
    return payload;
  }
  if (typeof payload.detail === "string") {
    return payload.detail;
  }
  if (typeof payload.message === "string") {
    return payload.message;
  }
  if (payload.error?.message && typeof payload.error.message === "string") {
    return payload.error.message;
  }
  return fallback;
}

async function normalizeWebJobDownloadPath<T = any>(payload: T): Promise<T> {
  if (!payload || typeof payload !== "object") {
    return payload;
  }

  const value: any = payload;
  const result = value?.result;
  if (!result || typeof result !== "object") {
    return payload;
  }

  if (typeof result.download_dir !== "string" || !result.download_dir.trim()) {
    return payload;
  }

  const sourceDir = path.resolve(String(result.download_dir));
  const fileEntries: Array<{ rawFile: string; sourceFile: string; targetFile: string }> = Array.isArray(result.new_files)
    ? result.new_files
      .filter((file: unknown) => typeof file === "string" && file.trim())
      .map((file: string) => {
        const rawFile = String(file).trim();
        const normalizedFile = path.normalize(rawFile);
        const sourceFile = path.isAbsolute(normalizedFile)
          ? path.resolve(normalizedFile)
          : path.resolve(sourceDir, normalizedFile);
        return {
          rawFile,
          sourceFile,
          targetFile: path.basename(normalizedFile),
        };
      })
      .filter((entry: { rawFile: string; sourceFile: string; targetFile: string }) => Boolean(entry.targetFile))
    : [];

  if (sourceDir === RESOLVED_DOWNLOAD_ROOT) {
    return {
      ...value,
      result: {
        ...result,
        download_dir: RESOLVED_DOWNLOAD_ROOT,
        ...(fileEntries.length > 0
          ? { new_files: fileEntries.map((entry: { rawFile: string; sourceFile: string; targetFile: string }) => entry.targetFile) }
          : {}),
      },
    } as T;
  }

  if (fileEntries.length > 0) {
    await mkdir(RESOLVED_DOWNLOAD_ROOT, { recursive: true });
    const copiedFiles: string[] = [];

    for (const entry of fileEntries) {
      try {
        await copyFile(entry.sourceFile, path.join(RESOLVED_DOWNLOAD_ROOT, entry.targetFile));
        copiedFiles.push(entry.targetFile);
      } catch {
      }
    }

    if (copiedFiles.length > 0) {
      return {
        ...value,
        result: {
          ...result,
          download_dir: RESOLVED_DOWNLOAD_ROOT,
          new_files: copiedFiles,
        },
      } as T;
    }

    return payload;
  }

  return {
    ...value,
    result: {
      ...result,
      download_dir: RESOLVED_DOWNLOAD_ROOT,
    },
  } as T;
}

function parseJsonOutput(raw: string): any {
  const text = String(raw || "").trim();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    const lines = text.split(/\r?\n/).filter(Boolean).reverse();
    for (const line of lines) {
      try {
        return JSON.parse(line);
      } catch {
        continue;
      }
    }
  }

  return null;
}

function extractAvailableQualities(entry: any): Quality[] {
  const formats = Array.isArray(entry?.formats) ? entry.formats : [];
  const heights = new Set<number>();

  for (const format of formats) {
    const acodec = String(format?.acodec || "").toLowerCase();
    const vcodec = String(format?.vcodec || "").toLowerCase();
    if (!vcodec || vcodec === "none") {
      continue;
    }

    const hasEmbeddedAudio = acodec && acodec !== "none";
    if (!HAS_FFMPEG && !hasEmbeddedAudio) {
      continue;
    }

    const height = Number(format?.height || 0);
    if (!Number.isFinite(height) || height <= 0) {
      continue;
    }

    heights.add(Math.round(height));
  }

  const result = Array.from(heights)
    .sort((a, b) => b - a)
    .map((height) => `${height}p` as Quality);

  return ["best", ...result];
}

async function runProcess(command: string, args: string[], timeoutMs = 0) {
  return await new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(command, args, {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout?.on("data", (chunk) => {
      stdout += chunk.toString();
      if (stdout.length > 2_000_000) {
        stdout = stdout.slice(-1_000_000);
      }
    });

    child.stderr?.on("data", (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 2_000_000) {
        stderr = stderr.slice(-1_000_000);
      }
    });

    const timer = timeoutMs > 0
      ? setTimeout(() => {
          child.kill();
          reject(new Error("TIMEOUT"));
        }, timeoutMs)
      : null;

    child.on("error", (error) => {
      if (timer) clearTimeout(timer);
      reject(error);
    });

    child.on("close", (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr });
    });
  });
}

function parseFfmpegProbe(probeOutput: string) {
  const inputMatch = /Input #0,\s*([^,]+),/i.exec(probeOutput);
  const videoMatch = /\bVideo:\s*([^,\s]+)/i.exec(probeOutput);
  const audioMatch = /\bAudio:\s*([^,\s]+)/i.exec(probeOutput);

  return {
    container: String(inputMatch?.[1] || "").toLowerCase(),
    videoCodec: String(videoMatch?.[1] || "").toLowerCase(),
    audioCodec: String(audioMatch?.[1] || "").toLowerCase(),
  };
}

async function validatePlayableMp4(filePath: string) {
  if (!HAS_FFMPEG) {
    return { valid: true, reason: "ffmpeg-not-configured" };
  }

  try {
    const probe = await runProcess(
      RESOLVED_FFMPEG_PATH,
      ["-hide_banner", "-i", filePath],
      15000,
    );

    const probeOutput = `${probe.stdout || ""}\n${probe.stderr || ""}`;
    const parsed = parseFfmpegProbe(probeOutput);
    const hasVideo = Boolean(parsed.videoCodec);
    const hasAudio = Boolean(parsed.audioCodec);

    if (!hasVideo || !hasAudio) {
      return {
        valid: false,
        reason: !hasVideo && !hasAudio
          ? "missing-audio-video"
          : (!hasVideo ? "missing-video" : "missing-audio"),
      };
    }

    const nullSink = process.platform === "win32" ? "NUL" : "/dev/null";
    const decode = await runProcess(
      RESOLVED_FFMPEG_PATH,
      ["-nostdin", "-v", "error", "-t", "1", "-i", filePath, "-f", "null", nullSink],
      20000,
    );

    if (decode.code !== 0) {
      return { valid: false, reason: "decode-failed" };
    }

    return { valid: true, reason: "ok" };
  } catch {
    return { valid: false, reason: "validation-exception" };
  }
}

async function ensureStandardMp4Container(filePath: string) {
  if (!HAS_FFMPEG) {
    return { ok: true, reason: "ffmpeg-not-configured" };
  }

  const probe = await runProcess(
    RESOLVED_FFMPEG_PATH,
    ["-hide_banner", "-i", filePath],
    15000,
  );

  const probeOutput = `${probe.stdout || ""}\n${probe.stderr || ""}`;
  const parsed = parseFfmpegProbe(probeOutput);
  const container = parsed.container;

  if (!container) {
    return { ok: false, reason: "container-unknown" };
  }

  // Already a standard MP4-family container.
  if (/^(mov|mp4|m4a|3gp|3g2|mj2)$/.test(container)) {
    return { ok: true, reason: "already-mp4" };
  }

  const tempPath = `${filePath}.remux.mp4`;
  const remux = await runProcess(
    RESOLVED_FFMPEG_PATH,
    [
      "-y",
      "-i",
      filePath,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0",
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      tempPath,
    ],
    0,
  );

  if (remux.code !== 0) {
    try {
      await unlink(tempPath);
    } catch {
    }
    return { ok: false, reason: `remux-failed-${container}` };
  }

  try {
    await access(tempPath);
    await unlink(filePath);
    await rename(tempPath, filePath);
    return { ok: true, reason: `remuxed-${container}` };
  } catch {
    try {
      await unlink(tempPath);
    } catch {
    }
    return { ok: false, reason: "replace-failed" };
  }
}

async function ensureCompatibleMp4Codecs(filePath: string) {
  if (!HAS_FFMPEG) {
    return { ok: true, reason: "ffmpeg-not-configured" };
  }

  const probe = await runProcess(
    RESOLVED_FFMPEG_PATH,
    ["-hide_banner", "-i", filePath],
    15000,
  );

  const probeOutput = `${probe.stdout || ""}\n${probe.stderr || ""}`;
  const parsed = parseFfmpegProbe(probeOutput);

  if (!parsed.videoCodec || !parsed.audioCodec) {
    return {
      ok: false,
      reason: !parsed.videoCodec && !parsed.audioCodec
        ? "missing-audio-video"
        : (!parsed.videoCodec ? "missing-video" : "missing-audio"),
    };
  }

  const isVideoCompatible = /^(h264|avc1)$/.test(parsed.videoCodec);
  const isAudioCompatible = /^(aac|mp4a)$/.test(parsed.audioCodec);
  if (isVideoCompatible && isAudioCompatible) {
    return { ok: true, reason: "already-compatible-codecs" };
  }

  const tempPath = `${filePath}.compat.mp4`;
  const transcode = await runProcess(
    RESOLVED_FFMPEG_PATH,
    [
      "-y",
      "-i",
      filePath,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "23",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-movflags",
      "+faststart",
      tempPath,
    ],
    0,
  );

  if (transcode.code !== 0) {
    try {
      await unlink(tempPath);
    } catch {
    }
    return { ok: false, reason: `transcode-failed-${parsed.videoCodec}-${parsed.audioCodec}` };
  }

  try {
    await access(tempPath);
    await unlink(filePath);
    await rename(tempPath, filePath);
    return { ok: true, reason: `transcoded-${parsed.videoCodec}-${parsed.audioCodec}` };
  } catch {
    try {
      await unlink(tempPath);
    } catch {
    }
    return { ok: false, reason: "replace-failed" };
  }
}

async function snapshotDirectoryState(dirPath: string) {
  const entries = await readdir(dirPath).catch(() => [] as string[]);
  const state = new Map<string, string>();

  await Promise.all(entries.map(async (entry) => {
    try {
      const filePath = path.join(dirPath, entry);
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) {
        return;
      }

      state.set(entry, `${Math.floor(fileStat.mtimeMs)}:${fileStat.size}`);
    } catch {
    }
  }));

  return state;
}

async function getYtDlpRunner() {
  if (cachedYtDlpRunner) {
    return cachedYtDlpRunner;
  }

  const now = Date.now();
  if (now - lastYtDlpProbeAt < YT_DLP_RETRY_MS) {
    return null;
  }
  lastYtDlpProbeAt = now;

  const diagnostics: string[] = [];

  const resolveExecutableCandidate = async (command: string) => {
    if (process.platform === "win32") {
      return command;
    }

    if (!/[\\/]/.test(command)) {
      return command;
    }

    const resolvedCommand = path.resolve(command);
    if (!existsSync(resolvedCommand)) {
      return command;
    }

    try {
      await chmod(resolvedCommand, 0o755);
      return resolvedCommand;
    } catch {
    }

    const runtimeCopyPath = path.join(YT_DLP_RUNTIME_DIR, "yt-dlp-runtime-probe");
    try {
      await mkdir(path.dirname(runtimeCopyPath), { recursive: true });
      await copyFile(resolvedCommand, runtimeCopyPath);
      await chmod(runtimeCopyPath, 0o755);
      return runtimeCopyPath;
    } catch {
      return resolvedCommand;
    }
  };

  const runtimeBinary = await bootstrapYtDlpRuntimeBinary();
  if (runtimeBinary) {
    const runtimeCandidate: YtDlpRunner = { command: runtimeBinary, prefix: [] };
    try {
      const runtimeResult = await runProcess(runtimeCandidate.command, ["--version"], 15000);
      if (runtimeResult.code === 0) {
        cachedYtDlpRunner = runtimeCandidate;
        lastYtDlpProbeDiagnostic = "";
        return runtimeCandidate;
      }

      const runtimeDetail = String(runtimeResult.stderr || runtimeResult.stdout || "")
        .split(/\r?\n/)
        .find((line) => Boolean(line?.trim())) || "";
      diagnostics.push(`runtime-bootstrap:code=${runtimeResult.code}${runtimeDetail ? `(${runtimeDetail.slice(0, 120)})` : ""}`);

      const refreshedRuntimeBinary = await bootstrapYtDlpRuntimeBinary(true);
      if (refreshedRuntimeBinary) {
        const refreshedCandidate: YtDlpRunner = { command: refreshedRuntimeBinary, prefix: [] };
        const refreshedResult = await runProcess(refreshedCandidate.command, ["--version"], 15000);
        if (refreshedResult.code === 0) {
          cachedYtDlpRunner = refreshedCandidate;
          lastYtDlpProbeDiagnostic = "";
          return refreshedCandidate;
        }

        const refreshedDetail = String(refreshedResult.stderr || refreshedResult.stdout || "")
          .split(/\r?\n/)
          .find((line) => Boolean(line?.trim())) || "";
        diagnostics.push(`runtime-refresh:code=${refreshedResult.code}${refreshedDetail ? `(${refreshedDetail.slice(0, 120)})` : ""}`);
      }
    } catch {
      diagnostics.push("runtime-bootstrap:spawn-error");
    }
  } else {
    diagnostics.push("runtime-bootstrap:download-failed");
  }

  for (const candidate of ytDlpCandidates) {
    try {
      const executableCommand = await resolveExecutableCandidate(candidate.command);
      const result = await runProcess(executableCommand, [...candidate.prefix, "--version"], 8000);
      if (result.code === 0) {
        cachedYtDlpRunner = {
          command: executableCommand,
          prefix: candidate.prefix,
        };
        lastYtDlpProbeDiagnostic = "";
        return cachedYtDlpRunner;
      }
      const resultDetail = String(result.stderr || result.stdout || "")
        .split(/\r?\n/)
        .find((line) => Boolean(line?.trim())) || "";
      diagnostics.push(`${candidate.command}:code=${result.code}${resultDetail ? `(${resultDetail.slice(0, 120)})` : ""}`);
    } catch {
      diagnostics.push(`${candidate.command}:spawn-error`);
      continue;
    }
  }

  lastYtDlpProbeDiagnostic = diagnostics.slice(0, 12).join(" | ");

  return null;
}

async function runYtDlp(args: string[], timeoutMs = 0) {
  const runner = await getYtDlpRunner();
  if (!runner) {
    throw new Error(`YT_DLP_MISSING${lastYtDlpProbeDiagnostic ? `: ${lastYtDlpProbeDiagnostic}` : ""}`);
  }
  return await runProcess(runner.command, [...runner.prefix, ...args], timeoutMs);
}

const YOUTUBE_AUTH_REQUIRED_PATTERN = /sign in to confirm you're not a bot|use --cookies-from-browser or --cookies/i;

function hasYoutubePlayerClientArg(args: string[]) {
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] !== "--extractor-args") {
      continue;
    }

    const value = String(args[index + 1] || "");
    if (/youtube:player_client=/i.test(value)) {
      return true;
    }
  }

  return false;
}

async function runYtDlpWithYoutubeAuthFallback(
  platform: Platform,
  args: string[],
  timeoutMs = 0,
) {
  let result = await runYtDlp(args, timeoutMs);
  if (result.code === 0 || platform !== "youtube") {
    return result;
  }

  const output = `${result.stderr || ""}\n${result.stdout || ""}`;
  if (!YOUTUBE_AUTH_REQUIRED_PATTERN.test(output)) {
    return result;
  }

  if (hasYoutubePlayerClientArg(args)) {
    return result;
  }

  const retryClients = [
    "youtube:player_client=android,web",
    "youtube:player_client=tv,web",
  ];

  for (const extractorArg of retryClients) {
    const retryArgs = [
      ...args,
      "--extractor-args",
      extractorArg,
      "--add-header",
      "Accept-Language:en-US,en;q=0.9",
    ];

    const retryResult = await runYtDlp(retryArgs, timeoutMs);
    if (retryResult.code === 0) {
      return retryResult;
    }

    result = retryResult;
  }

  return result;
}

async function bootstrapYtDlpRuntimeBinary(forceRefresh = false): Promise<string | null> {
  if (existsSync(YT_DLP_RUNTIME_BINARY) && !forceRefresh) {
    return YT_DLP_RUNTIME_BINARY;
  }

  if (ytDlpBootstrapPromise) {
    return await ytDlpBootstrapPromise;
  }

  ytDlpBootstrapPromise = (async () => {
    try {
      await mkdir(path.dirname(YT_DLP_RUNTIME_BINARY), { recursive: true });

      if (forceRefresh) {
        try {
          await unlink(YT_DLP_RUNTIME_BINARY);
        } catch {
        }
      }

      for (const url of YT_DLP_RUNTIME_URLS) {
        try {
          const response = await fetch(url, {
            method: "GET",
            cache: "no-store",
          });

          if (!response.ok) {
            continue;
          }

          const content = await response.arrayBuffer();
          if (!content || content.byteLength < 1024) {
            continue;
          }

          await writeFile(YT_DLP_RUNTIME_BINARY, Buffer.from(content));

          if (process.platform !== "win32") {
            await chmod(YT_DLP_RUNTIME_BINARY, 0o755);
          }

          return YT_DLP_RUNTIME_BINARY;
        } catch {
        }
      }

      return null;
    } catch {
      return null;
    } finally {
      ytDlpBootstrapPromise = null;
    }
  })();

  return await ytDlpBootstrapPromise;
}

async function buildExternalPreview(platform: Platform, mode: Mode, input: string, maxItems: number) {
  const sourceUrl = resolvePlatformInputUrl(platform, input, mode);
  const max = Number.isFinite(maxItems) ? Math.min(Math.max(maxItems, 1), 30) : 12;

  if (mode === "channel") {
    const result = await runYtDlpWithYoutubeAuthFallback(
      platform,
      [
        "--no-warnings",
        "--skip-download",
        "--flat-playlist",
        "--playlist-end",
        String(max),
        "--dump-single-json",
        sourceUrl,
      ],
      25000,
    );

    if (result.code !== 0) {
      throw new Error(result.stderr || "Preview failed");
    }

    const parsed = parseJsonOutput(result.stdout);
    const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
    const items = entries.slice(0, max).map((item: any) => ({
      id: String(item?.id || ""),
      type: "video",
      desc: String(item?.title || item?.webpage_url || ""),
      create_time: String(item?.upload_date || ""),
      preview: String(item?.thumbnail || ""),
    }));

    return {
      sec_user_id: deriveChannelIdentifier(input),
      total: items.length,
      items,
    };
  }

  const previewArgs = [
    "--no-warnings",
    "--skip-download",
    "--dump-single-json",
    "--no-playlist",
  ];

  await appendYoutubeRuntimeArgs(previewArgs, platform);

  previewArgs.push(sourceUrl);

  const result = await runYtDlpWithYoutubeAuthFallback(platform, previewArgs, 45000);

  if (result.code !== 0) {
    throw new Error(normalizeYtDlpCommandError(`${result.stderr || ""}\n${result.stdout || ""}`));
  }

  const parsed = parseJsonOutput(result.stdout);
  const parsedFormats = Array.isArray(parsed?.formats) ? parsed.formats : [];
  const hasTopLevelFormats = parsedFormats.some((format: any) => {
    const vcodec = String(format?.vcodec || "").toLowerCase();
    return vcodec && vcodec !== "none";
  });

  const entry = hasTopLevelFormats
    ? parsed
    : (Array.isArray(parsed?.entries) && parsed.entries.length > 0
        ? parsed.entries[0]
        : parsed);

  const mediaType = mode === "album" ? "album" : "video";
  const item = {
    id: String(entry?.id || ""),
    type: mediaType,
    desc: String(entry?.title || entry?.fulltitle || entry?.webpage_url || sourceUrl),
    create_time: String(entry?.upload_date || ""),
    preview: String(entry?.thumbnail || entry?.thumbnails?.[0]?.url || ""),
  };

  const qualityOptions = extractAvailableQualities(entry);

  return {
    sec_user_id: deriveChannelIdentifier(input),
    total: 1,
    items: [item],
    quality_options: qualityOptions,
  };
}

function getQualityFormat(quality: Quality | undefined) {
  const withAudioVideo = "[acodec!=none][vcodec!=none]";
  const h264Aac = "[vcodec*=avc1][acodec*=mp4a]";
  const nonHls = "[protocol!=m3u8][protocol!=m3u8_native]";

  if (HAS_FFMPEG) {
    // With ffmpeg we can merge separate audio+video, so we prioritize
    // the exact height the user picked. Only if it doesn't exist do we
    // fall back to <= that height.
    if (!quality || quality === "best" || quality === "highest") {
      return `bestvideo${nonHls}+bestaudio${nonHls}/best${nonHls}/bestvideo+bestaudio/best`;
    }

    const matchedHeight = /^(\d{3,4})p$/.exec(quality);
    if (matchedHeight) {
      const targetHeight = Number(matchedHeight[1]);
      return `bestvideo[height=${targetHeight}]${nonHls}+bestaudio${nonHls}/best[height=${targetHeight}]${nonHls}${withAudioVideo}/bestvideo[height<=${targetHeight}]${nonHls}+bestaudio${nonHls}/best[height<=${targetHeight}]${nonHls}${withAudioVideo}/bestvideo[height<=${targetHeight}]+bestaudio/best[height<=${targetHeight}]${withAudioVideo}`;
    }

    if (quality === "lowest") {
      return `worstvideo${nonHls}+bestaudio${nonHls}/worst${nonHls}/worstvideo+bestaudio/worst`;
    }
    if (quality === "medium") {
      return `bestvideo[height<=720]${nonHls}+bestaudio${nonHls}/best[height<=720]${nonHls}/bestvideo[height<=720]+bestaudio/best[height<=720]`;
    }
    return `bestvideo[height<=1080]${nonHls}+bestaudio${nonHls}/best[height<=1080]${nonHls}/bestvideo[height<=1080]+bestaudio/best[height<=1080]`;
  }

  if (!quality || quality === "best" || quality === "highest") {
    return `best[ext=mp4]${h264Aac}${withAudioVideo}/best[ext=mp4]${withAudioVideo}/best${withAudioVideo}`;
  }

  const matchedHeight = /^(\d{3,4})p$/.exec(quality);
  if (matchedHeight) {
    const targetHeight = Number(matchedHeight[1]);
    return `best[height=${targetHeight}][ext=mp4]${h264Aac}${withAudioVideo}/best[height=${targetHeight}][ext=mp4]${withAudioVideo}/best[height<=${targetHeight}][ext=mp4]${h264Aac}${withAudioVideo}/best[height<=${targetHeight}][ext=mp4]${withAudioVideo}/best[height<=${targetHeight}]${withAudioVideo}`;
  }

  if (quality === "lowest") {
    return `worst[ext=mp4]${withAudioVideo}/worst${withAudioVideo}`;
  }
  if (quality === "medium") {
    return `best[height<=720][ext=mp4]${h264Aac}${withAudioVideo}/best[height<=720][ext=mp4]${withAudioVideo}/best[height<=720]${withAudioVideo}`;
  }
  return `best[height<=1080][ext=mp4]${h264Aac}${withAudioVideo}/best[height<=1080][ext=mp4]${withAudioVideo}/best[height<=1080]${withAudioVideo}`;
}

async function runExternalDownloadJob(
  jobId: string,
  platform: Platform,
  mode: Mode,
  input: string,
  quality: Quality | undefined,
  maxItems?: number,
) {
  const job = externalJobs.get(jobId);
  if (!job) {
    return;
  }

  const setJob = (patch: Partial<ExternalJob>) => {
    const current = externalJobs.get(jobId);
    if (!current) return;
    externalJobs.set(jobId, {
      ...current,
      ...patch,
      updated_at: getNowIso(),
    });
  };

  try {
    setJob({ status: "running", progress: 15, message: "Running" });

    const sourceUrl = resolvePlatformInputUrl(platform, input, mode);
    await mkdir(RESOLVED_DOWNLOAD_ROOT, { recursive: true });

    const beforeState = await snapshotDirectoryState(RESOLVED_DOWNLOAD_ROOT);

    const args = [
      "--no-warnings",
      "--newline",
      "--force-overwrites",
      "--no-continue",
      "-P",
      RESOLVED_DOWNLOAD_ROOT,
      "-o",
      SAFE_OUTPUT_TEMPLATE,
      "-f",
      getQualityFormat(quality),
    ];

    await appendYoutubeRuntimeArgs(args, platform);

    if (HAS_FFMPEG) {
      args.push("--ffmpeg-location", RESOLVED_FFMPEG_PATH);
      args.push("--merge-output-format", "mp4");
    }

    if (mode !== "channel") {
      args.push("--no-playlist");
    } else {
      const channelMaxItems = normalizeMaxItems(maxItems, CHANNEL_DOWNLOAD_LIMIT, 500);
      args.push("--playlist-end", String(channelMaxItems));
    }

    if (platform === "youtube" || platform === "facebook") {
      args.push("--format-sort", "ext:mp4");
    }

    args.push(sourceUrl);

    const result = await runYtDlpWithYoutubeAuthFallback(platform, args, 0);
    if (result.code !== 0) {
      throw new Error(normalizeYtDlpCommandError(`${result.stderr || ""}\n${result.stdout || ""}`));
    }

    const afterState = await snapshotDirectoryState(RESOLVED_DOWNLOAD_ROOT);
    const newFiles = Array.from(afterState.keys()).filter(
      (file) => beforeState.get(file) !== afterState.get(file),
    );
    const newFilesSet = new Set(newFiles);
    const removedFragments = new Set<string>();

    if (HAS_FFMPEG) {
      const fragmentGroups = new Map<string, { video?: string; audio?: string; all: Set<string> }>();
      const videoExts = new Set(["mp4", "mkv", "mov", "webm"]);
      const audioExts = new Set(["m4a", "aac", "mp3", "opus", "ogg", "weba"]);

      for (const file of newFilesSet) {
        const fragmentMatch = /^(.*)\.f\d+\.([a-z0-9]+)$/i.exec(file);
        if (!fragmentMatch?.[1] || !fragmentMatch[2]) {
          continue;
        }

        const baseName = fragmentMatch[1];
        const ext = fragmentMatch[2].toLowerCase();
        const bucket = fragmentGroups.get(baseName) || { all: new Set<string>() };
        bucket.all.add(file);

        if (videoExts.has(ext) && !bucket.video) {
          bucket.video = file;
        }

        if (audioExts.has(ext) && !bucket.audio) {
          bucket.audio = file;
        }

        fragmentGroups.set(baseName, bucket);
      }

      for (const [baseName, bucket] of fragmentGroups) {
        if (!bucket.video || !bucket.audio) {
          continue;
        }

        const videoPath = path.join(RESOLVED_DOWNLOAD_ROOT, bucket.video);
        const audioPath = path.join(RESOLVED_DOWNLOAD_ROOT, bucket.audio);
        const mergedName = `${baseName}.mp4`;
        const mergedPath = path.join(RESOLVED_DOWNLOAD_ROOT, mergedName);

        try {
          const mergeResult = await runProcess(
            RESOLVED_FFMPEG_PATH,
            [
              "-y",
              "-i",
              videoPath,
              "-i",
              audioPath,
              "-map",
              "0:v:0",
              "-map",
              "1:a:0",
              "-c:v",
              "copy",
              "-c:a",
              "aac",
              "-movflags",
              "+faststart",
              mergedPath,
            ],
            0,
          );

          if (mergeResult.code !== 0) {
            continue;
          }

          await access(mergedPath);
          newFilesSet.add(mergedName);

          for (const fragmentFile of bucket.all) {
            try {
              await unlink(path.join(RESOLVED_DOWNLOAD_ROOT, fragmentFile));
              removedFragments.add(fragmentFile);
              newFilesSet.delete(fragmentFile);
            } catch {
            }
          }
        } catch {
        }
      }
    }

    for (const file of Array.from(newFilesSet)) {
      const fragmentMatch = /^(.*)\.f\d+\.([a-z0-9]+)$/i.exec(file);
      if (!fragmentMatch?.[1]) {
        continue;
      }

      const mergedMp4Name = `${fragmentMatch[1]}.mp4`;
      const mergedMp4Path = path.join(RESOLVED_DOWNLOAD_ROOT, mergedMp4Name);

      let hasMergedFile = newFilesSet.has(mergedMp4Name);
      if (!hasMergedFile) {
        try {
          await access(mergedMp4Path);
          hasMergedFile = true;
        } catch {
          hasMergedFile = false;
        }
      }

      if (!hasMergedFile) {
        continue;
      }

      try {
        await unlink(path.join(RESOLVED_DOWNLOAD_ROOT, file));
        removedFragments.add(file);
        newFilesSet.delete(file);
      } catch {
      }
    }

    const normalizedNewFiles = Array.from(newFilesSet).filter((file) => !removedFragments.has(file));
    const finalizedFiles: string[] = [];
    const invalidOutputs: string[] = [];

    for (const file of normalizedNewFiles) {
      let outputFile = file;

      if (process.platform === "win32") {
        const safeCandidate = buildSafeWindowsFilename(file);
        if (safeCandidate !== file) {
          const sourcePath = path.join(RESOLVED_DOWNLOAD_ROOT, file);
          let targetName = safeCandidate;
          let targetPath = path.join(RESOLVED_DOWNLOAD_ROOT, targetName);

          try {
            await access(targetPath);
            const targetParsed = path.parse(safeCandidate);
            targetName = `${targetParsed.name}-${Date.now()}${targetParsed.ext}`;
            targetPath = path.join(RESOLVED_DOWNLOAD_ROOT, targetName);
          } catch {
          }

          try {
            await rename(sourcePath, targetPath);
            outputFile = targetName;
          } catch {
            outputFile = file;
          }
        }
      }

      if (/\.mp4$/i.test(outputFile)) {
        const normalized = await ensureStandardMp4Container(path.join(RESOLVED_DOWNLOAD_ROOT, outputFile));
        if (!normalized.ok) {
          invalidOutputs.push(`${outputFile} (${normalized.reason})`);
          continue;
        }

        const compatible = await ensureCompatibleMp4Codecs(path.join(RESOLVED_DOWNLOAD_ROOT, outputFile));
        if (!compatible.ok) {
          invalidOutputs.push(`${outputFile} (${compatible.reason})`);
          continue;
        }

        const validated = await validatePlayableMp4(path.join(RESOLVED_DOWNLOAD_ROOT, outputFile));
        if (!validated.valid) {
          invalidOutputs.push(`${outputFile} (${validated.reason})`);
          continue;
        }
      }

      finalizedFiles.push(outputFile);
    }

    if (finalizedFiles.length === 0 && invalidOutputs.length > 0) {
      throw new Error(`OUTPUT_INVALID: ${invalidOutputs.join(", ")}`);
    }

    setJob({
      status: "completed",
      progress: 100,
      message: "Completed",
      error: null,
      result: {
        message: finalizedFiles.length > 0 ? "Downloaded" : "Completed",
        download_dir: RESOLVED_DOWNLOAD_ROOT,
        new_files: finalizedFiles,
      },
    });
  } catch (error: any) {
    const rawMessage = String(error?.message || "Download failed");
    const message = rawMessage.startsWith("YT_DLP_MISSING")
      ? mapYtDlpMissingError(rawMessage)
      : rawMessage;
    setJob({
      status: "failed",
      progress: 100,
      message: "Failed",
      error: message,
    });
  }
}

async function createExternalJob(
  platform: Platform,
  mode: Mode,
  input: string,
  quality: Quality | undefined,
  message = "Submitted",
  maxItems?: number,
): Promise<ExternalJob> {
  const now = getNowIso();
  const jobId = randomUUID();
  const job: ExternalJob = {
    id: jobId,
    platform,
    task: mode === "channel" ? "account" : "detail",
    label: `filezen-video-${platform}-${mode}`,
    status: "submitted",
    created_at: now,
    updated_at: now,
    progress: 0,
    message,
    error: null,
    result: null,
  };

  externalJobs.set(jobId, job);

  if (RUN_EXTERNAL_JOBS_SYNC) {
    await runExternalDownloadJob(jobId, platform, mode, input, quality, maxItems);
    return externalJobs.get(jobId) || job;
  }

  void runExternalDownloadJob(jobId, platform, mode, input, quality, maxItems);
  return job;
}

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    let body: any = null;

    try {
      body = await request.json();
    } catch {
      return createErrorResponse("VIDEO_001", "Invalid JSON body", 400, requestId);
    }

    const action = (body?.action || "submit") as Action;
    if (!ALLOWED_ACTIONS.has(action)) {
      return createErrorResponse("VIDEO_002", "Invalid action", 400, requestId);
    }

    if (action === "open_folder") {
      const rawPath = String(body?.path || body?.download_dir || "").trim();
      const targetPath = rawPath || RESOLVED_DOWNLOAD_ROOT;

      try {
        await openFolderOnHost(targetPath);
        return NextResponse.json({
          success: true,
          data: {
            opened: true,
            path: path.resolve(targetPath),
          },
          requestId,
        });
      } catch (error: any) {
        const message = String(error?.message || "Không thể mở thư mục");
        return createErrorResponse("VIDEO_007", message, 400, requestId);
      }
    }

    const platform = body?.platform as Platform;
    const mode = body?.mode as Mode;
    const input = String(body?.input || "").trim();
    const quality = body?.quality as Quality | undefined;
    const maxItems = normalizeMaxItems(body?.maxItems, 12, 500);

    if (!ALLOWED_PLATFORMS.has(platform)) {
      return createErrorResponse("VIDEO_002", "Invalid platform", 400, requestId);
    }

    if (!ALLOWED_MODES.has(mode)) {
      return createErrorResponse("VIDEO_002", "Invalid mode", 400, requestId);
    }

    const detectedPlatform = detectPlatformFromUrl(input);
    if (
      input
      && detectedPlatform
      && platform !== "web"
      && detectedPlatform !== "web"
      && detectedPlatform !== platform
    ) {
      return createErrorResponse(
        "VIDEO_002",
        `Link này thuộc ${getPlatformLabel(detectedPlatform)}. Hãy chọn lại đúng nền tảng.`,
        400,
        requestId,
      );
    }

    if (action === "preview") {
      if (!input) {
        return createErrorResponse("VIDEO_002", "Input is required", 400, requestId);
      }

      if (!isInternalPlatform(platform)) {
        try {
          const data = await buildExternalPreview(platform, mode, input, maxItems);
          return NextResponse.json({
            success: true,
            data,
            requestId,
          });
        } catch (error: any) {
          const rawMessage = String(error?.message || "Failed to preview link");
          const message = rawMessage.startsWith("YT_DLP_MISSING")
            ? mapYtDlpMissingError(rawMessage)
            : rawMessage;
          return createErrorResponse("VIDEO_006", message, 502, requestId);
        }
      }

      if (mode !== "channel") {
        const id = extractInternalDetailId(input, platform);
        const mediaType = mode === "album" ? "album" : detectInternalMediaKind(input, platform);

        if (looksLikeUrl(input)) {
          try {
            const externalPreview = await buildExternalPreview(platform, mode, input, maxItems);
            if (externalPreview.items?.length) {
              return NextResponse.json({
                success: true,
                data: externalPreview,
                requestId,
              });
            }
          } catch {
          }
        }

        return NextResponse.json({
          success: true,
          data: {
            sec_user_id: deriveChannelIdentifier(input),
            total: 1,
            items: [
              {
                id,
                type: mediaType,
                desc: input,
                create_time: "",
                preview: "",
              },
            ],
          },
          requestId,
        });
      }

      try {
        const res = await callTikTokService("/web/preview/channel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform,
            channel: input,
            max_items: Number.isFinite(maxItems) ? Math.min(Math.max(maxItems, 1), 30) : 12,
          }),
        }, 10000);

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          if (res.status === 404) {
            if (looksLikeUrl(input)) {
              try {
                const fallback = await buildExternalPreview(platform, "channel", input, maxItems);
                if (fallback.items?.length) {
                  return NextResponse.json({
                    success: true,
                    data: fallback,
                    requestId,
                  });
                }
              } catch {
              }
            }

            return NextResponse.json({
              success: true,
              data: {
                sec_user_id: deriveChannelIdentifier(input),
                total: 0,
                items: [],
              },
              requestId,
            });
          }

          const message = normalizeServiceError(data, "Failed to preview channel");
          return createErrorResponse("VIDEO_006", message, 502, requestId);
        }

        if (looksLikeUrl(input)) {
          const previewItems = Array.isArray(data?.items) ? data.items : [];
          if (previewItems.length === 0) {
            try {
              const fallback = await buildExternalPreview(platform, "channel", input, maxItems);
              if (fallback.items?.length) {
                return NextResponse.json({
                  success: true,
                  data: fallback,
                  requestId,
                });
              }
            } catch {
            }
          }
        }

        return NextResponse.json({
          success: true,
          data: data && typeof data === "object"
            ? {
                sec_user_id: String((data as any).sec_user_id || deriveChannelIdentifier(input)),
                total: Number((data as any).total || 0),
                items: Array.isArray((data as any).items) ? (data as any).items : [],
              }
            : {
                sec_user_id: deriveChannelIdentifier(input),
                total: 0,
                items: [],
              },
          requestId,
        });
      } catch (error: any) {
        const message = error?.name === "AbortError"
          ? "Preview timeout"
          : "TikTok service unavailable";
        return createErrorResponse("VIDEO_004", message, 504, requestId);
      }
    }

    if (!input) {
      return createErrorResponse("VIDEO_002", "Input is required", 400, requestId);
    }

    if (quality && !isValidQuality(quality)) {
      return createErrorResponse("VIDEO_002", "Invalid quality", 400, requestId);
    }

    if (!isInternalPlatform(platform)) {
      const job = await createExternalJob(
        platform,
        mode,
        input,
        quality,
        "Submitted",
        mode === "channel" ? maxItems : undefined,
      );

      return NextResponse.json({
        success: true,
        data: job,
        requestId,
      });
    }

    if (mode === "channel") {
      const externalChannelInput = resolveChannelExternalInput(platform, input);
      const job = await createExternalJob(
        platform,
        mode,
        externalChannelInput,
        quality,
        "Submitted (channel external)",
        maxItems,
      );

      return NextResponse.json({
        success: true,
        data: job,
        requestId,
      });
    }

    if (INTERNAL_SUBMIT_MODE !== "service") {
      const externalDetailInput = resolveDetailExternalInput(platform, mode, input);
      const job = await createExternalJob(
        platform,
        mode,
        externalDetailInput,
        quality,
        "Submitted (internal external)",
        maxItems,
      );

      return NextResponse.json({
        success: true,
        data: job,
        requestId,
      });
    }

    const task = "detail";

    const payload: Record<string, unknown> = {
      detail_id: input,
      ...(platform === "tiktok" && mode !== "album" && quality ? { quality } : {}),
    };

    const submitPayload = {
      platform,
      task,
      payload,
      label: "filezen-video-detail",
    };

    logger.info("Submitting TikTok/Douyin job", {
      platform,
      mode,
      task,
    });

    try {
      const res = await callTikTokService("/web/jobs/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitPayload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = normalizeServiceError(data, "Failed to submit TikTok job");
        const closedClient = /client has been closed/i.test(message);

        if (closedClient) {
          const fallbackInput =
            looksLikeUrl(input)
              ? input
              : (
                  platform === "tiktok"
                    ? `https://www.tiktok.com/@_/video/${input}`
                    : `https://www.douyin.com/video/${input}`
                );

          const fallbackJob = await createExternalJob(
            platform,
            mode,
            fallbackInput,
            quality,
            "Submitted (fallback)",
            maxItems,
          );

          return NextResponse.json({
            success: true,
            data: fallbackJob,
            requestId,
          });
        }

        return createErrorResponse("VIDEO_003", message, 502, requestId);
      }

      return NextResponse.json({
        success: true,
        data: await normalizeWebJobDownloadPath(data),
        requestId,
      });
    } catch (error: any) {
      const message = error?.name === "AbortError"
        ? "TikTok service timeout"
        : "TikTok service unavailable";
      return createErrorResponse("VIDEO_004", message, 504, requestId);
    }
  });
}

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId }) => {
    const jobId = request.nextUrl.searchParams.get("jobId")?.trim();
    const scope = String(request.nextUrl.searchParams.get("scope") || "").trim().toLowerCase();
    const expectExternal = scope === "external";

    if (!jobId) {
      return createErrorResponse("VIDEO_002", "jobId is required", 400, requestId);
    }

    const externalJob = externalJobs.get(jobId);
    if (externalJob) {
      return NextResponse.json({
        success: true,
        data: externalJob,
        requestId,
      });
    }

    if (expectExternal) {
      return createErrorResponse(
        "VIDEO_005",
        "External download job not found or already finished. Please submit again.",
        404,
        requestId,
      );
    }

    try {
      const res = await callTikTokService(`/web/jobs/${encodeURIComponent(jobId)}`, {
        method: "GET",
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = normalizeServiceError(data, "Failed to fetch TikTok job");
        return createErrorResponse("VIDEO_005", message, 502, requestId);
      }

      return NextResponse.json({
        success: true,
        data: await normalizeWebJobDownloadPath(data),
        requestId,
      });
    } catch (error: any) {
      const message = error?.name === "AbortError"
        ? "TikTok service timeout"
        : "TikTok service unavailable";
      return createErrorResponse("VIDEO_004", message, 504, requestId);
    }
  });
}
