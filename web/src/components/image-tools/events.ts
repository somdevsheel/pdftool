import { track } from "@vercel/analytics";
import { imageTools } from "./catalog";

type ImageEvent =
  | "image_uploaded"
  | "image_resized"
  | "image_compressed"
  | "background_removed"
  | "background_changed"
  | "image_converted"
  | "image_downloaded"
  | "tool_searched"
  | "processing_failed";

// Only predefined tool IDs and categorical properties. Never send file or search text.
export function imageEvent(
  event: ImageEvent,
  tool: string,
  properties: {
    input?: string;
    output?: string;
    stage?: "open" | "background_upload" | "cutout" | "export";
    background?: "photo" | "color" | "transparent";
    source?: "header" | "directory";
  } = {},
) {
  if (!imageTools.some((item) => item.slug === tool)) return;
  try {
    if (localStorage.getItem("freenoo.analytics") !== "allow") return;
    track(event, { tool, ...properties });
  } catch {
    // Analytics availability must never affect editing or navigation.
  }
}
