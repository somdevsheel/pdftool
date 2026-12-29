let session, runtime;

export async function cut(image) {
  if (!session) {
    const ort = await import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ "/image-tools/ort.mjs"
    );
    runtime = ort;
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmBinary = new Uint8Array(
      await (await fetch("/image-tools/runtime.wasm")).arrayBuffer(),
    );
    session = await ort.InferenceSession.create("/image-tools/net.onnx", {
      executionProviders: ["wasm"],
    });
  }
  const c = document.createElement("canvas"),
    t = c.getContext("2d"),
    n = 320 * 320;
  c.width = c.height = 320;
  t.drawImage(image, 0, 0, 320, 320);
  const pixels = t.getImageData(0, 0, 320, 320),
    p = pixels.data,
    input = new Float32Array(n * 3);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < n; i++)
      input[j * n + i] =
        (p[4 * i + j] / 255 - [0.485, 0.456, 0.406][j]) /
        [0.229, 0.224, 0.225][j];
  const result = await session.run({
    [session.inputNames[0]]: new runtime.Tensor(
      "float32",
      input,
      [1, 3, 320, 320],
    ),
  });
  const m = result[session.outputNames[0]].data;
  let min = 1,
    max = 0;
  for (let v of m) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  if (max - min < 0.01)
    throw Error("No clear subject found. Try a photo with stronger contrast.");
  for (let i = 0; i < n; i++)
    p[i * 4 + 3] = (255 * ((m[i] - min) / (max - min) - 0.04)) / 0.92;
  t.putImageData(pixels, 0, 0);
  const out = document.createElement("canvas");
  out.width = image.width;
  out.height = image.height;
  const ctx = out.getContext("2d");
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(c, 0, 0, out.width, out.height);
  return out;
}
export async function png(canvas, dpi) {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
  const a = new Uint8Array(await blob.arrayBuffer()),
    v = new DataView(a.buffer);
  const chunk = new Uint8Array(21),
    d = new DataView(chunk.buffer);
  d.setUint32(0, 9);
  chunk.set([112, 72, 89, 115], 4);
  d.setUint32(8, Math.round(dpi / 0.0254));
  d.setUint32(12, d.getUint32(8));
  chunk[16] = 1;
  let crc = -1;
  for (let b of chunk.subarray(4, 17)) {
    crc ^= b;
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  d.setUint32(17, ~crc);
  let parts = [a.subarray(0, 33), chunk];
  for (let i = 33; i < a.length;) {
    let end = i + 12 + v.getUint32(i);
    if (v.getUint32(i + 4) !== 0x70485973) parts.push(a.subarray(i, end));
    i = end;
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
