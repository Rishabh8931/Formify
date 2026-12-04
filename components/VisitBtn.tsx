"use client";
import { Button } from "./ui/button";
import { useClientOrigin } from "@/hooks/use-client-origin";

function VisitBtn({ shareUrl }: { shareUrl: string }) {
  const origin = useClientOrigin();

  if (!origin) return null;
  const shareLink = `${origin}/submit/${shareUrl}`;

  return (
    <Button onClick={() => window.open(shareLink, "_blank")}>Visit Form</Button>
  );
}

export default VisitBtn;
