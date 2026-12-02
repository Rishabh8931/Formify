"use client";

import { idGenerator } from "@/lib/idGenerator";
import { cn } from "@/lib/utils";
import {
  useDndMonitor,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useEffect, useState } from "react";
import { BiSolidTrash } from "react-icons/bi";

import DesignerSidebar from "./DesignerSidebar";
import { FormElementInstance, FormElements } from "./FormElement";
import useDesigner from "./hooks/useDesigner";
import { Button } from "./ui/button";

export default function Designer() {
  const {
    elements,
    addElement,
    selectedElement,
    setSelectedElement,
    removeElement,
  } = useDesigner();

  useEffect(() => {
    console.log("Designer elements updated:", elements);
  }, [elements]);

  // Main Designer Drop Area
  const { isOver, setNodeRef } = useDroppable({
    id: "designer-drop-area",
    data: {
      isDesignerDropArea: true,
    },
  });

  useDndMonitor({
    onDragEnd: (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over) return;

      // Identify dragged element
      const isDesignerBtnElement = active.data.current?.isDesignerBtnElement;

      const isDesignerElement = active.data.current?.isDesignerElement;

      // Identify drop target
      const isDroppingOverDesignerDropArea =
        over.data.current?.isDesignerDropArea;

      const isDroppingOverTopHalf = over.data.current?.isTopHalfDesignerElement;

      const isDroppingOverBottomHalf =
        over.data.current?.isBottomHalfDesignerElement;

      // Check whether the element is dropped over
      // the top or bottom half of an existing Designer element.
      const isDroppingOverDesignerElement =
        isDroppingOverTopHalf || isDroppingOverBottomHalf;

      // Check whether the element is dropped over
      // the bottom half of an existing Designer element.
      const isDroppingOverDesignerElementBottomHalf =
        isDroppingOverBottomHalf && isDroppingOverDesignerElement;

      // =====================================================
      // SCENARIO 1:
      // Drag a NEW element from Sidebar and drop it
      // at the LAST position of the Designer.
      // =====================================================

      if (isDesignerBtnElement && isDroppingOverDesignerDropArea) {
        const type = active.data.current?.type;

        const formElement = Object.values(FormElements).find(
          (element) => element.type === type,
        );

        if (!formElement) return;

        const newElement = formElement.construct(idGenerator());

        // Insert the new element at the end.
        addElement(elements.length, newElement);

        return;
      }

      // =====================================================
      // SCENARIO 2:
      // Drag a NEW element from Sidebar and drop it
      // BETWEEN two existing Designer elements.
      // =====================================================

      if (isDesignerBtnElement && isDroppingOverDesignerElement) {
        const type = active.data.current?.type;

        const formElement = Object.values(FormElements).find(
          (element) => element.type === type,
        );

        if (!formElement) return;

        const newElement = formElement.construct(idGenerator());

        // Get the ID of the element over which
        // the new element is being dropped.
        const overId = over.data.current?.elementId;

        // Find the index of the existing element.
        const overElementIndex = elements.findIndex((el) => el.id === overId);

        if (overElementIndex === -1) return;

        // Default: Insert before the existing element.
        let indexForNewElement = overElementIndex;

        // If dropped on bottom half,
        // insert after the existing element.
        if (isDroppingOverDesignerElementBottomHalf) {
          indexForNewElement++;
        }

        addElement(indexForNewElement, newElement);

        return;
      }

      // =====================================================
      // SCENARIO 3:
      // Drag an EXISTING element from Designer and drop it
      // at a NEW position in the Designer.
      // =====================================================

      if (isDesignerElement && isDroppingOverDesignerElement) {
        const activeId = active.data.current?.elementId;
        const overId = over.data.current?.elementId;

        if (!activeId || !overId) return;

        // Find the current position of dragged element.
        const activeElementIndex = elements.findIndex(
          (el) => el.id === activeId,
        );

        // Find the position of the element over which
        // the dragged element is being dropped.
        const overElementIndex = elements.findIndex((el) => el.id === overId);

        if (activeElementIndex === -1 || overElementIndex === -1) {
          return;
        }

        // Prevent unnecessary movement when
        // an element is dropped over itself.
        if (activeId === overId) return;

        // Get the element that needs to be moved.
        const activeElement = elements[activeElementIndex];

        // Default: Insert before the target element.
        let indexForNewElement = overElementIndex;

        // If dropped on bottom half,
        // insert after the target element.
        if (isDroppingOverDesignerElementBottomHalf) {
          indexForNewElement++;
        }

        // IMPORTANT:
        // Removing an element changes the array indexes.
        // If the dragged element is before the target index,
        // we must decrease the insertion index by 1.
        if (activeElementIndex < indexForNewElement) {
          indexForNewElement--;
        }

        // Remove the element from its original position.
        removeElement(activeId);

        // Insert the same element at its new position.
        addElement(indexForNewElement, activeElement);

        return;
      }
    },
  });

  return (
    <div className="flex h-full min-h-0 w-full gap-4 overflow-hidden p-4 lg:gap-5 lg:p-5">
      {/* Main Designer Area */}
      <div
        className="flex min-h-0 min-w-0 flex-1"
        onClick={() => {
          if (selectedElement) {
            setSelectedElement(null);
          }
        }}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "mx-auto flex h-full min-h-0 w-full max-w-[920px] flex-col items-center justify-start overflow-y-auto rounded-2xl border border-border/70 bg-card/90 shadow-lg shadow-foreground/[0.04] backdrop-blur-sm transition-all",
            isOver && "ring-4 ring-primary ring-inset",
          )}
        >
          {/* Empty Designer Message */}
          {!isOver && elements.length === 0 && (
            <p className="mt-5 flex h-40 w-[calc(100%-2.5rem)] items-center justify-center rounded-xl border-2 border-dashed border-primary/25 bg-primary/[0.025] text-lg font-medium text-muted-foreground">
              Drop Here
            </p>
          )}

          {/* Empty Designer Drop Indicator */}
          {isOver && elements.length === 0 && (
            <div className="w-full p-5">
              <div className="h-[120px] w-full rounded-xl border-2 border-dashed border-primary/60 bg-primary/10" />
            </div>
          )}

          {/* Render Designer Elements */}
          {elements.length > 0 && (
            <div className="flex w-full flex-col gap-3 p-5">
              {elements.map((element) => (
                <DesignerElementWrapper key={element.id} element={element} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="h-full min-h-0 w-[320px] shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-lg shadow-foreground/[0.04]">
        <DesignerSidebar />
      </div>
    </div>
  );
}

// =====================================================
// DESIGNER ELEMENT WRAPPER
//
// Each element contains:
// 1. Top Half Droppable Area
// 2. Bottom Half Droppable Area
// 3. Draggable Handler
// 4. Delete Button
// =====================================================

function DesignerElementWrapper({ element }: { element: FormElementInstance }) {
  const { removeElement, setSelectedElement } = useDesigner();

  const [mouseIsOver, setMouseIsOver] = useState(false);

  const DesignerElement = FormElements[element.type].designerComponent;

  // =====================================================
  // TOP HALF DROP ZONE
  // Dropping here inserts an element BEFORE this element.
  // =====================================================

  const { setNodeRef: setTopHalfNodeRef, isOver: isTopHalfOver } = useDroppable(
    {
      id: element.id + "-top",
      data: {
        type: element.type,
        elementId: element.id,
        isTopHalfDesignerElement: true,
      },
    },
  );

  // =====================================================
  // BOTTOM HALF DROP ZONE
  // Dropping here inserts an element AFTER this element.
  // =====================================================

  const { setNodeRef: setBottomHalfNodeRef, isOver: isBottomHalfOver } =
    useDroppable({
      id: element.id + "-bottom",
      data: {
        type: element.type,
        elementId: element.id,
        isBottomHalfDesignerElement: true,
      },
    });

  // =====================================================
  // DRAGGABLE HANDLER
  // Used for moving existing Designer elements.
  // =====================================================

  const {
    setNodeRef: setDragHandlerNodeRef,
    listeners,
    attributes,
    isDragging,
  } = useDraggable({
    id: element.id + "-drag-handler",
    data: {
      type: element.type,
      elementId: element.id,
      isDesignerElement: true,
    },
  });

  if (isDragging) return null;

  return (
    <div
      ref={setDragHandlerNodeRef}
      {...listeners}
      {...attributes}
      className="relative flex h-[120px] flex-col rounded-xl border border-border/80 bg-card text-foreground shadow-sm transition-all hover:cursor-pointer hover:border-primary/40 hover:shadow-md"
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedElement(element);
      }}
    >
      {/* Top Half Drop Zone */}
      <div
        ref={setTopHalfNodeRef}
        className="absolute h-1/2 w-full rounded-t-xl"
      />

      {/* Bottom Half Drop Zone */}
      <div
        ref={setBottomHalfNodeRef}
        className="absolute bottom-0 h-1/2 w-full rounded-b-xl"
      />

      {/* Hover Actions */}
      {mouseIsOver && (
        <>
          {/* Delete Button */}
          <div className="absolute right-0 h-full z-10">
            <Button
              variant="destructive"
              className="flex h-full cursor-pointer justify-center rounded-l-none shadow-sm"
              onClick={(e) => {
                e.stopPropagation();
                removeElement(element.id);
              }}
            >
              <BiSolidTrash className="h-6 w-6" />
            </Button>
          </div>

          {/* Hover Instruction */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <p className="rounded-full border border-border/70 bg-background/95 px-3 py-1.5 text-sm font-medium text-foreground shadow-sm">
              Click for properties or Drag to move
            </p>
          </div>
        </>
      )}

      {/* Top Half Drop Indicator */}
      {isTopHalfOver && (
        <div className="absolute top-0 z-20 h-1 w-full rounded-full bg-primary shadow-sm" />
      )}

      {/* Actual Designer Element */}
      <div
        className={cn(
          "pointer-events-none flex h-[120px] w-full items-center rounded-xl bg-background/80 px-4 py-2 opacity-100",
          mouseIsOver && "opacity-40",
        )}
      >
        <DesignerElement elementInstance={element} />
      </div>

      {/* Bottom Half Drop Indicator */}
      {isBottomHalfOver && (
        <div className="absolute bottom-0 z-20 h-1 w-full rounded-full bg-primary shadow-sm" />
      )}
    </div>
  );
}
