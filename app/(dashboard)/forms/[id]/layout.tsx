import React from "react";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex flex-col  h-[calc(100dvh-4rem)] min-h-0 w-full grow overflow-hidden">
      {children}
    </div>
  );
}

export default Layout;
