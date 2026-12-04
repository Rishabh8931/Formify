"use client";

import type { ElementType, FormElement, FormElementInstance, SubmitFunction } from "../FormElement";
import { useState } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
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
import { Switch } from "../ui/switch";
import { cn } from "@/lib/utils";
import {
  MdEmail,
  MdLink,
  MdNotes,
  MdNumbers,
  MdPhone,
} from "react-icons/md";
import type { ElementType as IconType } from "react";

const propertiesSchema = z.object({
  label: z.string().min(2).max(50),
  placeholder: z.string(),
  required: z.boolean(),
  helperText: z.string(),
});

type PropertiesFormSchemaType = z.infer<typeof propertiesSchema>;

type TextInputKind = "email" | "tel" | "number" | "url" | "textarea";

type TextFieldExtraAttributes = {
  label: string;
  placeholder: string;
  required: boolean;
  helperText: string;
};

type TextInputDefinition = {
  type: ElementType;
  label: string;
  placeholder: string;
  inputType: TextInputKind;
  icon: IconType;
};

type CustomInstance = FormElementInstance & {
  extraAttributes: TextFieldExtraAttributes;
};

function isValidValue(inputType: TextInputKind, value: string): boolean {
  if (!value.trim()) return true;

  switch (inputType) {
    case "email":
      return z.string().email().safeParse(value).success;
    case "number":
      return Number.isFinite(Number(value));
    case "url":
      return z.string().url().safeParse(value).success;
    default:
      return true;
  }
}

function createTextInputField({
  type,
  label,
  placeholder,
  inputType,
  icon,
}: TextInputDefinition): FormElement {
  const extraAttributes: TextFieldExtraAttributes = {
    label,
    placeholder,
    required: false,
    helperText: "",
  };

  return {
    type,
    construct: (id: string) => ({
      id,
      type,
      extraAttributes: { ...extraAttributes },
    }),

    designerBtnElement: {
      icon,
      label,
    },

    validate: (formElement: FormElementInstance, currentValue: string) => {
      const element = formElement as CustomInstance;
      const value = currentValue.trim();

      if (element.extraAttributes.required && !value) return false;
      return isValidValue(inputType, value);
    },

    designerComponent: function DesignerComponent({
      elementInstance,
    }: {
      elementInstance: FormElementInstance;
    }) {
      const element = elementInstance as CustomInstance;
      const { required, label, placeholder, helperText } =
        element.extraAttributes;

      return (
        <div className="flex w-full flex-col gap-2">
          <Label>
            {label}
            {required && <span className="text-red-500">*</span>}
          </Label>
          {inputType === "textarea" ? (
            <Textarea readOnly disabled placeholder={placeholder} />
          ) : (
            <Input readOnly disabled type={inputType} placeholder={placeholder} />
          )}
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
      const { required, label, placeholder, helperText } =
        element.extraAttributes;
      const [value, setValue] = useState(defaultValue ?? "");
      const [localError, setLocalError] = useState(false);
      const error = localError || isInvalid === true;

      const handleBlur = (event: {
        currentTarget: { value: string };
      }) => {
        const currentValue = event.currentTarget.value;
        const valid =
          (!required || currentValue.trim().length > 0) &&
          isValidValue(inputType, currentValue);
        setLocalError(!valid);
        if (valid) submitValue?.(element.id, currentValue);
      };

      const controlProps = {
        id: element.id,
        placeholder,
        required,
        "aria-required": required,
        "aria-invalid": error,
        className: cn(error && "border-red-500"),
        value,
        onChange: (event: { currentTarget: { value: string } }) =>
          setValue(event.currentTarget.value),
        onBlur: handleBlur,
      };

      return (
        <div className="flex w-full flex-col gap-2">
          <Label
            htmlFor={element.id}
            className={cn(error && "text-red-500")}
          >
            {label}
            {required && <span className="text-red-500">*</span>}
          </Label>
          {inputType === "textarea" ? (
            <Textarea {...controlProps} />
          ) : (
            <Input {...controlProps} type={inputType} />
          )}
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
              name="placeholder"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Placeholder</FormLabel>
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
}

export const EmailFieldFormElement = createTextInputField({
  type: "EmailField",
  label: "Email Field",
  placeholder: "you@example.com",
  inputType: "email",
  icon: MdEmail,
});

export const PhoneFieldFormElement = createTextInputField({
  type: "PhoneField",
  label: "Phone Field",
  placeholder: "+1 555 123 4567",
  inputType: "tel",
  icon: MdPhone,
});

export const NumberFieldFormElement = createTextInputField({
  type: "NumberField",
  label: "Number Field",
  placeholder: "Enter a number",
  inputType: "number",
  icon: MdNumbers,
});

export const UrlFieldFormElement = createTextInputField({
  type: "UrlField",
  label: "Website Field",
  placeholder: "https://example.com",
  inputType: "url",
  icon: MdLink,
});

export const LongTextFieldFormElement = createTextInputField({
  type: "LongTextField",
  label: "Long Text Field",
  placeholder: "Enter your response",
  inputType: "textarea",
  icon: MdNotes,
});
