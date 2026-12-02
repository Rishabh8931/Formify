import { Button } from "./ui/button";
import { MdPreview } from "react-icons/md";
import React from "react";
import useDesigner from "./hooks/useDesigner";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { FormElements } from "./FormElement";

// Open a live preview of the elements currently configured in the designer.
export default function PreviewDialogBtn() {
  const { elements } = useDesigner();

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant={"outline"}
            className="gap-2 text-white bg-gradient-to-r from-indigo-400 to-cyan-400"
          >
            <MdPreview className="h-4 w-4" />
            Preview
          </Button>
        }
      ></DialogTrigger>
      <DialogContent className="flex h-screen max-h-screen w-screen max-w-full grow flex-col gap-0 rounded-none border-0 bg-background p-0">
        <div className="border-b border-border/70 bg-card px-6 py-5">
          <p className="text-lg font-semibold tracking-tight text-foreground">
            Preview
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This is a preview of your form.
          </p>
        </div>
        {/* Keep the preview fields together in a centered, scrollable form surface. */}
        <div className="form-builder-grid min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="mx-auto flex min-h-full w-full max-w-[620px] flex-col gap-5 rounded-2xl bg-background p-6 shadow-sm sm:p-8">
            {elements.length === 0 ? (
              /* Explain why the preview is empty before any fields are added. */
              <p className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
                Add form elements in the designer to see them here.
              </p>
            ) : (
              <div className="flex flex-col gap-5">
                {/* Render each field with its interactive preview component. */}
                {elements.map((element) => {
                  const FormComponent =
                    FormElements[element.type].formComponent;
                  return (
                    <FormComponent
                      key={element.id}
                      elementInstance={element}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
