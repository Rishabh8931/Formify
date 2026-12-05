"use client";

import { useState } from "react";
import { MdArrowDropDown, MdChecklist } from "react-icons/md";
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
import { Textarea } from "../ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";

const type: ElementType = "SelectField";

const extraAttributes = {
  label: "Select an option",
  required: false,
  helperText: "",
  options: ["Option 1", "Option 2", "Option 3"],
};

const propertiesSchema = z.object({
  label: z.string().min(2).max(50),
  required: z.boolean(),
  helperText: z.string(),
  optionsText: z.string().refine(
    (value) => value.split("\n").some((option) => option.trim().length > 0),
    "Add at least one option.",
  ),
});

type PropertiesFormSchemaType = z.infer<typeof propertiesSchema>;
type CustomInstance = FormElementInstance & {
  extraAttributes: typeof extraAttributes;
};

function parseOptions(optionsText: string) {
  return [
    ...new Set(
      optionsText
        .split("\n")
        .map((option) => option.trim())
        .filter(Boolean),
    ),
  ];
}

export const SelectFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
    extraAttributes: { ...extraAttributes, options: [...extraAttributes.options] },
  }),

  designerBtnElement: {
    icon: MdChecklist,
    label: "Select Field",
  },

  validate: (formElement: FormElementInstance, currentValue: string) => {
    const element = formElement as CustomInstance;
    if (element.extraAttributes.required && !currentValue) return false;
    return (
      !currentValue || element.extraAttributes.options.includes(currentValue)
    );
  },

  designerComponent: function DesignerComponent({
    elementInstance,
  }: {
    elementInstance: FormElementInstance;
  }) {
    const element = elementInstance as CustomInstance;
    const { label, required, helperText, options } = element.extraAttributes;

    return (
      <div className="flex w-full flex-col gap-2">
        <Label>
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
        <div className="relative">
          <select
            disabled
            defaultValue=""
            aria-label={label}
            className="h-9 w-full appearance-none rounded-lg border border-input bg-background px-3 pr-9 text-sm text-muted-foreground"
          >
            <option value="">Select an option</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <MdArrowDropDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
        </div>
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
    const { label, required, helperText, options } = element.extraAttributes;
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
        <div className="relative">
          <select
            id={element.id}
            value={value}
            required={required}
            aria-required={required}
            aria-invalid={error}
            className={cn(
              "h-10 w-full appearance-none rounded-lg border border-input bg-transparent px-3 pr-10 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30",
              error && "border-red-500",
            )}
            onChange={(event) => setValue(event.target.value)}
            onBlur={(event) => {
              const selectedValue = event.target.value;
              const valid =
                (!required || selectedValue.length > 0) &&
                (!selectedValue || options.includes(selectedValue));
              setLocalError(!valid);
              if (valid) submitValue?.(element.id, selectedValue);
            }}
          >
            <option value="">Select an option</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <MdArrowDropDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
        </div>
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
      defaultValues: {
        label: element.extraAttributes.label,
        required: element.extraAttributes.required,
        helperText: element.extraAttributes.helperText,
        optionsText: element.extraAttributes.options.join("\n"),
      },
    });
    const { updateElement } = useDesigner();

    function applyChanges(values: PropertiesFormSchemaType) {
      updateElement(element.id, {
        ...element,
        extraAttributes: {
          label: values.label,
          required: values.required,
          helperText: values.helperText,
          options: parseOptions(values.optionsText),
        },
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
            name="optionsText"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Options</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    rows={5}
                    placeholder={"Option 1\nOption 2\nOption 3"}
                  />
                </FormControl>
                <FormDescription>
                  Add one choice per line.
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
