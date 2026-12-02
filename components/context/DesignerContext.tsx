"use client";

import { FormElementInstance } from "../FormElement";
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
} from "react";

type DesignerContextType = {
  elements: FormElementInstance[];
  addElement: (index: number, element: FormElementInstance) => void;
  removeElement: (index: string) => void;

  selectedElement: FormElementInstance | null;
  setSelectedElement: Dispatch<SetStateAction<FormElementInstance | null>>;
  setElements: Dispatch<SetStateAction<FormElementInstance[]>>;
  updateElement: (id: string, updatedElement: FormElementInstance) => void;
};

export const DesignerContext = createContext<DesignerContextType | null>(null);

export default function DesignerContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [elements, setElements] = useState<FormElementInstance[]>([]);
  const [selectedElement, setSelectedElement] =
    useState<FormElementInstance | null>(null);

  const addElement = (index: number, element: FormElementInstance) => {
    setElements((prevElements) => {
      const newElements = [...prevElements];
      newElements.splice(index, 0, element);
      return newElements;
    });
  };

  const removeElement = (index: string) => {
    setElements((prevElements) => {
      const newElements = prevElements.filter(
        (element) => element.id !== index,
      );
      return newElements;
    });
  };

  const updateElement = (id: string, updatedElement: FormElementInstance) => {
    setElements((prevElements) => {
      const newElements = [...prevElements];
      const index = newElements.findIndex((element) => element.id === id);
      if (index !== -1) {
        newElements[index] = updatedElement;
      }
      return newElements;
    });
  };

  return (
    <DesignerContext.Provider
      value={{
        elements,
        addElement,
        removeElement,
        selectedElement,
        setSelectedElement,
        updateElement,
        setElements,
      }}
    >
      {children}
    </DesignerContext.Provider>
  );
}
