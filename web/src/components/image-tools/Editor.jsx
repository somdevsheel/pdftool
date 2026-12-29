"use client";
import { imageEvent } from "./events";
import "./editor.css";
import React, { useState, useRef, useLayoutEffect } from "react";
import { cut, png } from "./mask";
const presets = ["Original", "1:1", "4:3", "16:9", "9:16", "Custom"];
export default function Editor({ tool }) {
  const root = useRef(null);
  const isStudio = ["remove-background", "change-background"].includes(
    tool.slug,
  );
  const api = useRef(null);
  const [loaded, setLoaded] = useState(false),
    [working, setWorking] = useState(false),
    [removed, setRemoved] = useState(false),
    [format, setFormat] = useState("JPG"),
    [selected, setSelected] = useState("Original");
  const [studio, setStudio] = useState(isStudio);
  const [fill, setFill] = useState("");
  const [advanced, setAdvanced] = useState(false);
  useLayoutEffect(() => {
    let input = "";
    let sourceBytes = 0;
    const report = (event, data) => imageEvent(event, tool.slug, data);
    let backdrop = null,
      request = 0;
    function background(value) {
      request++;
      const previousKind =
        typeof backdrop === "string"
          ? "color"
          : backdrop
            ? "photo"
            : "transparent";
      const kind =
        typeof value === "string" ? "color" : value ? "photo" : "transparent";
      backdrop?.close?.();
      backdrop = value;
      setFill(typeof value === "string" ? value : value ? "photo" : "");
      if (!value && mask) change("PNG");
      else render();
      // Group live color-picker updates into one change per background mode.
      if (mask && (kind !== previousKind || kind === "photo"))
        report("background_changed", { background: kind });
    }
    async function upload(f) {
      if (!f || !mask) return;
      const token = ++request;
      try {
        const photo = await createImageBitmap(f);
        if (token !== request || !mask || busy) {
          photo.close();
          return;
        }
        background(photo);
      } catch {
        report("processing_failed", { stage: "background_upload" });
        msg.textContent = "Choose a valid background photo.";
      }
    }
    const panel = root.current;
    let mask = null,
      transparent = false,
      previous = "JPG";
    function change(f) {
      transparent = f === "PNG";
      setFormat(f);
      render();
    }
    async function toggle() {
      if (busy || !img) return;
      if (mask) {
        mask = null;
        background(null);
        setRemoved(false);
        change(previous);
        return;
      }
      previous = transparent ? "PNG" : "JPG";
      busy = true;
      setWorking(true);
      panel.inert = true;
      try {
        await new Promise((r) => setTimeout(r, 60));
        mask = await cut(img);
        setRemoved(true);
        busy = false;
        change("PNG");
        report("background_removed");
      } catch (e) {
        report("processing_failed", { stage: "cutout" });
        console.error(e);
        msg.textContent = e.message;
      } finally {
        busy = false;
        setWorking(false);
        panel.inert = false;
      }
    }
    api.current = { background, upload, selectRatio, toggle, change };

    const $ = (id) => panel.querySelector("#" + id),
      [w, h, dpi, size, unit, mode, zoom, zone, save, msg, file] =
        "w h dpi size unit mode zoom zone save status file".split(" ").map($),
      cv = panel.querySelector("canvas");
    let img,
      nameBase,
      rot = 0,
      x = 0,
      y = 0,
      ratio = "Original",
      busy = false,
      drag,
      seq = 0;
    const dims = () =>
      rot % 2 ? [img.height, img.width] : [img.width, img.height];
    function selectRatio(r) {
      ratio = r;
      setSelected(r);
      x = y = 0;
      zoom.value = 1;
      if (img && r !== "Custom") {
        let [a, b] = dims();
        if (r === "Original") {
          w.value = a;
          h.value = b;
        } else {
          let [u, v] = r.split(":").map(Number),
            k = Math.max(1, Math.floor(Math.min(a / u, b / v)));
          w.value = k * u;
          h.value = k * v;
        }
      }
      render();
    }
    function reset() {
      mask = null;
      background(null);
      setRemoved(false);
      change("JPG");
      rot = 0;
      mode.selectedIndex = unit.selectedIndex = 0;
      size.value = "";
      dpi.value = 300;
      w.value = h.value = "";
      selectRatio("Original");
      if (tool.slug === "jpg-to-png") change("PNG");
      if (tool.slug === "compress-image") unit.selectedIndex = 1;
    }
    $("reset").onclick = reset;
    function paint(c, W, H) {
      c.width = W;
      c.height = H;
      let t = c.getContext("2d"),
        [a, b] = dims(),
        s =
          mode.selectedIndex === 0
            ? Math.max(W / a, H / b) * Number(zoom.value)
            : Math.min(W / a, H / b);
      let A = mode.selectedIndex === 2 ? W : a * s,
        B = mode.selectedIndex === 2 ? H : b * s;
      if (!transparent) {
        t.fillStyle = "white";
        t.fillRect(0, 0, W, H);
      }
      t.imageSmoothingQuality = "high";
      if (typeof backdrop === "string") {
        t.fillStyle = backdrop;
        t.fillRect(0, 0, W, H);
      } else if (backdrop) {
        const k = Math.max(W / backdrop.width, H / backdrop.height);
        const bw = backdrop.width * k,
          bh = backdrop.height * k;
        t.drawImage(backdrop, (W - bw) / 2, (H - bh) / 2, bw, bh);
      }
      let dx = Math.max(0, (A - W) / 2),
        dy = Math.max(0, (B - H) / 2);
      t.translate(W / 2 + x * dx, H / 2 + y * dy);
      t.rotate((rot * Math.PI) / 2);
      let [u, v] = rot % 2 ? [B, A] : [A, B];
      t.drawImage(mask || img, -u / 2, -v / 2, u, v);
      return [dx, dy];
    }
    let limits;
    function render() {
      save.disabled = true;
      zoom.disabled = !!mode.selectedIndex;
      if (!img) return;
      let W = +w.value,
        H = +h.value,
        D = +dpi.value;
      cv.hidden =
        ![W, H].every((n) => Number.isInteger(n) && n > 0 && n <= 16000) ||
        W * H > 32e6;
      if (cv.hidden) {
        msg.textContent =
          "Enter whole pixel dimensions up to 16,000 per side and 32 MP total.";
        return;
      }
      let f = Math.min(1, 1400 / Math.max(W, H));
      limits = paint(
        cv,
        Math.max(1, Math.round(W * f)),
        Math.max(1, Math.round(H * f)),
      );
      $("info").textContent =
        W + " × " + H + " px" + (mode.selectedIndex ? "" : " · Drag to crop");
      if (!Number.isInteger(D) || D < 1 || D > 65535) {
        msg.textContent = "Enter a whole DPI from 1 to 65535.";
        return;
      }
      let n = target();
      if (
        (!transparent && size.validity.badInput) ||
        (n !== null &&
          (!(n >= 1 && n <= 5e7) || Math.abs(n - Math.round(n)) > 1e-7))
      ) {
        msg.textContent =
          "Choose a whole number of bytes from 1 to 50,000,000.";
        return;
      }
      msg.textContent =
        (W / D).toFixed(2) +
        " × " +
        (H / D).toFixed(2) +
        " in at " +
        D +
        " DPI · " +
        (n
          ? Math.round(n).toLocaleString() + " bytes"
          : transparent
            ? "Lossless PNG"
            : "92% quality");
      save.disabled = busy;
    }
    function target() {
      if (transparent) return null;
      return size.value === ""
        ? null
        : +size.value * [1e6, 1e3, 1][unit.selectedIndex];
    }
    for (let el of [w, h]) el.oninput = () => selectRatio("Custom");
    for (let el of [zoom, mode, dpi, size, unit]) el.oninput = render;
    $("rotate").onclick = () => {
      rot = (rot + 1) % 4;
      selectRatio(ratio);
    };
    cv.onpointerdown = (e) => {
      cv.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, x, y];
    };
    cv.onlostpointercapture = () => (drag = null);
    cv.onpointermove = (e) => {
      if (!drag) return;
      let shift = (d, l, v) => (l ? Math.max(-1, Math.min(1, v + d / l)) : 0);
      x = shift(
        ((e.clientX - drag[0]) * cv.width) / cv.clientWidth,
        limits[0],
        drag[2],
      );
      y = shift(
        ((e.clientY - drag[1]) * cv.height) / cv.clientHeight,
        limits[1],
        drag[3],
      );
      render();
    };
    async function load(f) {
      if (!f || busy) return;
      let id = ++seq;
      try {
        if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw Error();
        let im = await createImageBitmap(f);
        if (id !== seq || busy) {
          im.close();
          return;
        }
        let initial = !img;
        img?.close();
        img = im;
        input = f.type.split("/")[1];
        sourceBytes = f.size;
        mask = null;
        background(null);
        setRemoved(false);
        setLoaded(true);
        nameBase = f.name.replace(/\.[^.]*$/, "");
        $("empty").hidden = true;
        $("tools").hidden = $("replace").hidden = false;
        rot = 0;
        if (ratio === "Custom" && (!w.value || !h.value) && initial) {
          w.value = im.width;
          h.value = im.height;
        }
        selectRatio(ratio);
        report("image_uploaded", { input });
        if (panel.dataset.studio === "true") await toggle();
        else if (tool.slug === "change-image-dpi") dpi.focus();
        else if (tool.slug === "compress-image") size.focus();
      } catch {
        report("processing_failed", { stage: "open" });
        msg.textContent = "Could not open image. Try a valid JPG, PNG or WebP.";
      }
    }
    $("choose").onclick = $("replace").onclick = () => file.click();
    file.onchange = () => {
      load(file.files[0]);
      file.value = "";
    };
    zone.ondragover = (e) => {
      e.preventDefault();
      zone.classList.add("over");
    };
    zone.ondragleave = () => zone.classList.remove("over");
    zone.ondrop = (e) => {
      e.preventDefault();
      zone.classList.remove("over");
      load(e.dataTransfer.files[0]);
    };
    const paste = (e) => load(e.clipboardData.files[0]);
    document.addEventListener("paste", paste);
    reset();
    async function encode(c, q, D) {
      let blob = await new Promise((resolve) =>
        c.toBlob(resolve, "image/jpeg", q),
      );
      if (!blob) throw Error("Encoding failed. Try smaller dimensions.");
      let a = new Uint8Array(await blob.arrayBuffer());
      if (a[3] !== 224 || String.fromCharCode(...a.slice(6, 11)) !== "JFIF\0")
        throw Error("Use Edge or Chrome for JPEG density support.");
      a[13] = 1;
      new DataView(a.buffer).setUint16(14, D);
      new DataView(a.buffer).setUint16(16, D);
      return a;
    }
    async function make(c, D, n) {
      if (!n) return encode(c, 0.92, D);
      let lo = 1,
        hi = 100,
        best;
      while (lo <= hi) {
        let mid = (lo + hi) >> 1,
          a = await encode(c, mid / 100, D);
        if (a.length <= n) {
          best = a;
          lo = mid + 1;
        } else hi = mid - 1;
      }
      if (!best)
        throw Error(
          "This size is too small. Reduce pixel dimensions or increase the file size.",
        );
      let out = new Uint8Array(n),
        i = 4 + best[4] * 256 + best[5],
        left = n - best.length;
      out.set(best.subarray(0, i));
      while (left >= 4) {
        let k = Math.min(left, 65537);
        out.set([255, 254, (k - 2) >> 8, (k - 2) & 255], i);
        i += k;
        left -= k;
      }
      out.fill(255, i, i + left);
      out.set(best.subarray(4 + best[4] * 256 + best[5]), i + left);
      return out;
    }
    save.onclick = async () => {
      busy = true;
      panel.inert = true;
      msg.textContent = "Preparing image…";
      try {
        let c = document.createElement("canvas");
        paint(c, +w.value, +h.value);
        let a = transparent
            ? await png(c, +dpi.value)
            : await make(c, +dpi.value, Math.round(target())),
          link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([a], { type: transparent ? "image/png" : "image/jpeg" }),
        );
        link.download =
          nameBase +
          (mask ? "-cutout." : "-resized.") +
          (transparent ? "png" : "jpg");
        link.click();
        // A click starts the browser download. It cannot confirm a disk write.
        const output = transparent ? "png" : "jpeg";
        const [originalWidth, originalHeight] = dims();
        if (c.width !== originalWidth || c.height !== originalHeight)
          report("image_resized", { output });
        if (input !== output) report("image_converted", { input, output });
        if (
          !transparent &&
          a.length < sourceBytes &&
          (target() !== null || tool.slug === "compress-image")
        )
          report("image_compressed", { input, output });
        report("image_downloaded", { input, output });
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        msg.textContent =
          (transparent ? "PNG" : "JPG") +
          " ready · " +
          a.length.toLocaleString() +
          " bytes · " +
          dpi.value +
          " DPI";
      } catch (e) {
        report("processing_failed", { stage: "export" });
        msg.textContent = e.message;
      } finally {
        busy = false;
        panel.inert = false;
      }
    };

    return () => {
      document.removeEventListener("paste", paste);
      seq++;
      request++;
      img?.close();
      backdrop?.close?.();
    };
  }, []);
  return (
    <div className="freenoo-editor">
      <main ref={root} data-studio={studio}>
        <a href="/image-tools">← All image tools</a>
        <h1>
          {studio === isStudio
            ? tool.name
            : studio
              ? "Remove background"
              : "Resize image"}
        </h1>
        <p>
          {studio === isStudio
            ? tool.desc
            : studio
              ? "Choose a new background or keep the subject transparent."
              : "Set the dimensions and print resolution."}
        </p>
        <div className="editor-grid">
          <section>
            <div className="row">
              <h2>Preview</h2>
              <button className="link" id="replace" hidden>
                Replace image
              </button>
            </div>
            <div id="zone">
              <div id="empty">
                <svg width="180" height="132" viewBox="0 0 180 132">
                  <g transform="rotate(-12 86 68)">
                    <rect
                      x="29"
                      y="18"
                      width="111"
                      height="90"
                      rx="12"
                      fill="#cfbefd"
                    />
                  </g>
                  <g transform="rotate(8 94 70)">
                    <rect
                      x="41"
                      y="24"
                      width="112"
                      height="89"
                      rx="12"
                      fill="white"
                      stroke="#ded6fa"
                      strokeWidth="2"
                    />
                    <rect
                      x="49"
                      y="32"
                      width="96"
                      height="73"
                      rx="7"
                      fill="#eae5ff"
                    />
                    <circle cx="117" cy="51" r="10" fill="#ffac76" />
                    <path
                      d="M49 90L78 60Q82 56 86 61L127 105H56Q49 105 49 98"
                      fill="#a48af8"
                    />
                    <path
                      d="M72 105L115 69Q120 65 125 70L145 87V98Q145 105 138 105"
                      fill="#6641de"
                    />
                  </g>
                  <path
                    fill="#8966f7"
                    d="M21 21l3 9 9 3-9 3-3 9-3-9-9-3 9-3M157 5l2 7 7 2-7 2-2 7-2-7-7-2 7-2"
                  />
                </svg>
                <h3>Drop your image here</h3>
                <small>or paste an image from your clipboard</small>
                <button id="choose" className="primary">
                  ＋ &nbsp; Choose image
                </button>
              </div>
              <canvas hidden></canvas>
            </div>
            <input
              id="file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
            />
            <div className="row">
              <span id="info">Supports JPG, PNG and WebP</span>
              <div className="row" id="tools" hidden>
                <button id="rotate" title="Rotate clockwise">
                  ↻
                </button>
                <input
                  id="zoom"
                  aria-label="Zoom"
                  type="range"
                  min="1"
                  max="5"
                  step=".01"
                  defaultValue="1"
                />
              </div>
            </div>
            <div className="bg" hidden={studio}>
              <button
                disabled={!loaded || working}
                id="remove"
                onClick={() => api.current.toggle()}
              >
                {working
                  ? "Removing background…"
                  : removed
                    ? "↶ Restore background"
                    : "✦ Remove background"}
              </button>
              <small>
                {removed ? (
                  <button onClick={() => setStudio(true)}>
                    Change background →
                  </button>
                ) : (
                  "Automatic cutout · Processed locally"
                )}
              </small>
            </div>
          </section>
          <aside>
            <div hidden={!studio}>
              <h2>Background</h2>
              <button
                className="wide"
                disabled={!loaded || working}
                onClick={() => api.current.toggle()}
              >
                {working
                  ? "Removing background…"
                  : removed
                    ? "↶ Restore original"
                    : "✦ Remove background"}
              </button>
              <fieldset disabled={!removed || working}>
                <button
                  className={
                    "wide " +
                    (!fill && removed && format === "PNG" ? "active" : "")
                  }
                  onClick={() => api.current.background(null)}
                >
                  ▧ Transparent
                </button>
                <div className="label">Solid color</div>
                <div className="swatches">
                  {[
                    "#ffffff",
                    "#141423",
                    "#aacfff",
                    "#ffcedd",
                    "#ace9ce",
                    "#ffe39d",
                  ].map((color) => (
                    <button
                      key={color}
                      aria-label={color}
                      style={{ background: color }}
                      className={fill === color ? "chosen" : ""}
                      onClick={() => api.current.background(color)}
                    />
                  ))}
                </div>
                <label className="row">
                  Custom color
                  <input
                    type="color"
                    defaultValue="#7046ea"
                    onInput={(e) => api.current.background(e.target.value)}
                  />
                </label>
                <input
                  id="photo"
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    api.current.upload(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
                <button
                  className={"wide " + (fill === "photo" ? "active" : "")}
                  onClick={() => root.current.querySelector("#photo").click()}
                >
                  ＋ Upload background photo
                </button>
                <small>Photos are center-cropped to fill the frame.</small>
              </fieldset>
              <button
                className="link"
                style={{ marginTop: 16 }}
                onClick={() => setAdvanced(!advanced)}
              >
                {advanced ? "Hide" : "Show"} size and DPI settings
              </button>
            </div>
            <div hidden={studio && !advanced}>
              <div className="row">
                <h2>Export settings</h2>
                <button className="link" id="reset">
                  ↺ Reset
                </button>
              </div>
              <div className="label">Aspect ratio</div>
              <div id="ratios">
                {presets.map((r) => (
                  <button
                    key={r}
                    className={selected === r ? "active" : ""}
                    onClick={() => api.current.selectRatio(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="row pair">
                <div>
                  <label htmlFor="w">Width (px)</label>
                  <input
                    style={{ width: "100%" }}
                    type="number"
                    id="w"
                    placeholder="Auto"
                  />
                </div>
                ×
                <div>
                  <label htmlFor="h">Height (px)</label>
                  <input
                    style={{ width: "100%" }}
                    type="number"
                    id="h"
                    placeholder="Auto"
                  />
                </div>
              </div>
              <div className="row pair">
                <div>
                  <label htmlFor="mode">Image fit</label>
                  <select style={{ width: "100%" }} id="mode">
                    <option>Crop</option>
                    <option>Fit</option>
                    <option>Stretch</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="dpi">Resolution (DPI)</label>
                  <input
                    style={{ width: "100%" }}
                    id="dpi"
                    type="number"
                    defaultValue="300"
                  />
                </div>
              </div>
            </div>
            <label htmlFor="format">Download format</label>
            <select
              style={{ width: "100%" }}
              id="format"
              value={format}
              onChange={(e) => api.current.change(e.target.value)}
            >
              <option value="JPG">JPG · Flattened</option>
              <option value="PNG">PNG · Supports transparency</option>
            </select>
            <div hidden={format === "PNG"}>
              <label htmlFor="size">Exact file size</label>
              <div className="row">
                <input
                  style={{ flex: 1 }}
                  id="size"
                  type="number"
                  step="any"
                  placeholder="Optional"
                />
                <select id="unit" aria-label="Size unit">
                  <option>MB</option>
                  <option>KB</option>
                  <option>Bytes</option>
                </select>
              </div>
            </div>
            <button className="primary" id="save" disabled>
              ↓ &nbsp; Download {format}
            </button>
            <small id="status" role="status">
              JPG fills transparent areas with white. PNG preserves
              transparency.
            </small>
          </aside>
        </div>
        <details>
          <summary>How do cropping, file size and DPI work?</summary>Choose
          Custom and enter any pixel dimensions to define your own ratio. In
          Crop mode, drag the preview to reposition and use the slider to zoom.
          Fit keeps the whole picture with margins. Stretch can distort it.
          <br />
          PNG preserves transparency and uses lossless compression. For an exact
          JPG size, Framekit adjusts JPEG quality and fills unused bytes with
          JPEG comments or marker padding. Some services remove padding when
          reprocessing files. A larger target cannot add detail. Leave the size
          blank for 92% quality. DPI sets print density without changing the
          pixel count. Output is limited to 32 megapixels, 16,000 pixels per
          side and 50 MB for exact targets.
        </details>
      </main>
    </div>
  );
}
