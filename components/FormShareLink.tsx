"use client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ImShare } from "react-icons/im";
import { toast } from "./ui/toast";
import { useClientOrigin } from "@/hooks/use-client-origin";

function FormShareLink({ shareUrl }: { shareUrl: string }) {
  const origin = useClientOrigin();

  if (!origin) return null;
  const shareLink = `${origin}/submit/${shareUrl}`;

  return (
    <div className="flex grow gap-8 justify-between">
      <Input value={shareLink} readOnly />

      <Button
        className="w-[250px]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(shareLink);
            toast.add({
              title: "Copied to clipboard",
              description: "The share link has been copied to your clipboard.",
              type: "success",
            });
          } catch (error) {
            console.error("Failed to copy the share link:", error);
            toast.add({
              title: "Copy failed",
              description: "Your browser could not copy the link.",
              type: "error",
            });
          }
        }}
      >
        <ImShare className="mr-2 h-4 w-4 " />
        Share Link
      </Button>
    </div>
  );
}

export default FormShareLink;
