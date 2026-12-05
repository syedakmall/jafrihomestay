export type Point = { x: number; y: number };

export const VIEW_WIDTH = 640;
export const VIEW_HEIGHT = 170;
export const ROAD_START: Point = { x: 44, y: 112 };
export const ROAD_END: Point = { x: 596, y: 112 };
export const ROAD_TRACK = `M ${ROAD_START.x} ${ROAD_START.y} C 160 112, 170 76, 246 76 C 322 76, 318 138, 420 138 C 492 138, 500 ${ROAD_END.y}, ${ROAD_END.x} ${ROAD_END.y}`;
export const PIN_PATH = "M24 57 C24 57 4.5 36 4.5 22 A19.5 19.5 0 0 1 43.5 22 C43.5 36 24 57 24 57 Z";

export const TREES = [
  { x: 112, y: 64, scale: 1 },
  { x: 196, y: 150, scale: 0.85 },
  { x: 312, y: 44, scale: 0.9 },
  { x: 352, y: 164, scale: 0.8 },
  { x: 470, y: 74, scale: 1 },
  { x: 540, y: 160, scale: 0.85 },
];

const SAMPLE_COUNT = 220;
const HEADING_LOOKAHEAD = 5;

export function sampleTrack(path: SVGPathElement): Point[] {
  const length = path.getTotalLength();
  return Array.from({ length: SAMPLE_COUNT + 1 }, (_, i) => {
    const p = path.getPointAtLength((i / SAMPLE_COUNT) * length);
    return { x: p.x, y: p.y };
  });
}

export function carTransform(samples: Point[], progress: number): string {
  const last = samples.length - 1;
  const i = Math.min(last, Math.max(0, Math.round(progress * last)));
  const here = samples[i];
  const ahead = samples[Math.min(last, i + HEADING_LOOKAHEAD)];
  const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
  const heading = ahead.x >= here.x ? angle : angle + 180;
  return `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${heading.toFixed(1)}) scale(1.15)`;
}

export function nearestProgress(samples: Point[], target: Point): number {
  let best = 0;
  let bestDistance = Infinity;
  samples.forEach((p, i) => {
    const distance = (p.x - target.x) ** 2 + (p.y - target.y) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  });
  return best / (samples.length - 1);
}

export function easeInOutBack(k: number, overshoot = 1.2): number {
  const c = overshoot;
  return k < 0.5
    ? ((2 * k) ** 2 * ((c + 1) * 2 * k - c)) / 2
    : ((2 * k - 2) ** 2 * ((c + 1) * (2 * k - 2) + c) + 2) / 2;
}
