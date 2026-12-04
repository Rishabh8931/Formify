"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImSpinner2 } from "react-icons/im";
import { LuTrash2 } from "react-icons/lu";

import { DeleteForm } from "@/actions/form";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";

function DeleteFormButton({
  formId,
  formName,
}: {
  formId: number;
  formName: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    startTransition(async () => {
      try {
        const result = await DeleteForm(formId);
        if (!result.success) {
          toast.add({
            title: "Unable to delete form",
            description: result.message,
            type: "error",
          });
          return;
        }

        setOpen(false);
        toast.add({
          title: "Form deleted",
          description: `"${formName}" and its submissions have been deleted.`,
          type: "success",
        });
        router.refresh();
      } catch (error) {
        console.error("Failed to delete form:", error);
        toast.add({
          title: "Unable to delete form",
          description: "Please try again.",
          type: "error",
        });
      }
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) setOpen(nextOpen);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete ${formName}`}
            title={`Delete ${formName}`}
            className="size-9 shrink-0 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          />
        }
      >
        <LuTrash2 aria-hidden="true" className="size-4" />
      </AlertDialogTrigger>
      <AlertDialogContent className="overflow-hidden rounded-2xl p-0">
        <AlertDialogHeader className="p-6 pb-2">
          <AlertDialogMedia className="size-12 rounded-xl bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <LuTrash2 aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg font-semibold">
            Delete &ldquo;{formName}&rdquo;?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete this form and all of its submissions.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-2">
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={handleDelete}
            className="rounded-lg bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:text-white dark:hover:bg-red-400"
          >
            {pending ? (
              <>
                <ImSpinner2 aria-hidden="true" className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <LuTrash2 aria-hidden="true" />
                Delete form
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteFormButton;
