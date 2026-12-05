"use client";

import { useState } from "react";
import { MdDateRange } from "react-icons/md";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import type {
  ElementType,
  FormElement,
  FormElementInstance,
  SubmitFunction,
} from "../FormElement";
import useDesigner from "../hooks/useDesigner";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";

const type: ElementType = "DateField";

const extraAttributes = {
  label: "Date",
  required: false,
  helperText: "",
};

const propertiesSchema = z.object({
  label: z.string().min(2).max(50),
  required: z.boolean(),
  helperText: z.string(),
});

type PropertiesFormSchemaType = z.infer<typeof propertiesSchema>;

type CustomInstance = FormElementInstance & {
  extraAttributes: typeof extraAttributes;
};

function isValidDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export const DateFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
    extraAttributes: { ...extraAttributes },
  }),

  designerBtnElement: {
    icon: MdDateRange,
    label: "Date Field",
  },

  validate: (formElement: FormElementInstance, currentValue: string) => {
    const element = formElement as CustomInstance;
    if (element.extraAttributes.required && !currentValue) return false;
    return isValidDate(currentValue);
  },

  designerComponent: function DesignerComponent({
    elementInstance,
  }: {
    elementInstance: FormElementInstance;
  }) {
    const element = elementInstance as CustomInstance;
    const { label, required, helperText } = element.extraAttributes;

    return (
      <div className="flex w-full flex-col gap-2">
        <Label>
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
        <Input type="date" disabled />
        {helperText && (
          <p className="text-[0.8rem] text-muted-foreground">{helperText}</p>
        )}
      </div>
    );
  },

  formComponent: function FormComponent({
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
    const element = elementInstance as CustomInstance;
    const { label, required, helperText } = element.extraAttributes;
    const [value, setValue] = useState(defaultValue ?? "");
    const [localError, setLocalError] = useState(false);
    const error = localError || isInvalid === true;

    return (
      <div className="flex w-full flex-col gap-2">
        <Label
          htmlFor={element.id}
          className={cn(error && "text-red-500")}
        >
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
        <Input
          id={element.id}
          type="date"
          value={value}
          required={required}
          aria-required={required}
          aria-invalid={error}
          className={cn(error && "border-red-500")}
          onChange={(event) => setValue(event.target.value)}
          onBlur={(event) => {
            const currentValue = event.target.value;
            const valid =
              (!required || currentValue.length > 0) &&
              isValidDate(currentValue);
            setLocalError(!valid);
            if (valid) submitValue?.(element.id, currentValue);
          }}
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
  },

  propertiesComponent: function PropertiesComponent({
    elementInstance,
  }: {
    elementInstance: FormElementInstance;
  }) {
    const element = elementInstance as CustomInstance;
    const form = useForm<PropertiesFormSchemaType>({
      resolver: zodResolver(propertiesSchema),
      mode: "onBlur",
      defaultValues: element.extraAttributes,
    });
    const { updateElement } = useDesigner();

    function applyChanges(values: PropertiesFormSchemaType) {
      updateElement(element.id, {
        ...element,
        extraAttributes: values,
      });
    }

    return (
      <Form {...form}>
        <form
          onSubmit={(event) => event.preventDefault()}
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
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="helperText"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Helper text</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="required"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                <FormLabel>Required</FormLabel>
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
  },
};
