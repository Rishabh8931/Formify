"use client";
import { useSyncExternalStore } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ImShare } from "react-icons/im";
import { toast } from "./ui/toast";

// Render the browser-dependent share URL only after client hydration.
const subscribe = () => () => {};

// Show a read-only share URL and let the user copy it to the clipboard.
function FormShareLink({ shareUrl }: { shareUrl: string }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!mounted) {
    return null; // Render nothing on the server side
  }

  const shareLink = `${window.location.origin}/submit/${shareUrl}`;

  // Copy the generated URL and surface both success and failure through toasts.
  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.add({
        title: "Copied to clipboard",
        description: "You can now share this link with others.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to copy the form share link:", error);
      toast.add({
        title: "Copy failed",
        description: "Your browser could not copy the link.",
        type: "error",
      });
    }
  };

  // Display the share URL with a single-action copy button.
  return (
    <div className="flex grow gap-4 items-center">
      <Input readOnly value={shareLink} />
      <Button
        className="max-w-[200px]"
        onClick={copyShareLink}
      >
        <ImShare className="mr-2 h-4 w-4" />
        Share Form
      </Button>
    </div>
  );
}
export default FormShareLink;
