import { GetFormByShareUrl } from "@/actions/form";
import React from "react";

async function SubmitPage({ params }: { params: { formId: string } }) {
  const form = await GetFormByShareUrl(params.formId);
   
}

export default SubmitPage;
