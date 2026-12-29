"use client";

import { imageEvent } from "./image-tools/events";
import Link from "next/link";
import { useState } from "react";
import { imageTools } from "./image-tools/catalog";

type Tool = { name: string; desc: string; route: string };
const synonyms: Record<string, string> = {
  "/remove-background": "bg remover erase cutout transparent",
  "/change-background": "replace bg color white",
  "/compress-image": "reduce photo size kb mb smaller jpeg",
  "/resize-image": "resizer dimensions resolution pixels",
  "/change-image-dpi": "print density 300 dpi",
  "/merge-pdf": "combine join",
  "/split-pdf": "separate divide",
  "/compress-pdf": "reduce size smaller kb mb",
  "/pdf-to-ppt": "powerpoint",
  "/jpg-to-pdf": "photo image jpeg png",
};
const images = imageTools.map((t) => ({ ...t, route: "/" + t.slug }));
function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(photo|picture|images|photos)\b/g, "image")
    .replace(/\bjpeg\b/g, "jpg")
    .trim();
}
export default function ToolSearch({ pdf = [] }: { pdf?: Tool[] }) {
  function recordSelection(route: string) {
    imageEvent("tool_searched", route.slice(1), {
      source: pdf.length ? "header" : "directory",
    });
  }
  const [query, setQuery] = useState("");
  const text = normalize(query);
  const matches = text
    ? [...pdf, ...images]
        .map((tool) => {
          const title = normalize(tool.name + " " + tool.route);
          const words = normalize(
            title +
              " " +
              tool.desc +
              " " +
              (synonyms[tool.route] || "") +
              " " +
              (images.some((i) => i.route === tool.route) ? "image" : "pdf"),
          );
          const terms = text.split(" ");
          const score = terms.every((t) => words.includes(t))
            ? 1 +
              terms.filter((t) => title.includes(t)).length +
              (title.includes(text) ? 5 : 0)
            : 0;
          return { tool, score };
        })
        .filter((t) => t.score)
        .sort((a, b) => b.score - a.score)
    : [];
  const label = pdf.length
    ? "Search PDF and image tools"
    : "Search image tools";
  return (
    <div
      role="search"
      className={
        pdf.length ? "w-full text-left" : "w-full max-w-xl mb-6 text-left"
      }
    >
      <div className="relative">
        <input
          type="search"
          aria-label={label}
          placeholder={pdf.length ? "Search tools…" : label + "…"}
          value={query}
          className="w-full rounded-lg px-4 py-2 border text-base"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              matches.length === 1
            ) {
              recordSelection(matches[0].tool.route);
              window.location.assign(matches[0].tool.route);
            }
          }}
        />
      </div>
      <div
        hidden={!query.trim()}
        className={
          pdf.length
            ? "absolute top-full -right-14 lg:right-0 mt-2 rounded-lg shadow-xl p-3 w-[min(90vw,380px)]"
            : ""
        }
        style={
          pdf.length
            ? {
                background: "var(--surface)",
                border: "1px solid var(--border)",
              }
            : undefined
        }
      >
        <div
          role="status"
          className="text-sm"
          style={{ color: "var(--text-soft)" }}
        >
          {query.trim() && (
            <p className="mt-2">
              {matches.length
                ? matches.length +
                  (matches.length === 1 ? " tool found" : " tools found")
                : "No matching tools. Try a different name or task."}
            </p>
          )}
        </div>
        {matches.length > 0 && (
          <ul
            className="mt-2 max-h-64 overflow-auto rounded-lg"
            style={{ background: "var(--bg)" }}
          >
            {matches.map(({ tool }) => (
              <li key={tool.route}>
                <Link
                  href={tool.route}
                  onClick={() => recordSelection(tool.route)}
                  prefetch={false}
                  className="block px-4 py-3 hover:underline focus:underline"
                >
                  <span className="font-semibold">{tool.name}</span>
                  <span
                    className="block text-sm"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {tool.desc}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
