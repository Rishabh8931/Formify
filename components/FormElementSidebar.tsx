import React from "react";
import { FormElements } from "./FormElement";
import SidebarBtnElement from "./SidebarBtnElement";

function FormElementSidebar() {
  return (
    <div className="space-y-4 p-5">
      <h2 className="text-sm font-semibold tracking-wide text-foreground">
        Elements
      </h2>
      <SidebarBtnElement formElement={FormElements.TextField} />
    </div>
  );
}

export default FormElementSidebar;
