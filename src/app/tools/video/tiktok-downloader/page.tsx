"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/language-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FolderOpen, Loader2, Video } from "lucide-react";

type Platform = "tiktok" | "douyin" | "youtube" | "facebook" | "drive" | "web";
type Mode = "single" | "channel" | "album";
type Quality = "best" | "highest" | "medium" | "lowest" | `${number}p`;
type JobStatus = "submitted" | "running" | "completed" | "failed";

type WebJob = {
  id: string;
  platform: Platform;
  task: string;
  label: string;
  status: JobStatus;
  progress: number;
  message: string;
  error?: string | null;
  result?: {
    message?: string;
    download_dir?: string;
    new_files?: string[];
  } | null;
};

type ChannelPreviewItem = {
  id: string;
  type: string;
  desc: string;
  create_time: string;
  preview: string;
};

type ChannelPreviewResponse = {
  sec_user_id: string;
  total: number;
  items: ChannelPreviewItem[];
  quality_options?: Quality[];
};

const DEFAULT_QUALITY_OPTIONS: Quality[] = ["best"];

function formatQualityLabel(value: Quality, translate: (key: string, fallback: string) => string): string {
  if (value === "best") return translate("tools.video.tiktok.quality.best", "Best");
  if (value === "highest") return translate("tools.video.tiktok.quality.highest", "Highest");
  if (value === "medium") return translate("tools.video.tiktok.quality.medium", "Medium");
  if (value === "lowest") return translate("tools.video.tiktok.quality.lowest", "Lowest");
  if (value === "1440p") return "1440p (2K)";
  return value;
}

function isInternalPlatform(platform: Platform) {
  return platform === "tiktok" || platform === "douyin";
}

function parseApiError(payload: any): string {
  if (!payload) return "Request failed";
  if (typeof payload === "string") return payload;
  if (payload.error?.message) return String(payload.error.message);
  if (payload.error?.code) return String(payload.error.code);
  if (payload.message) return String(payload.message);
  return "Request failed";
}

function extractDetailId(value: string, platform: Platform): string {
  const input = value.trim();
  if (!input) return "";
  if (/^\d{19}$/.test(input)) return input;

  const tiktokPattern = /(?:\/video\/|\/photo\/)(\d{19})|\b(\d{19})\b/;
  const douyinPattern = /(?:\/(?:video|note|slides)\/|modal_id=)(\d{19})|\b(\d{19})\b/;
  const match = (platform === "tiktok" ? tiktokPattern : douyinPattern).exec(input);
  return match?.[1] ?? match?.[2] ?? "";
}

function detectPlatformFromUrl(rawInput: string): Platform | null {
  const input = String(rawInput || "").trim().toLowerCase();
  if (!/^https?:\/\//.test(input)) {
    return null;
  }

  if (/tiktok\.com|vt\.tiktok\.com/.test(input)) {
    return "tiktok";
  }
  if (/douyin\.com/.test(input)) {
    return "douyin";
  }
  if (/youtube\.com|youtu\.be/.test(input)) {
    return "youtube";
  }
  if (/facebook\.com|fb\.watch/.test(input)) {
    return "facebook";
  }
  if (/drive\.google\.com/.test(input)) {
    return "drive";
  }

  return null;
}

export default function TikTokDownloaderPage() {
  const { t } = useLanguage();
  const tx = (key: string, fallback: string) => t[key] || fallback;
  const [platform, setPlatform] = useState<Platform>("tiktok");
  const [mode, setMode] = useState<Mode>("single");
  const [quality, setQuality] = useState<Quality>("best");
  const [qualityOptions, setQualityOptions] = useState<Quality[]>(DEFAULT_QUALITY_OPTIONS);
  const [input, setInput] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isOpeningFolder, setIsOpeningFolder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [job, setJob] = useState<WebJob | null>(null);
  const [previewData, setPreviewData] = useState<ChannelPreviewResponse | null>(null);

  const isChannelMode = mode === "channel";
  const isAlbumMode = mode === "album";
  const isInternal = isInternalPlatform(platform);
  const canSubmit = input.trim().length > 0 && !isSubmitting;
  const canPreview = input.trim().length > 0 && !isPreviewing;

  const getLocalizedPlatformLabel = (value: Platform) => {
    if (value === "tiktok") return tx("tools.video.tiktok.platform.tiktok", "TikTok");
    if (value === "douyin") return tx("tools.video.tiktok.platform.douyin", "Douyin");
    if (value === "youtube") return tx("tools.video.tiktok.platform.youtube", "YouTube");
    if (value === "facebook") return tx("tools.video.tiktok.platform.facebook", "Facebook");
    if (value === "drive") return tx("tools.video.tiktok.platform.drive", "Google Drive");
    return tx("tools.video.tiktok.platform.web", "Web Link");
  };

  const buildPlatformMismatchMessage = (detected: Platform) => {
    const template = tx(
      "tools.video.tiktok.errors.platformMismatch",
      "This link belongs to {platform}. Please choose the correct platform before continuing.",
    );
    return template.replace("{platform}", getLocalizedPlatformLabel(detected));
  };

  const singlePreview = useMemo(() => {
    if (isChannelMode || !isInternal) {
      return null;
    }

    const id = extractDetailId(input, platform);
    const mediaKind = isAlbumMode
      ? "album"
      : "video";
    const embedUrl =
      platform === "tiktok" && mediaKind === "video" && id
        ? `https://www.tiktok.com/embed/v2/${id}`
        : "";

    return {
      id,
      mediaKind,
      embedUrl,
    };
  }, [input, isAlbumMode, isChannelMode, isInternal, platform]);

  const statusText = useMemo(() => {
    if (!job) return "";
    if (job.status === "submitted") return t["tools.video.tiktok.status.queued"] || "Queued";
    if (job.status === "running") return t["tools.video.tiktok.status.running"] || "Running";
    if (job.status === "completed") return t["tools.video.tiktok.status.completed"] || "Completed";
    return t["tools.video.tiktok.status.failed"] || "Failed";
  }, [job, t]);

  useEffect(() => {
    if (!job?.id) {
      return;
    }

    if (job.status === "completed" || job.status === "failed") {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const isExternalJob = !isInternalPlatform(job.platform);
        const query = isExternalJob
          ? `jobId=${encodeURIComponent(job.id)}&scope=external`
          : `jobId=${encodeURIComponent(job.id)}`;

        const res = await fetch(`/api/video/tiktok?${query}`, {
          method: "GET",
          cache: "no-store",
        });
        const payload = await res.json().catch(() => null);

        if (!res.ok) {
          const message = parseApiError(payload);
          setError(message);
          setJob((prev) => prev
            ? {
                ...prev,
                status: "failed",
                message: "Failed",
                error: message,
              }
            : prev);
          return;
        }

        if (payload?.data) {
          setJob(payload.data as WebJob);
        }
      } catch {
        setError(t["tools.video.tiktok.errors.api"] || "Cannot reach Filezen video module API");
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [job?.id, job?.platform, job?.status, t]);

  const submit = async () => {
    if (!canSubmit) {
      return;
    }

    const detectedPlatform = detectPlatformFromUrl(input.trim());
    if (detectedPlatform && detectedPlatform !== platform) {
      setError(buildPlatformMismatchMessage(detectedPlatform));
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const channelPreviewCount = isChannelMode
      ? (previewData?.items?.length || 0)
      : 0;

    try {
      const res = await fetch("/api/video/tiktok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "submit",
          platform,
          mode,
          input: input.trim(),
          quality,
          ...(channelPreviewCount > 0 ? { maxItems: channelPreviewCount } : {}),
        }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        setError(parseApiError(payload));
        return;
      }

      if (payload?.data) {
        setJob(payload.data as WebJob);
      }
    } catch {
      setError(t["tools.video.tiktok.errors.api"] || "Cannot reach Filezen video module API");
    } finally {
      setIsSubmitting(false);
    }
  };

  const preview = async () => {
    if (!canPreview) {
      return;
    }

    const detectedPlatform = detectPlatformFromUrl(input.trim());
    if (detectedPlatform && detectedPlatform !== platform) {
      setPreviewData(null);
      setPreviewError(buildPlatformMismatchMessage(detectedPlatform));
      return;
    }

    setPreviewError(null);
    setPreviewData(null);
    setIsPreviewing(true);

    try {
      const res = await fetch("/api/video/tiktok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "preview",
          platform,
          mode,
          input: input.trim(),
          maxItems: 24,
        }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        setPreviewError(parseApiError(payload));
        return;
      }

      const nextData = (payload?.data as ChannelPreviewResponse) || null;
      setPreviewData(nextData);

      const nextQualityOptions = Array.isArray(nextData?.quality_options)
        ? nextData.quality_options.filter((item): item is Quality => typeof item === "string" && item.trim().length > 0)
        : [];

      const normalizedOptions = nextQualityOptions.length > 0
        ? Array.from(new Set(nextQualityOptions))
        : DEFAULT_QUALITY_OPTIONS;

      setQualityOptions(normalizedOptions);
      if (!normalizedOptions.includes(quality)) {
        setQuality(normalizedOptions[0]);
      }
    } catch {
      setPreviewError(t["tools.video.tiktok.errors.api"] || "Cannot reach Filezen video module API");
    } finally {
      setIsPreviewing(false);
    }
  };

  const openDownloadFolder = async (folderPath?: string) => {
    const pathToOpen = String(folderPath || "").trim();
    if (isOpeningFolder) {
      return;
    }

    setIsOpeningFolder(true);
    setError(null);

    try {
      const res = await fetch("/api/video/tiktok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          pathToOpen
            ? {
                action: "open_folder",
                path: pathToOpen,
              }
            : {
                action: "open_folder",
              },
        ),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(parseApiError(payload));
      }
    } catch {
      setError(t["tools.video.tiktok.errors.api"] || "Cannot reach Filezen video module API");
    } finally {
      setIsOpeningFolder(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            {tx("tools.video.tiktok.title", "Video Downloader")}
          </CardTitle>
          <CardDescription>
            {tx("tools.video.tiktok.description", "Download videos from TikTok, Douyin, YouTube, Facebook, Google Drive, and web links.")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t["tools.video.tiktok.labels.platform"] || "Platform"}</Label>
              <Select value={platform} onValueChange={(value: string) => setPlatform(value as Platform)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tiktok">{t["tools.video.tiktok.platform.tiktok"] || "TikTok"}</SelectItem>
                  <SelectItem value="douyin">{t["tools.video.tiktok.platform.douyin"] || "Douyin"}</SelectItem>
                  <SelectItem value="youtube">{t["tools.video.tiktok.platform.youtube"] || "YouTube"}</SelectItem>
                  <SelectItem value="facebook">{t["tools.video.tiktok.platform.facebook"] || "Facebook"}</SelectItem>
                  <SelectItem value="drive">{t["tools.video.tiktok.platform.drive"] || "Google Drive"}</SelectItem>
                  <SelectItem value="web">{t["tools.video.tiktok.platform.web"] || "Web Link"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t["tools.video.tiktok.labels.mode"] || "Mode"}</Label>
              <Select value={mode} onValueChange={(value: string) => setMode(value as Mode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">{t["tools.video.tiktok.mode.single"] || "Video"}</SelectItem>
                  <SelectItem value="album">{t["tools.video.tiktok.mode.album"] || "Picture/Album"}</SelectItem>
                  <SelectItem value="channel">{t["tools.video.tiktok.mode.channel"] || "Kênh / Danh sách"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t["tools.video.tiktok.labels.quality"] || "Video Quality"}</Label>
            <Select value={quality} onValueChange={(value: string) => setQuality(value as Quality)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {qualityOptions.map((value) => (
                  <SelectItem key={value} value={value}>
                    {formatQualityLabel(value, tx)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>
              {isChannelMode
                ? (t["tools.video.tiktok.labels.channelInput"] || "Kênh / Danh sách URL")
                : (isAlbumMode
                  ? (t["tools.video.tiktok.labels.albumInput"] || "Picture/Album URL")
                  : (t["tools.video.tiktok.labels.videoInput"] || "Video URL"))}
            </Label>
            {isChannelMode ? (
              <Input
                placeholder={t["tools.video.tiktok.placeholders.channel"] || "https://www.youtube.com/@channel hoặc https://www.tiktok.com/@username"}
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
            ) : (
              <Textarea
                placeholder={isAlbumMode
                  ? (t["tools.video.tiktok.placeholders.album"] || "Paste one TikTok/Douyin album link")
                  : (t["tools.video.tiktok.placeholders.video"] || "Paste one video link")}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                rows={3}
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Button onClick={preview} disabled={!canPreview} variant="outline" size="lg">
              {isPreviewing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t["tools.video.tiktok.buttons.previewing"] || "Previewing..."}
                </>
              ) : (
                t["tools.video.tiktok.buttons.preview"] || "Preview"
              )}
            </Button>

            <Button onClick={submit} disabled={!canSubmit} size="lg">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t["tools.video.tiktok.buttons.submitting"] || "Submitting..."}
                </>
              ) : (
                t["tools.video.tiktok.buttons.start"] || "Start Download"
              )}
            </Button>
          </div>

          <Button type="button" variant="outline" onClick={() => openDownloadFolder()} disabled={isOpeningFolder}>
            {isOpeningFolder ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t["tools.video.tiktok.buttons.openingFolder"] || "Opening..."}
              </>
            ) : (
              <>
                <FolderOpen className="mr-2 h-4 w-4" />
                {t["tools.video.tiktok.buttons.openFolder"] || "Open Folder"}
              </>
            )}
          </Button>

          {previewError && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {previewError}
            </div>
          )}

          {!isChannelMode && singlePreview && (
            <div className="space-y-3 rounded-lg border p-4">
              <div className="text-sm">
                <span className="font-medium">{t["tools.video.tiktok.preview.detectedId"] || "Detected ID"}:</span>{" "}
                {singlePreview.id || (t["tools.video.tiktok.preview.notFound"] || "Not found")}
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-medium">{t["tools.video.tiktok.preview.mediaType"] || "Media Type"}:</span>{" "}
                {singlePreview.mediaKind === "album"
                  ? (t["tools.video.tiktok.preview.album"] || "Album")
                  : (t["tools.video.tiktok.preview.video"] || "Video")}
              </div>

              {singlePreview.embedUrl ? (
                <div className="overflow-hidden rounded-md border">
                  <iframe
                    src={singlePreview.embedUrl}
                    className="h-[520px] w-full"
                    allow="encrypted-media"
                    title="TikTok Preview"
                  />
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  {t["tools.video.tiktok.preview.noEmbed"] || "Preview embed is unavailable for this input, but detected ID can still be submitted."}
                </div>
              )}
            </div>
          )}

          {previewData && (
            <div className="space-y-3 rounded-lg border p-4">
              <div className="text-sm">
                <span className="font-medium">{t["tools.video.tiktok.preview.secUserId"] || "sec_user_id"}:</span> {previewData.sec_user_id}
              </div>
              <div className="text-sm text-muted-foreground">
                {t["tools.video.tiktok.preview.total"] || "Total preview items"}: {previewData.total}
              </div>

              {previewData.items?.length ? (
                <div className={isChannelMode ? "max-h-[420px] overflow-y-auto pr-1" : ""}>
                  <div className={isChannelMode ? "grid grid-cols-2 gap-2 md:grid-cols-3" : "grid grid-cols-1 gap-3 md:grid-cols-2"}>
                  {previewData.items.map((item) => (
                    <div key={item.id} className="rounded-md border p-2">
                      {item.preview ? (
                        <img src={item.preview} alt={item.id} className={isChannelMode ? "h-20 w-full rounded object-cover" : "h-36 w-full rounded object-cover"} />
                      ) : null}
                      {!isChannelMode ? (
                        <div className="mt-2 text-xs text-muted-foreground">{item.id}</div>
                      ) : null}
                      <div className="line-clamp-2 text-sm">{item.desc || "-"}</div>
                    </div>
                  ))}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  {t["tools.video.tiktok.preview.empty"] || "No preview items found."}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          {job && (
            <div className="space-y-3 rounded-lg border p-4">
              <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                <div><span className="font-medium">{t["tools.video.tiktok.job.id"] || "Job"}:</span> {job.id}</div>
                <div><span className="font-medium">{t["tools.video.tiktok.job.status"] || "Status"}:</span> {statusText}</div>
                <div><span className="font-medium">{t["tools.video.tiktok.job.progress"] || "Progress"}:</span> {job.progress}%</div>
                <div><span className="font-medium">{t["tools.video.tiktok.job.task"] || "Task"}:</span> {job.task}</div>
              </div>

              {job.message && (
                <div className="text-sm text-muted-foreground">{job.message}</div>
              )}

              {job.error && (
                <div className="text-sm text-destructive">{job.error}</div>
              )}

              {job.result?.download_dir && (
                <div className="space-y-2 text-sm">
                  <div className="break-all">
                    <span className="font-medium">{t["tools.video.tiktok.job.downloadDir"] || "Download Folder"}:</span> {job.result.download_dir}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openDownloadFolder(job.result?.download_dir || "")}
                    disabled={isOpeningFolder}
                  >
                    {isOpeningFolder ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t["tools.video.tiktok.buttons.openingFolder"] || "Opening..."}
                      </>
                    ) : (
                      <>
                        <FolderOpen className="mr-2 h-4 w-4" />
                        {t["tools.video.tiktok.buttons.openFolder"] || "Open Folder"}
                      </>
                    )}
                  </Button>
                </div>
              )}

              {job.result?.new_files && job.result.new_files.length > 0 && (
                <div className="space-y-1 text-sm">
                  <div className="font-medium">{t["tools.video.tiktok.job.newFiles"] || "New Files"}:</div>
                  <ul className="list-disc pl-5">
                    {job.result.new_files.map((file) => (
                      <li key={file}>{file}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
