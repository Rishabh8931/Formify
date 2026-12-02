"use client";
import { useEffect, useState } from "react";
import { MdTextFields } from "react-icons/md";
import {
  ElementType,
  FormElement,
  FormElementInstance,
  SubmitFunction,
} from "../FormElement";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useDesigner from "../hooks/useDesigner";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Sawarabi_Gothic } from "next/font/google";
import { Switch } from "../ui/switch";
import { cn } from "@/lib/utils";

const type: ElementType = "TextField";

const extraAttributes = {
  placeholder: "Enter text",
  label: "Text Field",
  required: false,
  helperText: "helper text",
};

const propertiesSchema = z.object({
  placeholder: z.string().optional(),
  label: z.string().min(2).max(50),
  required: z.boolean().default(false).optional(),
  helperText: z.string().optional(),
});

export const TextFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
    extraAttributes,
  }),

  designerBtnElement: {
    icon: MdTextFields,
    label: "Text Field",
  },

  validate: (
    formElement: FormElementInstance,
    currentValue: string,
  ): boolean => {
    const element = formElement as CustomInstace;
    if (element.extraAttributes.required) {
      return currentValue.length > 0;
    }

    return true;
  },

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
  const { required, label, placeholder, helperText } = element.extraAttributes;
  return (
    <div className="flex flex-col gap-2 w-full ">
      <Label>
        {label}
        {required && <span className="text-red-500">*</span>}{" "}
      </Label>
      <Input readOnly disabled placeholder={placeholder} />
      {helperText && (
        <p className="text-[0.8rem] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

// Render a configured text field as a user-fillable control in the preview.
function FormComponent({
  elementInstance,
  submitValue,
  isInvalid,
  defaultValue,
}: {
  elementInstance: FormElementInstance;
  submitValue?: SubmitFunction;
  isInvalid?: boolean;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue || "");
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(isInvalid === true);
  }, [isInvalid]);

  const element = elementInstance as CustomInstace;
  const { required, label, placeholder, helperText } = element.extraAttributes;
  return (
    <div className="flex flex-col gap-2 w-full ">
      {/* Associate the field label with its input and preserve its required state. */}
      <Label htmlFor={element.id} className={cn(error && "text-red-500")}>
        {label}
        {required && <span className="text-red-500">*</span>}{" "}
      </Label>
      <Input
        className={cn(error && "border-red-500")}
        id={element.id}
        placeholder={placeholder}
        required={required}
        aria-required={required}
        onChange={(e) => {
          setValue(e.target.value);
        }}
        onBlur={(e) => {
          if (!submitValue) return;
          const valid = TextFieldFormElement.validate(element, e.target.value);
          setError(valid);
          if (!valid) return;
          submitValue(element.id, e.target.value);
        }}
        value={value}
      />
      {helperText && (
        <p
          className={cn(
            "text-[0.8rem] text-muted-foreground",
            error && "text-red-500",
          )}
        >
          {helperText}
        </p>
      )}
    </div>
  );
}

function PropertiesComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  const element = elementInstance as CustomInstace;
  const form = useForm<PropertiesFormSchemaType>({
    resolver: zodResolver(propertiesSchema),
    mode: "onBlur",
    defaultValues: {
      label: element.extraAttributes.label,
      placeholder: element.extraAttributes.placeholder,
      required: element.extraAttributes.required,
      helperText: element.extraAttributes.helperText,
    },
  });

  const { updateElement } = useDesigner();

  useEffect(() => {}, [form, element]);

  function applyChanges(values: PropertiesFormSchemaType) {
    const { label, placeholder, required, helperText } = values;

    updateElement(element.id, {
      ...element,
      extraAttributes: {
        label,
        placeholder,
        required,
        helperText,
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
          name="label"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Label</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                />
              </FormControl>

              <FormDescription>
                The helper text of the field <br /> it will display below the
                field
              </FormDescription>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="placeholder"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>placeholder</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                />
              </FormControl>

              <FormDescription>
                The placeholder of the field <br /> it will display inside the
                field when it is empty
              </FormDescription>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="helperText"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Helper Text</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                />
              </FormControl>

              <FormDescription>
                The helper text of the field <br /> it will display below the
                field
              </FormDescription>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="required"
          control={form.control}
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
              <div className="space-y-0.5">
                <FormLabel>Required</FormLabel>

                <FormDescription>
                  The required status of the field <br /> it will display on the
                  top of the field
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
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
