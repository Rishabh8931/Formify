"use client";

import { cn } from "@/lib/utils";
import {
  useDroppable,
  useDraggable,
  useDndMonitor,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useEffect, useState } from "react";
import DesignerSidebar from "./DesignerSidebar";
import { FormElementInstance, FormElements } from "./FormElement";
import useDesigner from "./hooks/useDesigner";
import { idGenerator } from "@/lib/idGenerator";
import { Button } from "./ui/button";
import { BiSolidTrash } from "react-icons/bi";

export default function Designer() {
  const { elements, addElement, selectedElement, setSelectedElement } =
    useDesigner();

  useEffect(() => {
    console.log("Designer elements updated:", elements);
  }, [elements]);

  const { isOver, setNodeRef } = useDroppable({
    id: "designer-drop-area",
    data: {
      isDesignerDropArea: true,
    },
  });

  useDndMonitor({
    onDragEnd: (event: DragEndEvent) => {
      const { active, over } = event;
      if (!active || !over) return;
      const isDesignerBtnElement = active.data.current?.isDesignerBtnElement;
      const isDesignerDropArea = over.data.current?.isDesignerDropArea;

      if (!isDesignerBtnElement || !isDesignerDropArea) return;

      const type = active.data.current?.type;
      const formElement = Object.values(FormElements).find(
        (element) => element.type === type,
      );

      if (!formElement) {
        console.error("Unsupported designer element type:", type);
        return;
      }

      const newElement = formElement.construct(idGenerator());
      console.log("New element:", newElement);
      addElement(0, newElement);
    },
  });

  return (
    <div className="flex h-full w-full min-h-0 overflow-hidden gap-4">
      {/* Main Designer Area */}
      <div
        className="flex min-w-0 flex-1"
        onClick={() => {
          if (selectedElement) {
            setSelectedElement(null);
          }
        }}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "mx-auto flex h-full w-full max-w-[920px] flex-col items-center justify-start overflow-y-auto rounded-xl bg-background transition-all",
            isOver && "ring-2 ring-primary/20",
          )}
        >
          {!isOver && elements.length === 0 && (
            <p className="mt-4 text-xl font-bold text-muted-foreground">
              Drop Here
            </p>
          )}

          {isOver && elements.length === 0 && (
            <div className="w-full p-4">
              <div className="h-[120px] w-full rounded-md bg-primary/20" />
            </div>
          )}

          {elements.length > 0 && (
            <div className="flex flex-col  w-full gap-2 p-4">
              {elements.map((element) => (
                <DesignerElementWrapper key={element.id} element={element} />
              ))}{" "}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="h-full w-[320px] shrink-0 overflow-y-auto border-l">
        <DesignerSidebar />
      </div>
    </div>
  );
}

function DesignerElementWrapper({ element }: { element: FormElementInstance }) {
  const { removeElement, selectedElement, setSelectedElement } = useDesigner();

  const [mouseIsOver, setMouseIsOver] = useState<boolean>(false);
  const DesignerElement = FormElements[element.type].designerComponent;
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

  const { setNodeRef: setBottomHalfNodeRef, isOver: isBottomHalfOver } =
    useDroppable({
      id: element.id + "-bottom",
      data: {
        type: element.type,
        elementId: element.id,
        isBottomHalfDesignerElement: true,
      },
    });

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
      className="relative h-[120px] flex flex-col text-foreground
    hover:cursor-pointer rounded-md ring-1 ring-accent ring-inset
    "
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedElement(element);
      }}
    >
      <div
        ref={setTopHalfNodeRef}
        className="absolute w-full h-1/2 rounded-t-md"
      ></div>
      <div
        ref={setBottomHalfNodeRef}
        className="absolute bottom-0 w-full h-1/2 rounded-b-md"
      ></div>

      {mouseIsOver && (
        <>
          <div className="absolute right-0 h-full">
            <Button
              variant={"outline"}
              className="flex justify-center h-full border rounded-md rounded-l-none bg-red-500 text-white hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-600 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                removeElement(element.id);
              }}
            >
              <BiSolidTrash className="h-6 w-6" />
            </Button>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ">
            <p className="text-muted-foreground text-sm animate-pulse">
              Click for properties or Drag to move
            </p>
          </div>
        </>
      )}

      {isTopHalfOver && (
        <div className="absolute top-0 w-full rounded-md h-[7px] bg-primary rounded-b-none" />
      )}

      <div
        className={cn(
          "w-full h-[120px] flex items-center rounded-md bg-accent/20 px-4 py-2 pointer-events-none opacity-100",
          mouseIsOver && "opacity-20",
        )}
      >
        {<DesignerElement elementInstance={element} />}
      </div>
      {isBottomHalfOver && (
        <div className="absolute bottom-0 w-full rounded-md h-[7px] bg-primary rounded-t-none" />
      )}
    </div>
  );
}
