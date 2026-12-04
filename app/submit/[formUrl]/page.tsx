import { GetFormByShareUrl } from "@/actions/form";
import { FormElementInstance } from "@/components/FormElement";
import FormSubmitComponent from "@/components/FormSubmitComponent";
import React from "react";
import { connection } from "next/server";
import Link from "next/link";

async function SubmitPage({
  params,
}: {
  params: Promise<{ formUrl: string }>;
}) {
  const { formUrl } = await params;
  await connection();

  const form = await GetFormByShareUrl(formUrl);

  if (!form) {
    return (
      <div className="relative flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        />
        <section className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-emerald-950/10 bg-card/95 p-8 text-center shadow-2xl shadow-emerald-950/10 sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
            Link unavailable
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            We couldn&apos;t find this form
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            The form may have been removed, or the link may be incorrect.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
          >
            Return to Formify
          </Link>
        </section>
      </div>
    );
  }

  const formContent = JSON.parse(form.content) as FormElementInstance[];

  return (
    <FormSubmitComponent formContent={formContent} formUrl={formUrl} />
  );
}

export default SubmitPage;
