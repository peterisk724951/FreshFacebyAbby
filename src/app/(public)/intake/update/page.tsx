import type { Metadata } from "next";
import Link from "next/link";
import { IntakeForm } from "@/components/intake/intake-form";

export const metadata: Metadata = {
  title: "Quick Update | Fresh Face by Abby",
  description: "Returning clients: let Abby know anything that changed since your last visit.",
  robots: { index: false, follow: false },
};

export default function IntakeUpdatePage() {
  return (
    <main>
      <section className="py-16 md:py-28 px-6 md:px-24 bg-surface">
        <div className="max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="font-label text-xs uppercase tracking-[0.4em] text-primary mb-4 block">
            Returning client
          </span>
          <h1 className="font-headline text-4xl md:text-6xl font-light tracking-tighter">
            Quick update
          </h1>
          <p className="font-headline text-2xl italic text-on-surface-variant mt-3">
            anything change since your last visit?
          </p>
          <p className="font-body text-base md:text-lg text-on-surface-variant font-light mt-5 max-w-xl">
            Save time at your visit by filling this out now, or we can do it together on paper
            when you arrive.
          </p>
          <p className="font-body text-sm text-on-surface-variant font-light mt-3">
            First visit?{" "}
            <Link href="/intake" className="underline underline-offset-4 hover:text-on-surface">
              Fill out the new client form.
            </Link>
          </p>
        </div>
        <IntakeForm kind="update" />
      </section>
    </main>
  );
}
