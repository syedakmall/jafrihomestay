import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/src/hooks/useMediaQuery";
import { VIEW_HEIGHT, VIEW_WIDTH, carTransform, easeInOutBack, nearestProgress, sampleTrack, type Point } from "./road";

const DRIVE_MS = 900;
const SETTLE_REPAINT_MS = 300;

export function useRoadCar() {
  const [side, setSide] = useState(0);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const samples = useRef<Point[]>([]);
  const progress = useRef(0);
  const sideRef = useRef(0);
  const driveFrame = useRef<number | null>(null);
  const moveFrame = useRef<number | null>(null);
  const draggingRef = useRef(false);

  const choose = useCallback((next: number) => {
    sideRef.current = next;
    setSide(next);
  }, []);

  const paint = useCallback(() => {
    if (carRef.current && samples.current.length > 0) {
      carRef.current.setAttribute("transform", carTransform(samples.current, progress.current));
    }
  }, []);

  const moveTo = useCallback(
    (next: number) => {
      progress.current = next;
      paint();
      const nearest = Math.round(next);
      if (nearest !== sideRef.current) choose(nearest);
    },
    [paint, choose]
  );

  const stopDriving = () => {
    if (driveFrame.current !== null) cancelAnimationFrame(driveFrame.current);
    driveFrame.current = null;
  };

  const driveTo = useCallback(
    (target: number) => {
      stopDriving();
      const start = progress.current;
      const startedAt = performance.now();
      const duration = prefersReducedMotion() ? 1 : DRIVE_MS;
      const tick = (now: number) => {
        const k = Math.min(1, (now - startedAt) / duration);
        moveTo(start + (target - start) * easeInOutBack(k));
        if (k < 1) driveFrame.current = requestAnimationFrame(tick);
        else if (target !== sideRef.current) choose(target);
      };
      driveFrame.current = requestAnimationFrame(tick);
    },
    [moveTo, choose]
  );

  useEffect(() => {
    if (!trackRef.current) return;
    samples.current = sampleTrack(trackRef.current);
    paint();
    const settle = window.setTimeout(paint, SETTLE_REPAINT_MS);
    window.addEventListener("load", paint);
    window.addEventListener("resize", paint);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("load", paint);
      window.removeEventListener("resize", paint);
      stopDriving();
    };
  }, [paint]);

  const toRoadPoint = (clientX: number, clientY: number): Point => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH, y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT };
  };

  const sliderHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      draggingRef.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
      stopDriving();
      e.preventDefault();
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!draggingRef.current || moveFrame.current !== null) return;
      const point = toRoadPoint(e.clientX, e.clientY);
      moveFrame.current = requestAnimationFrame(() => {
        moveFrame.current = null;
        if (draggingRef.current) moveTo(nearestProgress(samples.current, point));
      });
    },
    onPointerUp: () => {
      if (!draggingRef.current) return;
      if (moveFrame.current !== null) cancelAnimationFrame(moveFrame.current);
      moveFrame.current = null;
      draggingRef.current = false;
      setDragging(false);
      driveTo(Math.round(progress.current));
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (!["ArrowRight", "ArrowLeft", "Enter", " "].includes(e.key)) return;
      e.preventDefault();
      driveTo(sideRef.current === 0 ? 1 : 0);
    },
  };

  const pick = (index: number) => {
    if (index !== sideRef.current) driveTo(index);
  };

  return { side, dragging, svgRef, trackRef, carRef, sliderHandlers, pick };
}
