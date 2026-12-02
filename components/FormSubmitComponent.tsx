"use client";

import React, { useCallback, useRef, useState, useTransition } from "react";
import { FormElementInstance, FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { HiCursorClick } from "react-icons/hi";
import { MdCheckCircleOutline } from "react-icons/md";
import { toast } from "./ui/toast";
import { ImSpinner } from "react-icons/im";
import { SubmitForm } from "@/actions/form";

function FormSubmitComponent({
  formContent,
  formUrl,
}: {
  formContent: FormElementInstance[];
  formUrl: string;
}) {
  const formValues = useRef<{ [key: string]: string }>({});
  const [formValuesState, setFormValuesState] = useState<{
    [key: string]: string;
  }>({});
  const [formErrors, setFormErrors] = useState<{ [key: string]: boolean }>({});

  const validateForm = useCallback(() => {
    const errors: { [key: string]: boolean } = {};

    for (const field of formContent) {
      const actualValue = formValues.current[field.id] ?? "";
      const valid = FormElements[field.type].validate(field, actualValue);

      if (!valid) {
        errors[field.id] = true;
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formContent]);

  const [submitted, setSubmitted] = useState(false);
  const [pending, startTransition] = useTransition();

  const submitValue = useCallback((key: string, value: string) => {
    formValues.current[key] = value;
    setFormValuesState((values) => ({ ...values, [key]: value }));
    setFormErrors((errors) => {
      const updatedErrors = { ...errors };
      delete updatedErrors[key];
      return updatedErrors;
    });
  }, []);

  const submitForm = async () => {
    if (!validateForm()) {
      toast.add({
        title: "Check required fields",
        description: "Fill in all required fields before submitting.",
        type: "error",
      });
      return;
    }

    try {
      const jsonContent = JSON.stringify(formValues.current);
      await SubmitForm(formUrl, jsonContent);
      setSubmitted(true);
    } catch (error) {
      console.error("Failed to submit form:", error);
      toast.add({
        title: "Form submission failed",
        description: "We couldn't save your response. Please try again.",
        type: "error",
      });
    }
  };

  if (submitted) {
    return (
      <div className="flex h-full min-h-0 w-full items-center justify-center bg-muted/30 p-4 sm:p-8">
        <section className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-border/70 bg-card p-8 text-center shadow-xl shadow-foreground/[0.05] sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400"
          />
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <MdCheckCircleOutline aria-hidden="true" className="size-9" />
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
            Submission complete
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Thank you!
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your response has been submitted successfully.
          </p>
          <div className="mt-8 rounded-2xl border border-border/70 bg-muted/40 p-4 text-left">
            <p className="text-sm font-medium text-foreground">What&apos;s next?</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Your answers have been recorded. You can close this page now.
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center p-4 sm:p-8">
      <div className="flex max-h-full w-full max-w-[620px] flex-col gap-4 overflow-y-auto rounded border bg-background p-6 shadow-xl shadow-blue-700 sm:p-8">
        {formContent.map((element) => {
          const FormElement = FormElements[element.type].formComponent;
          return (
            <FormElement
              key={element.id}
              submitValue={submitValue}
              elementInstance={element}
              isInvalid={formErrors[element.id]}
              defaultValue={formValuesState[element.id] ?? ""}
            />
          );
        })}
        <Button
          className="mt-4"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await submitForm();
            })
          }
        >
          {!pending && (
            <>
              <HiCursorClick className="mr-2" />
              Submit
            </>
          )}
          {pending && <ImSpinner className="mr-2 animate-spin" />}
        </Button>
      </div>
    </div>
  );
}

export default FormSubmitComponent;
