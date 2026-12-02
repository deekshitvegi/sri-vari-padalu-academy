/**
 * A dark panel with a title cut out of it, drawn on a canvas over a photo. Zooming in through one of
 * the letters reveals the whole photo. The zoom centres on the thickest part of a stroke near the
 * middle, so the screen fills with photo rather than with the panel.
 */
export function titleWindow(canvas: HTMLCanvasElement, text: string) {
  const context = canvas.getContext("2d");
  const words = text.split(/\s+/).filter(Boolean);
  let width = 0;
  let height = 0;
  let ratio = 1;
  let size = 100;
  let lines: string[] = [];
  let origin = { x: 0, y: 0 };
  let progress = 0;
  const panel = getComputedStyle(document.documentElement).getPropertyValue("--night").trim() || "#12040a";
  const font = (px: number) => `300 ${px}px Spectral, Georgia, serif`;

  /** Breaks the words into lines that fit, with the largest type that keeps the block inside the panel. */
  const layout = () => {
    if (!context) return;
    const maxWidth = width * .9;
    for (size = Math.min(height * .34, width * .2); size > 24; size *= .94) {
      context.font = font(size);
      lines = [];
      let line = "";
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (line && context.measureText(next).width > maxWidth) { lines.push(line); line = word; } else line = next;
      }
      if (line) lines.push(line);
      const fits = lines.every((value) => context.measureText(value).width <= maxWidth);
      if (fits && lines.length * size * .95 <= height * .8 && lines.length <= Math.max(2, Math.ceil(words.length / 2))) break;
    }
    origin = deepestPoint();
  };

  const paintText = (target: CanvasRenderingContext2D) => {
    target.font = font(size);
    target.textAlign = "center";
    target.textBaseline = "middle";
    const lineHeight = size * .95;
    const top = height / 2 - (lines.length - 1) * lineHeight / 2;
    lines.forEach((value, index) => target.fillText(value, width / 2, top + index * lineHeight));
  };

  /** Finds the point inside a letter, near the middle, that is furthest from the letter's edges. */
  const deepestPoint = () => {
    const fallback = { x: width / 2, y: height / 2 };
    const probe = document.createElement("canvas");
    probe.width = Math.max(1, Math.round(width));
    probe.height = Math.max(1, Math.round(height));
    const target = probe.getContext("2d", { willReadFrequently: true });
    if (!target) return fallback;
    paintText(target);
    const alpha = target.getImageData(0, 0, probe.width, probe.height).data;
    const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < probe.width && y < probe.height && alpha[(y * probe.width + x) * 4 + 3] > 128;
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
    let best = { x: fallback.x, y: fallback.y, score: -Infinity };
    for (let y = Math.round(height * .3); y < height * .7; y += 4) {
      for (let x = Math.round(width * .25); x < width * .75; x += 4) {
        if (!filled(x, y)) continue;
        let depth = Infinity;
        for (const [dx, dy] of directions) {
          let step = 1;
          while (step < 60 && filled(Math.round(x + dx * step), Math.round(y + dy * step))) step += 2;
          depth = Math.min(depth, step);
        }
        const score = depth - Math.hypot(x - width / 2, y - height / 2) * .04;
        if (score > best.score) best = { x, y, score };
      }
    }
    return { x: best.x, y: best.y };
  };

  const draw = (value = progress) => {
    progress = value;
    if (!context || !width) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, width, height);
    context.fillStyle = panel;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "destination-out";
    const zoom = 1 + Math.pow(progress, 2.6) * 90;
    context.translate(origin.x, origin.y);
    context.rotate(Math.pow(progress, 2) * .45);
    context.scale(zoom, zoom);
    context.translate(-origin.x, -origin.y);
    paintText(context);
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    layout();
    draw();
  };

  resize();
  // Measure again once the display face has loaded; until then the fallback face is used.
  void document.fonts?.load(font(64)).then(resize, () => undefined);
  return { draw, resize };
}
