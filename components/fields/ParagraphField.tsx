"use client";
import { ElementType, FormElement, FormElementInstance } from "../FormElement";
import { Label } from "../ui/label";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useDesigner from "../hooks/useDesigner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { LuHeading1 } from "react-icons/lu";
import { BsTextParagraph } from "react-icons/bs";
import { Textarea } from "../ui/textarea";

const type: ElementType = "ParagraphField";

const extraAttributes = {
  text: "Text here",
};

const propertiesSchema = z.object({
  text: z.string().min(2).max(500),
});

export const ParagraphFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
    extraAttributes,
  }),

  designerBtnElement: {
    icon: BsTextParagraph,
    label: "Paragraph Field",
  },

  validate: () => true,

  designerComponent: DesingerComponent,
  formComponent: FormComponent,
  propertiesComponent: PropertiesComponent,
};

type PropertiesFormSchemaType = z.infer<typeof propertiesSchema>;

type CustomInstace = FormElementInstance & {
  extraAttributes: typeof extraAttributes;
};

function DesingerComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  const element = elementInstance as CustomInstace;
  const { text } = element.extraAttributes;
  return (
    <div className="flex flex-col gap-2 w-full ">
      <Label className="text-muted-forground">Paragraph Field</Label>

      <p>{text}</p>
    </div>
  );
}

// Render a configured text field as a user-fillable control in the preview.
function FormComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  const element = elementInstance as CustomInstace;
  const { text } = element.extraAttributes;

  return <p>{typeof text === "string" ? text : null}</p>;
}

function PropertiesComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  const element = elementInstance as CustomInstace;
  const form = useForm<
    PropertiesFormSchemaType,
    unknown,
    PropertiesFormSchemaType
  >({
    resolver: zodResolver(propertiesSchema),
    mode: "onBlur",
    defaultValues: {
      text: element.extraAttributes.text,
    },
  });

  const { updateElement } = useDesigner();

  function applyChanges(values: PropertiesFormSchemaType) {
    const { text } = values;

    updateElement(element.id, {
      ...element,
      extraAttributes: {
        text,
      },
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
        }}
        onBlur={form.handleSubmit(applyChanges)}
        className="space-y-3"
      >
        <FormField
          name="text"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Text</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  {...field}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}
