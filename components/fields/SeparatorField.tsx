"use client";
import { ElementType, FormElement, FormElementInstance } from "../FormElement";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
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
import { RiSeparator } from "react-icons/ri";
import { Separator } from "../ui/separator";

const type: ElementType = "SeparatorField";

export const SeparatorFieldFormElement: FormElement = {
  type,
  construct: (id: string) => ({
    id,
    type,
  }),

  designerBtnElement: {
    icon: RiSeparator,
    label: "Separator Field",
  },

  validate: () => true,

  designerComponent: DesingerComponent,
  formComponent: FormComponent,
  propertiesComponent: PropertiesComponent,
};



function DesingerComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  return (
    <div className="flex flex-col gap-2 w-full ">
      <Label className="text-muted-forground">Separator</Label>
      <Separator />
    </div>
  );
}

// Render a configured text field as a user-fillable control in the preview.
function FormComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  return <Separator />;
}

function PropertiesComponent({
  elementInstance,
}: {
  elementInstance: FormElementInstance;
}) {
  return <p> No properties for Separator</p>
}
