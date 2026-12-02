"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { HiSaveAs } from "react-icons/hi";
import useDesigner from "./hooks/useDesigner";
import { toast } from "./ui/toast";
import { UpdateFormContent } from "@/actions/form";

// Save the current designer elements to the form identified by formId.
export default function SaveFormBtn({ formId }: { formId: number }) {
  const { elements } = useDesigner();
  const [isSaving, setIsSaving] = useState(false);

  // Serialize the designer state, persist it, and notify the user of the result.
  const udpdateFormContent = async () => {
    setIsSaving(true);
    try {
      // Convert the current designer elements to the string stored by the form.
      const JsonElements = JSON.stringify(elements);
      await UpdateFormContent(formId, JsonElements);
      toast.add({
        title: "Form saved",
        description: "Your form has been saved successfully.",
        type: "success",
      });
    } catch (error) {
      // Show a visible failure message and retain the underlying error for debugging.
      console.error("Failed to save form content:", error);
      toast.add({
        title: "Error",
        description: "An error occurred while saving the form.",
        type: "error",
      });
    } finally {
      // Re-enable saving whether the database update succeeds or fails.
      setIsSaving(false);
    }
  };

  // Show save progress and prevent duplicate requests while the action is pending.
  return (
    <Button
      variant="outline"
      className="gap-2"
      onClick={udpdateFormContent}
      disabled={isSaving}
    >
      <HiSaveAs className="h-4 w-4" />
      {isSaving ? "Saving..." : "Save"}
    </Button>
  );
}
