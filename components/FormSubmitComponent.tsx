"use client";

import React, { useCallback, useRef, useState, useTransition } from "react";
import { FormElementInstance, FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { HiCursorClick } from "react-icons/hi";
import { toast } from "./ui/toast";
import { ImSpinner } from "react-icons/im";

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
    try {
      const jsonContent = JSON.stringify(formValues.current);
      await SubmitForm(formUrl, jsonContent);
    } catch (error) {
      toast.add({
        title: "Form submission failed",
        description: "Please correct the errors in the form before submitting.",
        type: "error",
      });
    }
  };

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
        <Button className="mt-4" onClick={startTransition(submitForm)}>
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
