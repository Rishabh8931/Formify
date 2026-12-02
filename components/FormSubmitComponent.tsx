import React from "react";
import { FormElementInstance, FormElements } from "./FormElement";

function FormSubmitComponent({
  formContent,
  formUrl,
}: {
  formContent: FormElementInstance[];
  formUrl: string;
}) {
  return (
    <div className="flex justify-between w-full h-full items-center p-8">
      <div className="max-w-[620px] flex flex-col gap-4 flex-grow bg-background w-full p-8 overflow-y-auto border shadow-xl shadow-blue-700 rounded">
        {formContent.map((element) => {
          const FormElement = FormElements[element.type].formComponent;
          return <FormElement key={element.id} elementInstance={element} />;
        })}
      </div>
    </div>
  );
}

export default FormSubmitComponent;
