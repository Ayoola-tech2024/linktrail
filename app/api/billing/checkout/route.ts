import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, isValidUuid } from "@/lib/auth";
import { getAppOrigin } from "@/lib/env";
import { PLANS, type PlanId } from "@/lib/plans";

const CheckoutSchema = z.object({
  plan: z.enum(["creator", "pro", "agency"]),
  currency: z.enum(["NGN", "USD"]).default("NGN"),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isValidUuid(session.userId)) {
    return NextResponse.json(
      { error: "Billing requires a standard workspace account." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid checkout request" },
      { status: 400 }
    );
  }

  const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
  if (!paystackSecret) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Paystack billing is not configured yet. Add PAYSTACK_SECRET_KEY to your environment variables to enable live checkout.",
      },
      { status: 503 }
    );
  }

  const planDef = PLANS[parsed.data.plan as PlanId];
  const amountMinor =
    parsed.data.currency === "NGN"
      ? planDef.priceNgn * 100
      : planDef.priceUsd * 100;

  const callbackUrl = `${getAppOrigin()}/dashboard?tab=settings&billing=success`;

  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: session.email ?? `${session.userId}@truetraffic.local`,
        amount: amountMinor,
        currency: parsed.data.currency,
        callback_url: callbackUrl,
        metadata: {
          owner_user_id: session.userId,
          plan: planDef.id,
        },
      }),
    });

    const data = (await res.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    };

    if (!res.ok || !data.status || !data.data?.authorization_url) {
      return NextResponse.json(
        { error: data.message ?? "Failed to initialize Paystack checkout" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      configured: true,
      authorization_url: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Paystack request failed" },
      { status: 502 }
    );
  }
}
