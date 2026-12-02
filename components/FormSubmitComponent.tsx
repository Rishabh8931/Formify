"use client";

import React, { useCallback, useRef, useState } from "react";
import { FormElementInstance, FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { HiCursorClick } from "react-icons/hi";
import { toast } from "./ui/toast";

function FormSubmitComponent({
  formContent,
  formUrl,
}: {
  formContent: FormElementInstance[];
  formUrl: string;
}) {
  const formValues = useRef<{ [key: string]: string }>({});
  const formErrors = useRef<{ [key: string]: boolean }>({});
  const [renderKey, setRenderKey] = useState(new Date().getTime()); // State to force re-render

  const validateForm: () => boolean = useCallback(() => {
    for (const field of formContent) {
      const actualValue = formValues.current[field.id] || "";
      const valid = FormElements[field.type].validate(field, actualValue);

      if (!valid) {
        formErrors.current[field.id] = true;
      }

      if (Object.keys(formErrors.current).length > 0) {
        return false;
      }
      return true;
    }
  }, [formContent]);

  const submitValue = useCallback((key: string, value: string) => {
    formValues.current[key] = value;
  }, []);

  const submitForm = () => {
    formErrors.current = {}; // Reset errors before validation
    const validForm = validateForm();

    if (!validForm) {
      setRenderKey(new Date().getTime()); // Force re-render to show errors
      toast({
        title: "Form submission failed",
        description: "Please correct the errors in the form before submitting.",
        type: "error",
      });
      return; // Stop submission if the form is invalid
    }
    return (
      <div className="flex h-full min-h-0 w-full items-center justify-center p-4 sm:p-8">
        <div
          key={renderKey}
          className="flex max-h-full w-full max-w-[620px] flex-col gap-4 overflow-y-auto rounded border bg-background p-6 shadow-xl shadow-blue-700 sm:p-8"
        >
          {formContent.map((element) => {
            const FormElement = FormElements[element.type].formComponent;
            return (
              <FormElement
                key={element.id}
                submitValue={submitValue}
                elementInstance={element}
                isInvalid={formErrors.current[element.id]}
                defaultValue={formValues.current[element.id] || ""}
              />
            );
          })}
          <Button
            className="mt-4"
            onClick={() => {
              submitForm();
            }}
          >
            {" "}
            <HiCursorClick className="mr-2" />
            Submit
          </Button>
        </div>
      </div>
    );
  };
}

export default FormSubmitComponent;
