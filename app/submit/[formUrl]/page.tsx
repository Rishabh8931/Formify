import { GetFormByShareUrl } from "@/actions/form";
import { FormElementInstance } from "@/components/FormElement";
import FormSubmitComponent from "@/components/FormSubmitComponent";
import React from "react";
import { connection } from "next/server";

async function SubmitPage({
  params,
}: {
  params: Promise<{ formUrl: string }>;
}) {
  const { formUrl } = await params;
  await connection();

  const form = await GetFormByShareUrl(formUrl);

  if (!form) {
    return <div>Form not found</div>;
  }

  const formContent = JSON.parse(form.content) as FormElementInstance[];

  return (
    <FormSubmitComponent formContent={formContent} formUrl={formUrl} />
  );
}

export default SubmitPage;
