"use client";

import React, { useCallback, useRef } from "react";
import { FormElementInstance, FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { HiCursorClick } from "react-icons/hi";

function FormSubmitComponent({
  formContent,
  formUrl,
}: {
  formContent: FormElementInstance[];
  formUrl: string;
}) {
  const formValues = useRef<{ [key: string]: string }>({});

  const submitValue = useCallback((key: string, value: string) => {
    formValues.current[key] = value;
  }, []);

  const submitForm = () => {
    console.log("Form submitted with values:", formValues.current);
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
}

export default FormSubmitComponent;
