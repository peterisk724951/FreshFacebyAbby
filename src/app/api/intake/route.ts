import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  stepsFor,
  type Answers,
  type IntakeKind,
  type PhotoConsent,
} from "@/lib/intake-form";

// Public submit endpoint for /intake and /intake/update.
// Writes go through the service role (the table has RLS on and no anon policies).

const MAX_TEXT = 4000;
const PHOTO_CONSENT: PhotoConsent[] = ["share", "anonymous", "no"];

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "";
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const kind: IntakeKind = body.kind === "update" ? "update" : "new";
  const rawAnswers =
    body.answers && typeof body.answers === "object"
      ? (body.answers as Record<string, unknown>)
      : {};

  // Keep only known fields, with sane shapes and lengths.
  const answers: Answers = {};
  for (const step of stepsFor(kind)) {
    for (const group of step.groups) {
      for (const field of group.fields) {
        const v = rawAnswers[field.id];
        if (field.type === "checkboxes") {
          if (Array.isArray(v)) {
            const allowed = new Set(field.options ?? []);
            const picked = v.filter(
              (o): o is string => typeof o === "string" && allowed.has(o)
            );
            if (picked.length) answers[field.id] = picked;
          }
        } else if (field.type === "yesno" || field.type === "radio") {
          const allowed = field.type === "yesno" ? ["Yes", "No"] : field.options ?? [];
          if (typeof v === "string" && allowed.includes(v)) answers[field.id] = v;
        } else {
          const s = clean(v);
          if (s) answers[field.id] = s;
        }
      }
    }
  }

  const clientName = clean(answers.name);
  const email = clean(answers.email).toLowerCase();
  const phone = clean(answers.phone);
  const dob = clean(answers.dob);
  const signatureName = clean(body.signature_name);
  const signatureAgree = body.signature_agree === true;
  const cancellationAck = body.cancellation_ack === true;
  const photoConsent = PHOTO_CONSENT.includes(body.photo_consent as PhotoConsent)
    ? (body.photo_consent as PhotoConsent)
    : null;

  if (!clientName) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (kind === "new" && !email) {
    return NextResponse.json({ error: "Please enter your email." }, { status: 400 });
  }
  if (kind === "new" && !cancellationAck) {
    return NextResponse.json(
      { error: "Please confirm you have read the cancellation policy." },
      { status: 400 }
    );
  }
  if (kind === "new" && !photoConsent) {
    return NextResponse.json(
      { error: "Please choose a photo consent option." },
      { status: 400 }
    );
  }
  if (!signatureName || !signatureAgree) {
    return NextResponse.json(
      { error: "Please type your full name and confirm it is your signature." },
      { status: 400 }
    );
  }

  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  // Link to an existing customer when the email matches; never required.
  let customerId: string | null = null;
  if (email) {
    const { data: customer } = await supabaseAdmin
      .from("customers")
      .select("id")
      .ilike("email", email)
      .limit(1)
      .maybeSingle();
    customerId = customer?.id ?? null;
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;
  const userAgent = req.headers.get("user-agent")?.slice(0, 500) ?? null;

  // The top-level columns are copied out of answers; answers keeps everything.
  const { error } = await supabaseAdmin.from("client_intakes").insert({
    kind,
    client_name: clientName,
    email: email || null,
    phone: phone || null,
    dob: dob || null,
    answers,
    photo_consent: kind === "new" ? photoConsent : null,
    cancellation_ack: kind === "new" ? cancellationAck : false,
    signature_name: signatureName,
    signed_at: new Date().toISOString(),
    ip,
    user_agent: userAgent,
    customer_id: customerId,
  });

  if (error) {
    console.error("intake insert failed", error.message);
    return NextResponse.json(
      { error: "We couldn't save your form. Please try again, or we'll do it together at your visit." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
