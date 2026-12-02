import { GetFormByShareUrl } from "@/actions/form";
import { FormElementInstance } from "@/components/FormElement";
import FormSubmitComponent from "@/components/FormSubmitComponent";
import React from "react";

async function SubmitPage({ params }: { params: { formUrl: string } }) {
  const form = await GetFormByShareUrl(params.formUrl);

  if (!form) {
    return <div>Form not found</div>;
  }

  const formContent = JSON.parse(form.content) as FormElementInstance[];

  return (
    <FormSubmitComponent formContent={formContent} formUrl={params.formUrl} />
  );
}

export default SubmitPage;
