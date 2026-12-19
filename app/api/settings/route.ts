import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isValidUuid } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getWorkspaceNotificationSettings,
  sendTestAlert,
  type WorkspaceNotificationSettings,
} from "@/lib/notify";
import { checkRateLimit } from "@/lib/rate-limit";

const DISCORD_WEBHOOK_REGEX =
  /^https:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+(?:\?.*)?$/;

const DiscordWebhookSchema = z
  .string()
  .trim()
  .max(512, "Discord webhook URL is too long")
  .refine(
    (val) => val === "" || DISCORD_WEBHOOK_REGEX.test(val),
    {
      message:
        "Discord webhook URL must start with https://discord.com/api/webhooks/ or https://discordapp.com/api/webhooks/",
    }
  )
  .transform((val) => (val === "" ? null : val));

const UpdateSettingsSchema = z.object({
  telegram_chat_id: z
    .string()
    .trim()
    .max(64, "Telegram chat ID is too long")
    .nullable()
    .optional()
    .transform((val) => (val === "" ? null : val)),
  discord_webhook_url: DiscordWebhookSchema.nullable().optional(),
  alert_mode: z.enum(["verified", "conversions", "all", "off"]).optional(),
  min_human_score: z.number().int().min(0).max(100).optional(),
  ignore_datacenter_alerts: z.boolean().optional(),
  quiet_hours_start: z.number().int().min(0).max(23).nullable().optional(),
  quiet_hours_end: z.number().int().min(0).max(23).nullable().optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  digest_enabled: z.boolean().optional(),
});

function buildDefaultSettings(ownerUserId: string): WorkspaceNotificationSettings {
  return {
    ownerUserId,
    telegramChatId: null,
    discordWebhookUrl: null,
    alertMode: "verified",
    minHumanScore: 30,
    ignoreDatacenterAlerts: true,
    quietHoursStart: null,
    quietHoursEnd: null,
    timezone: "UTC",
    digestEnabled: false,
    plan: "free",
  };
}

function isMissingTableError(err: unknown): boolean {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code?: unknown }).code) === "42P01";
  }
  return false;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isValidUuid(session.userId)) {
    return NextResponse.json({
      settings: buildDefaultSettings(session.userId),
      notice:
        "Workspace notification settings require a standard UUID workspace account.",
    });
  }

  const settings = await getWorkspaceNotificationSettings(session.userId);
  return NextResponse.json({
    settings: settings ?? buildDefaultSettings(session.userId),
  });
}

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isValidUuid(session.userId)) {
    return NextResponse.json(
      {
        error:
          "Workspace notification settings require a standard UUID workspace account.",
      },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const parsed = UpdateSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid settings payload",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const current =
    (await getWorkspaceNotificationSettings(session.userId)) ??
    buildDefaultSettings(session.userId);
  const d = parsed.data;

  const next = {
    telegramChatId:
      d.telegram_chat_id !== undefined
        ? d.telegram_chat_id
        : current.telegramChatId,
    discordWebhookUrl:
      d.discord_webhook_url !== undefined
        ? d.discord_webhook_url
        : current.discordWebhookUrl,
    alertMode: d.alert_mode ?? current.alertMode,
    minHumanScore: d.min_human_score ?? current.minHumanScore,
    ignoreDatacenterAlerts:
      d.ignore_datacenter_alerts ?? current.ignoreDatacenterAlerts,
    quietHoursStart:
      d.quiet_hours_start !== undefined
        ? d.quiet_hours_start
        : current.quietHoursStart,
    quietHoursEnd:
      d.quiet_hours_end !== undefined
        ? d.quiet_hours_end
        : current.quietHoursEnd,
    timezone: d.timezone ?? current.timezone,
    digestEnabled: d.digest_enabled ?? current.digestEnabled,
  };

  try {
    const sql = getDb();
    await sql`
      insert into public.workspace_settings (
        owner_user_id,
        telegram_chat_id,
        discord_webhook_url,
        alert_mode,
        min_human_score,
        ignore_datacenter_alerts,
        quiet_hours_start,
        quiet_hours_end,
        timezone,
        digest_enabled,
        updated_at
      )
      values (
        ${session.userId},
        ${next.telegramChatId},
        ${next.discordWebhookUrl},
        ${next.alertMode},
        ${next.minHumanScore},
        ${next.ignoreDatacenterAlerts},
        ${next.quietHoursStart},
        ${next.quietHoursEnd},
        ${next.timezone},
        ${next.digestEnabled},
        now()
      )
      on conflict (owner_user_id) do update set
        telegram_chat_id = excluded.telegram_chat_id,
        discord_webhook_url = excluded.discord_webhook_url,
        alert_mode = excluded.alert_mode,
        min_human_score = excluded.min_human_score,
        ignore_datacenter_alerts = excluded.ignore_datacenter_alerts,
        quiet_hours_start = excluded.quiet_hours_start,
        quiet_hours_end = excluded.quiet_hours_end,
        timezone = excluded.timezone,
        digest_enabled = excluded.digest_enabled,
        updated_at = now()
    `;

    const updated = await getWorkspaceNotificationSettings(session.userId);
    return NextResponse.json({
      settings: updated ?? { ...current, ...next },
    });
  } catch (err) {
    if (isMissingTableError(err)) {
      return NextResponse.json(
        {
          error:
            "workspace_settings table has not been migrated yet. Run the schema migration first.",
          migrationRequired: true,
        },
        { status: 503 }
      );
    }
    console.error("Failed to save workspace settings:", err);
    return NextResponse.json(
      { error: "Failed to save workspace settings" },
      { status: 500 }
    );
  }
}

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`settings-test:${session.userId}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many test alerts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const settings = isValidUuid(session.userId)
    ? ((await getWorkspaceNotificationSettings(session.userId)) ??
      buildDefaultSettings(session.userId))
    : buildDefaultSettings(session.userId);

  const result = await sendTestAlert(settings);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || "Failed to send test alert." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
