import { createIcons, Download, Redo2, Undo2 } from "lucide";
import Oklume from "oklume";
import "oklume/style.css";
import "./style.css";

createIcons({ icons: { Download, Redo2, Undo2 } });

const input = document.querySelector<HTMLTextAreaElement>("#emoji-text")!;
const fontOptions = document.querySelector("#emoji-font")!;
const comparison = document.querySelector<HTMLDetailsElement>("#font-comparison")!;
const samples = comparison.querySelector(".font-samples")!;
const fontStatus = document.querySelector("#font-status")!;
const canvas = document.querySelector<HTMLCanvasElement>("#light-preview")!;
const darkCanvas = document.querySelector<HTMLCanvasElement>("#dark-preview")!;
const darkContext = darkCanvas.getContext("2d")!;
const download = document.querySelector<HTMLAnchorElement>("#download")!;
const context = canvas.getContext("2d")!;

for (const preview of [canvas, darkCanvas]) {
  preview.addEventListener("dragstart", (event) => {
    const { dataTransfer } = event;
    if (download.hidden || !dataTransfer) {
      event.preventDefault();
      return;
    }

    const mimeType = "image/png";
    const bytes = Uint8Array.from(atob(download.href.split(",")[1]), (byte) => byte.charCodeAt(0));
    dataTransfer.effectAllowed = "copy";
    dataTransfer.items.add(new File([bytes], download.download, { type: mimeType }));
    // Chromium uses DownloadURL for drops onto file managers.
    dataTransfer.setData("DownloadURL", `${mimeType}:${download.download}:${download.href}`);
  });
}

let renderVersion = 0;

let textColor = "#000";

async function render() {
  const version = ++renderVersion;
  const text = input.value;
  const selectedFont = fontOptions.querySelector<HTMLInputElement>(":checked")!;
  const fontStyle = `${selectedFont.dataset.weight ?? "700"} 100px`;
  const families = selectedFont.value.split(", ");
  context.clearRect(0, 0, canvas.width, canvas.height);
  darkContext.clearRect(0, 0, darkCanvas.width, darkCanvas.height);
  download.hidden = true;
  download.removeAttribute("href");
  canvas.draggable = darkCanvas.draggable = false;
  fontStatus.textContent = "";
  if (!text.trim()) return;

  fontStatus.textContent = "フォントを読み込み中…";
  const characters = new Set(text.replace(/[\s\p{Default_Ignorable_Code_Point}]/gu, ""));
  const coverage = await Promise.all(
    Array.from(characters, async (character) => {
      for (const family of families) {
        const faces = await document.fonts.load(`${fontStyle} ${family}`, character);
        if (faces.length) return true;
      }
      return false;
    }),
  ).catch(() => null);
  if (version !== renderVersion) return;
  fontStatus.textContent = "";
  if (!coverage) {
    fontStatus.textContent = "フォントの読み込みに失敗したため、代替フォントで表示しています。";
  } else if (coverage.includes(false)) {
    fontStatus.textContent = "選択したフォントで表示できない文字は、代替フォントで表示しています。";
  }
  if (!drawEmoji(context, text, `${fontStyle} ${selectedFont.value}, sans-serif`, textColor))
    return;
  darkContext.drawImage(canvas, 0, 0);
  const filename = text.trim().replace(/[\p{Cc}<>:"/\\|?*]+/gu, "_");
  download.download = `${filename}.png`;
  download.href = canvas.toDataURL("image/png");
  download.hidden = false;
  canvas.draggable = darkCanvas.draggable = true;
}

function drawEmoji(context: CanvasRenderingContext2D, text: string, font: string, color: string) {
  const { width, height } = context.canvas;
  context.font = font;
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";

  const lineGap = 4;
  let blockHeight = 0;
  const lines = text.split("\n").map((line) => {
    const {
      actualBoundingBoxLeft: left,
      actualBoundingBoxRight: right,
      actualBoundingBoxAscent: ascent,
      actualBoundingBoxDescent: descent,
    } = context.measureText(line);
    const lineWidth = left + right;
    const y = blockHeight + ascent;
    blockHeight += (lineWidth > 0 ? ascent + descent : 100) + lineGap;
    return { line, lineWidth, x: (left - right) / 2, y };
  });
  if (!lines.some(({ lineWidth }) => lineWidth > 0)) return false;

  const padding = 1;
  const scaleY = (height - 2 * padding) / Math.max(1, blockHeight - lineGap);
  context.save();
  context.translate(width / 2, padding);
  context.scale(1, scaleY);
  for (const { line, lineWidth, x, y } of lines) {
    if (lineWidth <= 0) continue;

    context.save();
    context.scale((width - 2 * padding) / lineWidth, 1);
    context.fillText(line, x, y);
    context.restore();
  }
  context.restore();
  return true;
}

function renderComparison() {
  if (!comparison.open) return;
  const text = input.value;
  const color = textColor;
  samples.replaceChildren();
  if (!text.trim()) return;

  for (const option of fontOptions.querySelectorAll<HTMLInputElement>("input")) {
    const sample = document.createElement("figure");
    const preview = document.createElement("canvas");
    preview.width = canvas.width;
    preview.height = canvas.height;
    preview.setAttribute("aria-hidden", "true");
    const caption = document.createElement("figcaption");
    caption.textContent = option.labels?.[0]?.textContent?.trim() ?? option.value;
    sample.append(preview, caption);
    samples.append(sample);

    const font = `${option.dataset.weight ?? "700"} 100px ${option.value}, sans-serif`;
    void document.fonts
      .load(font, text)
      .catch(() => [])
      .then(() => {
        if (comparison.open && preview.isConnected) {
          drawEmoji(preview.getContext("2d")!, text, font, color);
        }
      });
  }
}

comparison.addEventListener("toggle", renderComparison);
input.addEventListener("input", renderComparison);
input.addEventListener("input", render);
fontOptions.addEventListener("change", render);
const picker = new Oklume("#color-picker", {
  palette: [],
  showPreview: false,
  showFormats: false,
  onChange({ oklch }) {
    textColor = oklch;
    renderComparison();
    void render();
  },
});
type Color = [lightness: number, chroma: number, hue: number];
const colorHistory: Color[] = [];
const redoHistory: Color[] = [];
let committedColor: Color = [0.7, 0.3, 25];
picker.setColor(...committedColor);

const undoColor = document.querySelector<HTMLButtonElement>("#undo-color")!;
const redoColor = document.querySelector<HTMLButtonElement>("#redo-color")!;

function updateHistoryButtons() {
  undoColor.disabled = colorHistory.length === 0;
  redoColor.disabled = redoHistory.length === 0;
}

function restoreColor(from: Color[], to: Color[]) {
  const color = from.pop();
  if (!color) return;
  to.push(committedColor);
  committedColor = color;
  picker.setColor(...committedColor);
  updateHistoryButtons();
}

undoColor.addEventListener("click", () => restoreColor(colorHistory, redoHistory));
redoColor.addEventListener("click", () => restoreColor(redoHistory, colorHistory));

const sliderLabels = [
  ["l", "明るさ"],
  ["c", "鮮やかさ"],
  ["h", "色相"],
];
for (const [index, [channel, name]] of sliderLabels.entries()) {
  const slider = document.querySelector<HTMLInputElement>(
    `#color-picker .oklume-slider-${channel}`,
  )!;
  const label = slider.parentElement!.querySelector("label")!;
  slider.id = `emoji-color-${channel}`;
  label.htmlFor = slider.id;
  label.firstChild!.textContent = `${name} `;
  slider.addEventListener("change", () => {
    const value = slider.valueAsNumber;
    const nextValue = channel === "l" ? value / 100 : channel === "h" ? value % 360 : value;
    if (nextValue === committedColor[index]) return;
    colorHistory.push(committedColor);
    committedColor = [...committedColor];
    committedColor[index] = nextValue;
    redoHistory.length = 0;
    updateHistoryButtons();
  });
}
