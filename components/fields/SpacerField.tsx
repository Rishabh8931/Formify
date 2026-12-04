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
import { LuSeparatorHorizontal } from "react-icons/lu";
import { Slider } from "../ui/slider";

const type: ElementType = "SpacerField";

const extraAttributes = {
  height: 20, // px
};

const propertiesSchema = z.object({
  height: z.number().min(5).max(200),
});

export const SpacerFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
    extraAttributes,
  }),

  designerBtnElement: {
    icon: LuSeparatorHorizontal,
    label: "Spacer Field",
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
  const { height } = element.extraAttributes;
  return (
    <div className="flex flex-col gap-2 w-full items-center">
      <Label className="text-muted-forground">Spacer Field: {height}px</Label>

      <LuSeparatorHorizontal className="h-8 w-8 " />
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
  const { height } = element.extraAttributes;

  return <div style={{ height, width: "100% " }}> </div>;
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
      height: element.extraAttributes.height,
    },
  });

  const { updateElement } = useDesigner();

  function applyChanges(values: PropertiesFormSchemaType) {
    const { height } = values;

    updateElement(element.id, {
      ...element,
      extraAttributes: {
        height,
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
          name="height"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Height (px): {field.value}</FormLabel>
              <FormControl>
                <Slider
                  defaultValue={[field.value]}
                  min={5}
                  max={200}
                  step={1}
                  onValueChange={(value) => {
                    field.onChange(
                      typeof value === "number"
                        ? value
                        : (value[0] ?? field.value),
                    );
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
