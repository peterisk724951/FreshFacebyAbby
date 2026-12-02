import type { Metadata } from "next";
import Link from "next/link";
import { IntakeForm } from "@/components/intake/intake-form";

export const metadata: Metadata = {
  title: "New Client Intake | Fresh Face by Abby",
  description: "Save time at your visit by filling out your new client form online.",
  robots: { index: false, follow: false },
};

export default function IntakePage() {
  return (
    <main>
      <section className="py-16 md:py-28 px-6 md:px-24 bg-surface">
        <div className="max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="font-label text-xs uppercase tracking-[0.4em] text-primary mb-4 block">
            New client intake
          </span>
          <h1 className="font-headline text-4xl md:text-6xl font-light tracking-tighter">
            A little about you, before we begin.
          </h1>
          <p className="font-body text-base md:text-lg text-on-surface-variant font-light mt-5 max-w-xl">
            Save time at your visit by filling this out now, or we can do it together on paper
            when you arrive.
          </p>
          <p className="font-body text-sm text-on-surface-variant font-light mt-3">
            Been here before?{" "}
            <Link href="/intake/update" className="underline underline-offset-4 hover:text-on-surface">
              Use the quick update instead.
            </Link>
          </p>
        </div>
        <IntakeForm kind="new" />
      </section>
    </main>
  );
}
