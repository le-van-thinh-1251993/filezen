import { prisma } from "./prisma";

export interface AuditLogInput {
  userId: string | null;
  action: string;
  resourceId?: string | null;
  metadata?: Record<string, any> | null;
}

export async function logAudit(input: AuditLogInput) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        resourceId: input.resourceId || null,
        metadata: input.metadata ? input.metadata : undefined,
      },
    });
  } catch (err) {
    console.error("Audit log error", err);
    // Don't throw - audit logging should not block the main operation
  }
}
