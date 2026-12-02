"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  LEGAL,
  PHOTO_CONSENT_LABELS,
  stepsFor,
  type Answers,
  type Field,
  type IntakeKind,
  type PhotoConsent,
} from "@/lib/intake-form";

interface Intake {
  id: string;
  created_at: string;
  kind: IntakeKind;
  client_name: string;
  email: string | null;
  phone: string | null;
  dob: string | null;
  answers: Answers;
  photo_consent: PhotoConsent | null;
  cancellation_ack: boolean;
  signature_name: string;
  signed_at: string;
  ip: string | null;
  user_agent: string | null;
  customer_id: string | null;
  customers: { id: string; first_name: string | null; last_name: string | null; email: string } | null;
}

function fmt(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function AnswerValue({ field, value }: { field: Field; value: string | string[] | undefined }) {
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
    return <span className="text-outline-variant">—</span>;
  }
  if (Array.isArray(value)) {
    return (
      <span className="flex flex-wrap gap-1.5">
        {value.map((v) => (
          <span key={v} className="px-2 py-0.5 bg-surface-container text-xs print:border print:border-outline-variant">
            {v}
          </span>
        ))}
      </span>
    );
  }
  if (field.type === "date") {
    return <>{new Date(value + "T00:00:00").toLocaleDateString("en-US")}</>;
  }
  return <span className="whitespace-pre-wrap">{value}</span>;
}

export default function IntakeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [intake, setIntake] = useState<Intake | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/intakes/${id}`)
      .then((r) => {
        if (r.status === 401) {
          router.push("/admin/login");
          return null;
        }
        if (!r.ok) throw new Error("failed");
        return r.json();
      })
      .then((data) => {
        if (data) setIntake(data);
      })
      .catch(() => setFailed(true));
  }, [id, router]);

  if (failed) {
    return <p className="font-body text-sm text-error">Couldn&apos;t load this intake.</p>;
  }
  if (!intake) {
    return <p className="font-body text-sm text-on-surface-variant">Loading...</p>;
  }

  const steps = stepsFor(intake.kind);
  const customerName = intake.customers
    ? [intake.customers.first_name, intake.customers.last_name].filter(Boolean).join(" ") ||
      intake.customers.email
    : null;

  return (
    <div className="print:text-[11px]">
      {/* Toolbar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 print:hidden">
        <Link
          href="/admin/intakes"
          className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
        >
          ← All intakes
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="bg-on-surface text-surface px-6 py-3 text-xs uppercase tracking-[0.2em] hover:bg-primary transition-colors"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Header */}
      <div className="mb-10 print:mb-6">
        <span className="font-label text-[10px] uppercase tracking-widest text-primary block mb-3">
          {intake.kind === "new" ? "New client intake" : "Returning client · Quick update"}
        </span>
        <h1 className="font-headline text-3xl md:text-5xl font-light tracking-tighter print:text-3xl">
          {intake.client_name}
        </h1>
        <dl className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3 font-body text-sm font-light">
          <div>
            <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Email</dt>
            <dd className="break-all">{intake.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Phone</dt>
            <dd>{intake.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Submitted</dt>
            <dd>{fmt(intake.created_at)}</dd>
          </div>
          <div>
            <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Customer file</dt>
            <dd>
              {intake.customers ? (
                <Link href={`/admin/customers/${intake.customers.id}`} className="underline underline-offset-4">
                  {customerName}
                </Link>
              ) : (
                "Not linked"
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Answers */}
      <div className="space-y-10 print:space-y-5">
        {steps.map((step) =>
          step.groups.map((group) => (
            <section key={step.id + group.title} className="break-inside-avoid">
              <h2 className="font-label text-[10px] uppercase tracking-[0.24em] text-on-surface-variant border-b border-outline-variant/60 pb-2 mb-4">
                {group.title}
                {group.titleNote && (
                  <span className="normal-case tracking-normal font-headline italic ml-2">{group.titleNote}</span>
                )}
              </h2>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 font-body text-sm font-light print:grid-cols-2">
                {group.fields.map((field) => (
                  <div key={field.id} className={field.type === "checkboxes" || field.type === "textarea" ? "md:col-span-2" : ""}>
                    <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                      {field.label || group.intro || group.title}
                    </dt>
                    <dd className="mt-0.5">
                      <AnswerValue field={field} value={intake.answers?.[field.id]} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))
        )}

        {/* Agreements */}
        <section className="break-inside-avoid">
          <h2 className="font-label text-[10px] uppercase tracking-[0.24em] text-on-surface-variant border-b border-outline-variant/60 pb-2 mb-4">
            {intake.kind === "new" ? "Agreements" : "Signature"}
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 font-body text-sm font-light print:grid-cols-2">
            {intake.kind === "new" && (
              <>
                <div>
                  <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Cancellation policy</dt>
                  <dd>{intake.cancellation_ack ? "Acknowledged" : "Not acknowledged"}</dd>
                </div>
                <div>
                  <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Photo and video consent</dt>
                  <dd>{intake.photo_consent ? PHOTO_CONSENT_LABELS[intake.photo_consent] : "—"}</dd>
                </div>
              </>
            )}
            <div>
              <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">E-signature (typed name)</dt>
              <dd className="font-headline italic text-xl">{intake.signature_name}</dd>
            </div>
            <div>
              <dt className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Signed</dt>
              <dd>{fmt(intake.signed_at)}</dd>
            </div>
            <div className="md:col-span-2 text-xs text-on-surface-variant">
              <dt className="font-label text-[10px] uppercase tracking-widest">Record</dt>
              <dd className="break-all">
                IP {intake.ip ?? "unknown"} · {intake.user_agent ?? "unknown device"}
              </dd>
            </div>
          </dl>
          <p className="mt-4 font-body text-xs text-on-surface-variant leading-relaxed hidden print:block">
            {intake.kind === "new" ? LEGAL.consent : LEGAL.updateSignature}
          </p>
        </section>
      </div>
    </div>
  );
}
