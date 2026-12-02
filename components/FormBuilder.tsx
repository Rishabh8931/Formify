"use client";

import { Form } from "@/app/generated/prisma/browser";
import {
  DndContext,
  useSensors,
  MouseSensor,
  useSensor,
  TouchSensor,
} from "@dnd-kit/core";

import Designer from "./Designer";
import DragOverlayWrapper from "./DragOverlayWrapper";
import PreviewDialogBtn from "./PreviewDialogBtn";
import PublishFormBtn from "./PublishFormBtn";
import SaveFormBtn from "./SaveFormBtn";
import { useEffect, useState } from "react";
import useDesigner from "./hooks/useDesigner";
import { MdCheckCircleOutline, MdContentCopy } from "react-icons/md";
import { BsArrowLeft, BsArrowRight } from "react-icons/bs";
import { Button } from "./ui/button";
import { toast } from "./ui/toast";
import Link from "next/link";

export default function FormBuilder({ form }: { form: Form }) {
  const { setElements } = useDesigner();
  const [isReady, setIsReady] = useState(false);

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 10,
    },
  });

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 250,
      tolerance: 5,
    },
  });

  const sensors = useSensors(mouseSensor, touchSensor);

  useEffect(() => {
    if (isReady) return; // Prevent re-initialization if already ready
    const elements = JSON.parse(form.content || "[]");
    setElements(elements);
    const readyTimeout = setTimeout(() => setIsReady(true), 500); // Delay to ensure the designer is ready
    return () => clearTimeout(readyTimeout);
  }, [form, setElements]);

  if (!isReady) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-muted-foreground">Loading form builder...</p>
      </div>
    );
  }

  // Show a shareable published state instead of the editing controls.
  if (form.published) {
    // Build the public route from the form's existing share token.
    const shareUrl = `${window.location.origin}/submit/${form.shareUrl}`;

    // Copy the absolute published URL and report clipboard failures to the user.
    const copyShareUrl = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.add({
          title: "Link copied",
          description: "The published form link is ready to share.",
          type: "success",
        });
      } catch (error) {
        console.error("Failed to copy the published form link:", error);
        toast.add({
          title: "Copy failed",
          description: "Your browser could not copy the link.",
          type: "error",
        });
      }
    };

    return (
      <main className="flex h-full min-h-0 w-full items-center justify-center bg-muted/30 p-6">
        {/* Highlight the publication status and provide the form's share URL. */}
        <section className="w-full max-w-xl rounded-3xl border border-border/70 bg-card p-8 text-center shadow-xl shadow-foreground/[0.05] sm:p-10">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <MdCheckCircleOutline className="size-9" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Form published
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {form.name} is live
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your form is published and ready to share.
          </p>

          {/* Keep the generated URL easy to read and select. */}
          <div className="mt-8 rounded-2xl border border-border/70 bg-muted/40 p-4 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Share URL
            </p>
            {/* Keep the URL visible beside its one-click copy action. */}
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <a
                href={shareUrl}
                className="min-w-0 flex-1 break-all rounded-lg bg-background px-3 py-2.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {shareUrl}
              </a>
              <Button
                type="button"
                variant="outline"
                className="shrink-0"
                onClick={copyShareUrl}
              >
                <MdContentCopy aria-hidden="true" />
                Copy link
              </Button>
            </div>
          </div>

          {/* Place the home and form-details links at opposite sides of the card. */}
          <nav
            aria-label="Published form navigation"
            className="mt-7 flex w-full items-center justify-between gap-4 border-t border-border/70 pt-5"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <BsArrowLeft aria-hidden="true" />
              Go back home
            </Link>

            <Link
              href={`/forms/${form.id}`}
              className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Form Details
              <BsArrowRight aria-hidden="true" />
            </Link>
          </nav>
        </section>
      </main>
    );
  }

  return (
    <DndContext sensors={sensors}>
      <main className="flex h-full min-h-0 w-full flex-col overflow-hidden">
        <nav className="relative z-10 flex shrink-0 justify-between gap-3 border-b border-border/70 bg-card/90 px-5 py-3 shadow-sm shadow-foreground/[0.03] backdrop-blur sm:px-6">
          <h2 className="truncate font-medium">
            <span className="mr-2 text-muted-foreground">Form:</span>
            {form.name}
          </h2>

          <div className="flex items-center gap-2">
            <PreviewDialogBtn />

            {!form.published && (
              <>
                {/* Pass the current form ID to the save handler. */}
                <SaveFormBtn formId={form.id} />
                <PublishFormBtn id={form.id} />
              </>
            )}
          </div>
        </nav>

        <div className="form-builder-grid relative flex min-h-0 flex-1 overflow-hidden">
          <Designer />
        </div>
      </main>

      <DragOverlayWrapper />
    </DndContext>
  );
}
