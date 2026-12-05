import { PublishForm } from "@/actions/form";
import React from "react";
import { FaIcons } from "react-icons/fa";
import { MdPublish } from "react-icons/md";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";

import { toast } from "./ui/toast";
import { useRouter } from "next/navigation";

export default function PublishFormBtn({ id }: { id: number }) {
  const [loading, startTransition] = React.useTransition();
  const router = useRouter();

  // Publish the form and notify the user of the outcome.
  async function publishForm() {
    try {
      await PublishForm(id);
      router.refresh(); // Refresh the page to reflect the published state.
      toast.add({
        title: "success",
        description: "Your form has been published successfully.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to publish form:", error);
      toast.add({
        title: "Error",
        description: "An error occurred while publishing the form.",
        type: "error",
      });
    }
  }

  // Show the publish confirmation dialog and its action button.
  return (
    <AlertDialog>
      {/* Render the styled button as the trigger itself to avoid nested buttons. */}
      <AlertDialogTrigger
        render={<Button variant="outline" className="gap-2" />}
      >
        <MdPublish className="h-4 w-4" />
        Publish
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogTitle>
          Are you sure you want to publish this form?
        </AlertDialogTitle>
        <AlertDialogDescription>
          Once published, the form will be live and accessible to users. This
          action cannot be undone.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            onClick={(e) => {
              e.preventDefault();
              startTransition(publishForm);
            }}
          >
            Publish{loading && <FaIcons className="animate-spin" />}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
