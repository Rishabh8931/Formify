"use client";
import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";

function VisitBtn({ shareUrl }: { shareUrl: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // Render nothing on the server side to avoid hydration mismatch
  }
  const shareLink = `${window.location.origin}/submit/${shareUrl}`;

  return (
    <Button onClick={() => window.open(shareLink, "_blank")}>Visit Form</Button>
  );
}

export default VisitBtn;
