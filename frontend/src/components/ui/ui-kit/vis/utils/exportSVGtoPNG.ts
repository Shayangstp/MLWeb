type ExportSvgToPngOptions = {
  filename?: string;
  scale?: number;
  background?: string;
};

export async function exportSvgToPng(
  svgEl: SVGSVGElement,
  opts: ExportSvgToPngOptions | string = "chart.png",
) {
  const options: ExportSvgToPngOptions = typeof opts === "string" ? { filename: opts } : opts;

  const filename = options.filename ?? "chart.png";
  const scale = options.scale ?? 2;
  const background = options.background;

  // clone so we can safely mutate
  const cloned = svgEl.cloneNode(true) as SVGSVGElement;

  // Ensure namespace
  cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cloned.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");

  // inline computed styles so tailwind vars survive serialization
  const srcNodes = Array.from(svgEl.querySelectorAll<SVGGraphicsElement>("*"));
  const dstNodes = Array.from(cloned.querySelectorAll<SVGGraphicsElement>("*"));

  for (let i = 0; i < srcNodes.length; i++) {
    const src = srcNodes[i];
    const dst = dstNodes[i];
    if (!dst) continue;

    const cs = window.getComputedStyle(src);

    const fill = cs.fill;
    const stroke = cs.stroke;

    // only override if it actually paints something
    if (fill && fill !== "none") dst.setAttribute("fill", fill);
    if (stroke && stroke !== "none") {
      dst.setAttribute("stroke", stroke);
      dst.setAttribute("stroke-width", cs.strokeWidth);
      dst.setAttribute("stroke-linecap", cs.strokeLinecap);
      dst.setAttribute("stroke-linejoin", cs.strokeLinejoin);
      dst.setAttribute("stroke-dasharray", cs.strokeDasharray);
    }

    // text styling (axis labels, ticks, legend)
    if (dst.tagName.toLowerCase() === "text") {
      dst.setAttribute("font-family", cs.fontFamily);
      dst.setAttribute("font-size", cs.fontSize);
      dst.setAttribute("font-weight", cs.fontWeight);
      // also ensure text fill is not lost
      if (fill && fill !== "none") dst.setAttribute("fill", fill);
    }

    // opacity matters for grid/axes
    if (cs.opacity && cs.opacity !== "1") dst.setAttribute("opacity", cs.opacity);
  }

  // set explicit size for export
  const vb = svgEl.viewBox?.baseVal;
  const w = (vb?.width || svgEl.clientWidth || svgEl.getBoundingClientRect().width) * scale;
  const h = (vb?.height || svgEl.clientHeight || svgEl.getBoundingClientRect().height) * scale;

  // If viewBox not present, set one so export is stable
  if (!vb || vb.width === 0 || vb.height === 0) {
    const bw = svgEl.clientWidth || svgEl.getBoundingClientRect().width;
    const bh = svgEl.clientHeight || svgEl.getBoundingClientRect().height;
    cloned.setAttribute("viewBox", `0 0 ${Math.max(1, bw)} ${Math.max(1, bh)}`);
  }

  // optional solid background (insert rect as first child)
  if (background) {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", "0");
    rect.setAttribute("y", "0");
    rect.setAttribute("width", "100%");
    rect.setAttribute("height", "100%");
    rect.setAttribute("fill", background);
    cloned.insertBefore(rect, cloned.firstChild);
  }

  // serialize
  const xml = new XMLSerializer().serializeToString(cloned);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.decoding = "async";

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to load SVG image"));
    img.src = url;
  });

  // draw into canvas
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  URL.revokeObjectURL(url);

  // download
  const pngUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = pngUrl;
  a.download = filename;
  a.click();
}
