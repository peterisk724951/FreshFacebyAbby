"use client";

import { useState } from "react";
import {
  LEGAL,
  PHOTO_CONSENT_OPTIONS,
  firstName,
  stepsFor,
  type Answers,
  type Field,
  type IntakeKind,
  type PhotoConsent,
} from "@/lib/intake-form";

const INPUT_CLASS =
  "w-full bg-transparent border-b border-outline py-3 font-body text-base md:text-lg font-light focus:outline-none focus:border-on-surface transition-colors";
const LABEL_CLASS =
  "font-label text-[10px] md:text-xs uppercase tracking-widest text-primary block mb-2";
const BUTTON_PRIMARY =
  "bg-on-surface text-surface px-8 py-4 text-xs md:text-sm uppercase tracking-[0.2em] hover:bg-primary transition-all duration-300 disabled:opacity-50";
const BUTTON_SECONDARY =
  "border border-outline text-on-surface px-8 py-4 text-xs md:text-sm uppercase tracking-[0.2em] hover:border-on-surface transition-colors duration-300";

function Check({ on }: { on: boolean }) {
  return (
    <span
      className={`w-5 h-5 border flex-shrink-0 flex items-center justify-center transition-colors ${
        on ? "bg-on-surface border-on-surface" : "border-outline"
      }`}
      aria-hidden="true"
    >
      {on && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
          <path d="M5 12l5 5L20 7" />
        </svg>
      )}
    </span>
  );
}

function OptionButton({
  on,
  onClick,
  children,
  role = "checkbox",
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  role?: "checkbox" | "radio";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      className={`flex items-center gap-3 p-4 text-left transition-colors duration-300 ${
        on ? "bg-secondary-container" : "bg-surface-container-low hover:bg-surface-container"
      }`}
    >
      <Check on={on} />
      <span className="font-body text-sm font-light text-on-surface leading-snug">{children}</span>
    </button>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
}) {
  const label = field.label ? (
    <label className={LABEL_CLASS} htmlFor={field.id}>
      {field.label}
      {field.required && <span aria-hidden="true"> *</span>}
      {field.hint && (
        <span className="normal-case tracking-normal font-headline italic text-on-surface-variant ml-2">
          {field.hint}
        </span>
      )}
    </label>
  ) : null;

  switch (field.type) {
    case "checkboxes": {
      const picked = Array.isArray(value) ? value : [];
      return (
        <div>
          {label}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-outline-variant/20" role="group">
            {(field.options ?? []).map((opt) => {
              const on = picked.includes(opt);
              return (
                <OptionButton
                  key={opt}
                  on={on}
                  onClick={() =>
                    onChange(on ? picked.filter((p) => p !== opt) : [...picked, opt])
                  }
                >
                  {opt}
                </OptionButton>
              );
            })}
          </div>
        </div>
      );
    }
    case "radio": {
      const current = typeof value === "string" ? value : "";
      return (
        <div>
          {label}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-outline-variant/20" role="radiogroup">
            {(field.options ?? []).map((opt) => (
              <OptionButton key={opt} role="radio" on={current === opt} onClick={() => onChange(opt)}>
                {opt}
              </OptionButton>
            ))}
          </div>
        </div>
      );
    }
    case "yesno": {
      const current = typeof value === "string" ? value : "";
      return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 py-3 border-b border-outline-variant/40">
          <p className="font-body text-sm md:text-base font-light flex-1 leading-snug">{field.label}</p>
          <div className="flex gap-px bg-outline-variant/20 flex-shrink-0" role="radiogroup" aria-label={field.label}>
            {["Yes", "No"].map((opt) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={current === opt}
                onClick={() => onChange(current === opt ? "" : opt)}
                className={`px-6 py-2.5 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                  current === opt
                    ? "bg-on-surface text-surface"
                    : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      );
    }
    case "textarea":
      return (
        <div>
          {label}
          <textarea
            id={field.id}
            name={field.id}
            rows={3}
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={`${INPUT_CLASS} resize-none`}
          />
        </div>
      );
    default:
      return (
        <div>
          {label}
          <input
            id={field.id}
            name={field.id}
            type={field.type}
            value={typeof value === "string" ? value : ""}
            placeholder={field.placeholder}
            required={field.required}
            autoComplete={
              field.id === "name"
                ? "name"
                : field.id === "email"
                  ? "email"
                  : field.id === "phone"
                    ? "tel"
                    : field.id === "dob"
                      ? "bday"
                      : field.id === "address"
                        ? "street-address"
                        : field.id === "zip"
                          ? "postal-code"
                          : undefined
            }
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      );
  }
}

function LegalText({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-body text-sm md:text-base font-light leading-relaxed text-on-surface">
      {children}
    </p>
  );
}

function SectionTitle({ title, note }: { title: string; note?: string }) {
  return (
    <h2 className="font-label text-[10px] md:text-xs uppercase tracking-[0.24em] text-on-surface-variant border-b border-outline-variant/60 pb-2 mb-6">
      {title}
      {note && (
        <span className="normal-case tracking-normal font-headline italic text-on-surface-variant ml-2">
          {note}
        </span>
      )}
    </h2>
  );
}

export function IntakeForm({ kind }: { kind: IntakeKind }) {
  const steps = stepsFor(kind);
  const totalSteps = steps.length + 1; // last step: agreements / signature
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [photoConsent, setPhotoConsent] = useState<PhotoConsent | null>(null);
  const [cancellationAck, setCancellationAck] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [signatureAgree, setSignatureAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const isLast = stepIndex === steps.length;
  const step = isLast ? null : steps[stepIndex];
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  function setAnswer(id: string, v: string | string[]) {
    setAnswers((prev) => ({ ...prev, [id]: v }));
  }

  function goTo(index: number) {
    setError(null);
    setStepIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function validateStep(): string | null {
    if (!step) return null;
    for (const group of step.groups) {
      for (const field of group.fields) {
        if (!field.required) continue;
        const v = answers[field.id];
        if (typeof v !== "string" || !v.trim()) return `Please fill in ${field.label.toLowerCase()}.`;
        if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) {
          return "Please check your email address.";
        }
      }
    }
    return null;
  }

  function next() {
    const problem = validateStep();
    if (problem) {
      setError(problem);
      return;
    }
    goTo(stepIndex + 1);
  }

  async function submit() {
    if (kind === "new" && !cancellationAck) {
      setError("Please confirm you have read the cancellation policy.");
      return;
    }
    if (kind === "new" && !photoConsent) {
      setError("Please choose one photo option.");
      return;
    }
    if (!signatureName.trim()) {
      setError("Please type your full name as your signature.");
      return;
    }
    if (!signatureAgree) {
      setError("Please confirm that your typed name is your signature.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          answers,
          photo_consent: photoConsent,
          cancellation_ack: cancellationAck,
          signature_name: signatureName.trim(),
          signature_agree: signatureAgree,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    const name = firstName(typeof answers.name === "string" ? answers.name : signatureName);
    return (
      <div className="py-10 md:py-20 text-center max-w-xl mx-auto">
        <span className="font-label text-xs uppercase tracking-[0.4em] text-primary mb-6 block">
          All done
        </span>
        <h1 className="font-headline text-4xl md:text-6xl font-light tracking-tighter mb-6">
          Thank you{name ? `, ${name}` : ""}.
        </h1>
        <p className="font-headline text-2xl italic text-on-surface-variant mb-10">
          You&apos;re all set, see you soon.
        </p>
        <p className="font-body text-base font-light leading-relaxed text-on-surface-variant">
          Abby will go over this with you at your visit.
        </p>
        <div className="mt-10 pt-8 border-t border-outline-variant/40">
          <p className="font-label text-[10px] uppercase tracking-widest text-primary mb-3">
            Fresh Face by Abby
          </p>
          <p className="font-body text-base font-light leading-relaxed">
            24300 US 290 Frontage Rd, Suite 211
            <br />
            Cypress, TX 77429
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-10 md:mb-14">
        <div className="flex items-baseline justify-between mb-3">
          <span className="font-label text-[10px] uppercase tracking-widest text-primary">
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <span className="font-headline text-lg italic text-on-surface-variant">
            {isLast ? (kind === "new" ? "Agreements" : "Signature") : step?.title}
          </span>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 transition-colors duration-500 ${
                i <= stepIndex ? "bg-on-surface" : "bg-outline-variant/40"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Step content */}
      {step && (
        <div className="space-y-12">
          {step.groups.map((group) => (
            <section key={group.title + group.fields[0]?.id}>
              <SectionTitle title={group.title} note={group.titleNote} />
              {group.intro && (
                <p className="font-body text-sm md:text-base font-light mb-5">{group.intro}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
                {group.fields.map((field) => (
                  <div key={field.id} className={field.half ? "" : "sm:col-span-2"}>
                    <FieldInput
                      field={field}
                      value={answers[field.id]}
                      onChange={(v) => setAnswer(field.id, v)}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {isLast && kind === "new" && (
        <div className="space-y-12">
          <section>
            <SectionTitle title="Treatment consent" />
            <LegalText>{LEGAL.consent}</LegalText>
          </section>

          <section>
            <SectionTitle title="Cancellation policy" />
            <LegalText>{LEGAL.cancellation}</LegalText>
            <button
              type="button"
              role="checkbox"
              aria-checked={cancellationAck}
              onClick={() => setCancellationAck(!cancellationAck)}
              className={`mt-5 w-full flex items-start gap-3 p-4 text-left border transition-colors ${
                cancellationAck ? "border-on-surface bg-secondary-container/50" : "border-outline-variant"
              }`}
            >
              <span className="mt-0.5">
                <Check on={cancellationAck} />
              </span>
              <span className="font-body text-sm font-light leading-snug">
                {LEGAL.cancellationAck} <span aria-hidden="true">*</span>
              </span>
            </button>
          </section>

          <section>
            <SectionTitle title="Photo and video consent" note="(choose one)" />
            <LegalText>{LEGAL.photo}</LegalText>
            <div className="mt-5 space-y-2" role="radiogroup" aria-label="Photo and video consent">
              {PHOTO_CONSENT_OPTIONS.map((opt) => {
                const on = photoConsent === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPhotoConsent(opt.value)}
                    className={`w-full flex items-start gap-3 p-4 text-left border transition-colors ${
                      on ? "border-on-surface bg-secondary-container/50" : "border-outline-variant"
                    }`}
                  >
                    <span className="mt-0.5">
                      <Check on={on} />
                    </span>
                    <span className="font-body text-sm font-light leading-snug">
                      <span className="font-headline italic text-base">{opt.title}</span> {opt.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <SectionTitle title="Signature" />
            <LegalText>
              {LEGAL.signature}{" "}
              <span className="font-headline italic">{LEGAL.signatureMinor}</span>
            </LegalText>
            <SignatureFields
              name={signatureName}
              onName={setSignatureName}
              agree={signatureAgree}
              onAgree={setSignatureAgree}
              today={today}
            />
          </section>

          <div className="bg-surface-container-low p-6">
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant block mb-1">
              Thank you
            </span>
            <p className="font-headline text-xl italic">{LEGAL.thanks}</p>
          </div>
        </div>
      )}

      {isLast && kind === "update" && (
        <div className="space-y-12">
          <section>
            <SectionTitle title="Signature" />
            <LegalText>{LEGAL.updateSignature}</LegalText>
            <SignatureFields
              name={signatureName}
              onName={setSignatureName}
              agree={signatureAgree}
              onAgree={setSignatureAgree}
              today={today}
            />
          </section>
        </div>
      )}

      {error && (
        <p className="mt-8 font-body text-sm text-error" role="alert">
          {error}
        </p>
      )}

      {/* Navigation */}
      <div className="mt-12 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        {stepIndex > 0 ? (
          <button type="button" onClick={() => goTo(stepIndex - 1)} className={BUTTON_SECONDARY}>
            Back
          </button>
        ) : (
          <span />
        )}
        {isLast ? (
          <button type="button" onClick={submit} disabled={submitting} className={BUTTON_PRIMARY}>
            {submitting ? "Sending..." : "Sign and submit"}
          </button>
        ) : (
          <button type="button" onClick={next} className={BUTTON_PRIMARY}>
            Continue
          </button>
        )}
      </div>
    </div>
  );
}

function SignatureFields({
  name,
  onName,
  agree,
  onAgree,
  today,
}: {
  name: string;
  onName: (v: string) => void;
  agree: boolean;
  onAgree: (v: boolean) => void;
  today: string;
}) {
  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-6">
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS} htmlFor="signature_name">
            Type your full name as your signature <span aria-hidden="true">*</span>
          </label>
          <input
            id="signature_name"
            name="signature_name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => onName(e.target.value)}
            className={`${INPUT_CLASS} font-headline italic text-2xl`}
          />
        </div>
        <div>
          <span className={LABEL_CLASS}>Date</span>
          <p className="font-body text-base md:text-lg font-light py-3 border-b border-outline-variant/40">
            {today}
          </p>
        </div>
      </div>
      <button
        type="button"
        role="checkbox"
        aria-checked={agree}
        onClick={() => onAgree(!agree)}
        className={`w-full flex items-start gap-3 p-4 text-left border transition-colors ${
          agree ? "border-on-surface bg-secondary-container/50" : "border-outline-variant"
        }`}
      >
        <span className="mt-0.5">
          <Check on={agree} />
        </span>
        <span className="font-body text-sm font-light leading-snug">
          {LEGAL.signatureAgree} <span aria-hidden="true">*</span>
        </span>
      </button>
    </div>
  );
}
