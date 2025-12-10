import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const bucket = process.env.S3_BUCKET;
const region = process.env.S3_REGION || "auto";
const endpoint = process.env.S3_ENDPOINT;
const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

function assertEnv() {
  if (!bucket) throw new Error("Missing S3_BUCKET env");
  if (!accessKeyId || !secretAccessKey) throw new Error("Missing S3 credentials env");
}

function getS3Client() {
  assertEnv();
  return new S3Client({
    region,
    endpoint,
    forcePathStyle: !!endpoint,
    credentials: {
      accessKeyId: accessKeyId!,
      secretAccessKey: secretAccessKey!,
    },
  });
}

export async function createPresignedUpload(key: string, contentType: string | undefined, expiresInSeconds = 900) {
  const client = getS3Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  const url = await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
  return { uploadUrl: url };
}

export async function getFileFromStorage(key: string, maxBytes = 8192): Promise<Buffer> {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    Range: `bytes=0-${maxBytes - 1}`,
  });

  const response = await client.send(command);
  if (!response.Body) throw new Error("No file body returned");

  // Convert stream to buffer
  const chunks: Uint8Array[] = [];
  for await (const chunk of response.Body as any) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function verifyMimeType(buffer: Buffer): Promise<string> {
  // Dynamic import for ESM-only module
  const { fileTypeFromBuffer } = await import("file-type");
  const fileType = await fileTypeFromBuffer(buffer);
  return fileType?.mime || "application/octet-stream";
}

export async function createPresignedDownload(key: string, expiresInSeconds = 900) {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  const url = await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
  return { downloadUrl: url };
}
