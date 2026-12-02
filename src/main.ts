import "./style.css";

const input = document.querySelector<HTMLTextAreaElement>("#emoji-text")!;
const canvas = document.querySelector("canvas")!;
const download = document.querySelector<HTMLAnchorElement>("#download")!;
const context = canvas.getContext("2d")!;

context.font = "100px sans-serif";
context.textAlign = "center";
context.textBaseline = "middle";

function render() {
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  download.hidden = !input.value.trim();
  if (download.hidden) {
    download.removeAttribute("href");
    return;
  }

  const lines = input.value.split("\n");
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
}

input.addEventListener("input", render);
render();
