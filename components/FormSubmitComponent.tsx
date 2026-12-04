"use client";

import React, { useCallback, useRef, useState, useTransition } from "react";
import { FormElementInstance, FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { HiCursorClick } from "react-icons/hi";
import { MdCheckCircleOutline } from "react-icons/md";
import { toast } from "./ui/toast";
import { ImSpinner } from "react-icons/im";
import { SubmitForm } from "@/actions/form";
import Link from "next/link";
import { LuArrowRight, LuSparkles } from "react-icons/lu";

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
      <div className="relative flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        />
        <section className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-emerald-950/10 bg-card/95 p-8 text-center shadow-2xl shadow-emerald-950/10 backdrop-blur-xl sm:p-12">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400"
          />
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <MdCheckCircleOutline aria-hidden="true" className="size-9" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
            Submission complete
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Thank you!
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your response has been submitted successfully.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/">Back to Formify</Link>}
            className="mt-8 h-11 rounded-xl bg-emerald-700 px-5 text-white shadow-lg shadow-emerald-900/15 hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
          />
        </section>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] w-full justify-center overflow-hidden bg-background px-4 py-10 sm:px-8 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-[8%] size-80 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -right-32 top-1/3 size-96 rounded-full bg-amber-300/10 blur-3xl" />
      </div>
      <div className="relative my-auto w-full max-w-3xl">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-800/10 bg-emerald-700/[0.06] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800 dark:border-emerald-300/15 dark:bg-emerald-300/10 dark:text-emerald-200">
            <LuSparkles aria-hidden="true" className="size-3.5" />
            Form response
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Share your response
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Fill in the details below, then send your response when you&apos;re
            ready.
          </p>
        </header>

        <section
          aria-label="Form questions"
          className="overflow-hidden rounded-[1.75rem] border border-emerald-950/10 bg-card/95 shadow-2xl shadow-emerald-950/10 backdrop-blur-xl"
        >
          <div
            aria-hidden="true"
            className="h-1.5 bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400"
          />
          <div className="space-y-4 p-5 sm:space-y-5 sm:p-8">
            {formContent.map((element) => {
              const FormElement = FormElements[element.type].formComponent;
              return (
                <div
                  key={element.id}
                  className="rounded-2xl border border-border/60 bg-background/70 p-4 transition-colors focus-within:border-emerald-700/35 sm:p-5"
                >
                  <FormElement
                    submitValue={submitValue}
                    elementInstance={element}
                    isInvalid={formErrors[element.id]}
                    defaultValue={formValuesState[element.id] ?? ""}
                  />
                </div>
              );
            })}
            <Button
              className="mt-2 h-12 w-full rounded-xl bg-emerald-700 text-base font-semibold text-white shadow-lg shadow-emerald-900/15 hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await submitForm();
                })
              }
            >
              {pending ? (
                <>
                  <ImSpinner aria-hidden="true" className="animate-spin" />
                  Sending your response
                </>
              ) : (
                <>
                  <HiCursorClick aria-hidden="true" />
                  Submit response
                  <LuArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
            <p className="pt-1 text-center text-xs text-muted-foreground">
              Please review your answers before submitting.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default FormSubmitComponent;
