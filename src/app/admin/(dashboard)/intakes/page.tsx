"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface IntakeRow {
  id: string;
  created_at: string;
  kind: "new" | "update";
  client_name: string;
  email: string | null;
  phone: string | null;
  customer_id: string | null;
  photo_consent: string | null;
}

export default function IntakesPage() {
  const [rows, setRows] = useState<IntakeRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/admin/intakes")
      .then((r) => {
        if (r.status === 401) {
          router.push("/admin/login");
          return null;
        }
        if (!r.ok) throw new Error("failed");
        return r.json();
      })
      .then((data) => {
        if (data) setRows(data);
      })
      .catch(() => setFailed(true));
  }, [router]);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <div>
      <div className="mb-10">
        <span className="font-label text-[10px] uppercase tracking-widest text-primary block mb-3">
          Forms
        </span>
        <h1 className="font-headline text-3xl md:text-5xl font-light tracking-tighter">
          Intakes
        </h1>
        <p className="font-body text-sm text-on-surface-variant font-light mt-3">
          New client forms and returning client quick updates submitted at
          freshfacebyabby.com/intake.
        </p>
      </div>

      {failed ? (
        <p className="font-body text-sm text-error">
          Couldn&apos;t load intakes. If the client_intakes table doesn&apos;t exist yet, run
          migration 003 in Supabase.
        </p>
      ) : rows === null ? (
        <p className="font-body text-sm text-on-surface-variant">Loading...</p>
      ) : rows.length === 0 ? (
        <div className="py-16 text-center bg-surface-container-low">
          <p className="font-headline text-xl italic text-on-surface-variant">No intakes yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-px bg-outline-variant/20">
          {rows.map((row) => (
            <Link
              key={row.id}
              href={`/admin/intakes/${row.id}`}
              className="block p-6 bg-surface hover:bg-surface-container-low transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-8">
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm font-medium truncate">{row.client_name}</p>
                  <p className="font-body text-xs text-on-surface-variant truncate">
                    {row.email ?? "no email"}
                    {row.phone ? ` · ${row.phone}` : ""}
                  </p>
                </div>
                <span
                  className={`font-label text-[10px] uppercase tracking-widest px-2 py-1 self-start md:self-auto ${
                    row.kind === "new"
                      ? "bg-secondary-container text-on-secondary-container"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {row.kind === "new" ? "New client" : "Quick update"}
                </span>
                <span className="font-label text-[10px] tracking-widest text-on-surface-variant md:w-28">
                  {row.customer_id ? "Linked" : "Not linked"}
                </span>
                <p className="font-label text-[10px] tracking-widest text-primary md:w-24 flex-shrink-0">
                  {formatDate(row.created_at)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
