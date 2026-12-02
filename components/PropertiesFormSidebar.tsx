import useDesigner from "./hooks/useDesigner";
import { FormElements } from "./FormElement";
import { Button } from "./ui/button";
import { AiOutlineClose } from "react-icons/ai";
import { Separator } from "./ui/separator";

function PropertiesFormSidebar() {
  const { selectedElement, setSelectedElement } = useDesigner();

  if (!selectedElement) {
    return null;
  }

  const PropertiesForm = FormElements[selectedElement.type].propertiesComponent;

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm font-semibold tracking-wide text-foreground">
          Element properties
        </p>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => setSelectedElement(null)}
        >
          <AiOutlineClose />
        </Button>
      </div>

      <Separator />

      <PropertiesForm
        key={selectedElement.id}
        elementInstance={selectedElement}
      />
    </div>
  );
}

export default PropertiesFormSidebar;
