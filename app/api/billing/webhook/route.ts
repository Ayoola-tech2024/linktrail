import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyPaystackSignature } from "@/lib/plans";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: {
    event?: string;
    data?: {
      metadata?: { owner_user_id?: string; plan?: string };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (payload.event === "charge.success") {
    const ownerUserId = payload.data?.metadata?.owner_user_id;
    const plan = payload.data?.metadata?.plan;
    if (
      ownerUserId &&
      (plan === "creator" || plan === "pro" || plan === "agency")
    ) {
      const sql = getDb();
      await sql`
        insert into public.workspace_settings (owner_user_id, plan, updated_at)
        values (${ownerUserId}::uuid, ${plan}, now())
        on conflict (owner_user_id)
        do update set plan = ${plan}, updated_at = now()
      `;
    }
  }

  return NextResponse.json({ received: true });
}
