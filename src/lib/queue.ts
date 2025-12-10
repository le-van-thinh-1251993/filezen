import { createClient } from "redis";

let redisClient: ReturnType<typeof createClient> | null = null;

export async function getRedisClient() {
  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    redisClient = createClient({ url: redisUrl });

    redisClient.on("error", (err) => {
      console.error("Redis Client Error", err);
    });

    await redisClient.connect();
  }
  return redisClient;
}

export interface JobPayload {
  jobId: string;
  fileId: string;
  tool: string;
  params: Record<string, any>;
  priority: "high" | "low";
}

export async function enqueueJob(payload: JobPayload) {
  const client = await getRedisClient();
  const queueName = payload.priority === "high" ? "jobs:high" : "jobs:low";

  // Add job to queue with timestamp
  await client.rPush(
    queueName,
    JSON.stringify({
      ...payload,
      enqueuedAt: new Date().toISOString(),
    })
  );
}

export async function dequeueJob(priority: "high" | "low" = "high"): Promise<JobPayload | null> {
  const client = await getRedisClient();

  // Try high priority first, then low
  const queues = priority === "high" ? ["jobs:high", "jobs:low"] : ["jobs:low"];

  for (const queueName of queues) {
    const item = await client.lPop(queueName);
    if (item) {
      return JSON.parse(item);
    }
  }

  return null;
}

export async function getQueueLength(priority?: "high" | "low"): Promise<number> {
  const client = await getRedisClient();

  if (priority) {
    const queueName = priority === "high" ? "jobs:high" : "jobs:low";
    return await client.lLen(queueName);
  }

  const highLen = await client.lLen("jobs:high");
  const lowLen = await client.lLen("jobs:low");
  return highLen + lowLen;
}
