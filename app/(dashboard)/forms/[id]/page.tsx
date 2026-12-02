import { GetFormById } from "@/actions/form";
import FormBuilder from "@/components/FormBuilder";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Loading from "./loading";

export default async function BuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const formId = Number(id);

  if (!Number.isInteger(formId) || formId <= 0) {
    notFound();
  }

  const form = await GetFormById(formId);

  if (!form) {
    notFound();
  }

  const { visits, submissions } = form;
  const submissionRate = visits > 0 ? (submissions / visits) * 100 : 0;
  const bounceRate = 100 - submissionRate;

  return (
    <Suspense fallback={<Loading />}>
      <>Details </>
    </Suspense>
  );
}
