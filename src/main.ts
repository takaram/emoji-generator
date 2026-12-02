import "./style.css";

const input = document.querySelector<HTMLTextAreaElement>("#emoji-text")!;
const fontOptions = document.querySelector("#emoji-font")!;
const fontStatus = document.querySelector("#font-status")!;
const canvas = document.querySelector("canvas")!;
const download = document.querySelector<HTMLAnchorElement>("#download")!;
const context = canvas.getContext("2d")!;

context.textAlign = "center";
context.textBaseline = "middle";
let renderVersion = 0;

async function render() {
  const version = ++renderVersion;
  const text = input.value;
  const font = fontOptions.querySelector<HTMLInputElement>(":checked")!.value;
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  download.hidden = true;
  download.removeAttribute("href");
  fontStatus.textContent = "";
  if (!text.trim()) return;

  fontStatus.textContent = "フォントを読み込み中…";
  const faces = await document.fonts.load(font, text).catch(() => []);
  if (version !== renderVersion) return;
  fontStatus.textContent = faces.length
    ? ""
    : "フォントを読み込めなかったため、代替フォントで表示しています。";
  context.font = `${font}, sans-serif`;

  const lines = text.split("\n");
  const lineHeight = 120;
  const blockHeight = lines.length * lineHeight;
  let blockWidth = 1;
  for (const line of lines) {
    const metrics = context.measureText(line);
    blockWidth = Math.max(
      blockWidth,
      metrics.width,
      2 * metrics.actualBoundingBoxLeft,
      2 * metrics.actualBoundingBoxRight,
    );
  }

  const scale = Math.min((width - 12) / blockWidth, (height - 12) / blockHeight);
  context.save();
  context.translate(width / 2, height / 2);
  context.scale(scale, scale);
  lines.forEach((line, index) => {
    context.fillText(line, 0, (index + 0.5) * lineHeight - blockHeight / 2);
  });
  context.restore();
  download.href = canvas.toDataURL("image/png");
  download.hidden = false;
}

input.addEventListener("input", render);
fontOptions.addEventListener("change", render);
void render();
