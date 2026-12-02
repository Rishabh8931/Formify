import { FormElements } from "./FormElement";
import useDesigner from "./hooks/useDesigner";
import SidebarBtnElement from "./SidebarBtnElement";
import FormElementsSidebar from "./FormElementSidebar";
import PropertiesFormSidebar from "./PropertiesFormSidebar";

export default function DesignerSidebar() {
  const { selectedElement } = useDesigner();
  return (
    <aside className="flex h-full min-h-0 w-full flex-col gap-2 overflow-y-auto bg-background">
      {!selectedElement && <FormElementsSidebar />}
      {selectedElement && <PropertiesFormSidebar />}
    </aside>
  );
}
