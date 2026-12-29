"use client";
import { useState } from "react";
import { pdfCatalog, COMING_SOON } from "@/lib/pdfCatalog";
import ToolSearch from "./ToolSearch";

const tools = Object.values(pdfCatalog).filter(
  (tool) => !COMING_SOON.has(tool.id),
);

export default function HeaderSearch() {
  const [version, reset] = useState(0);
  return (
    <div
      className="relative w-[min(46vw,210px)]"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          reset((n) => n + 1);
      }}
    >
      <ToolSearch key={version} pdf={tools} />
    </div>
  );
}
