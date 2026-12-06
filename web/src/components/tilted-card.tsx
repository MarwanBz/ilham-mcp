import { useEffect, useRef } from "react";

type TiltedCardProps = {
  children: React.ReactNode;
  className?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  glare?: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function TiltedCard({
  children,
  className = "",
  rotateAmplitude = 8,
  scaleOnHover = 1.03,
  glare = 0.4,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || !finePointer) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetGlareX = 50;
    let targetGlareY = 50;
    let currentGlareX = 50;
    let currentGlareY = 50;
    let targetHover = 0;
    let currentHover = 0;

    const tick = () => {
      raf = 0;
      const ease = 0.14;
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;
      currentGlareX += (targetGlareX - currentGlareX) * ease;
      currentGlareY += (targetGlareY - currentGlareY) * ease;
      currentHover += (targetHover - currentHover) * ease;
      card.style.setProperty("--tc-rx", `${(-currentY * rotateAmplitude).toFixed(2)}deg`);
      card.style.setProperty("--tc-ry", `${(currentX * rotateAmplitude).toFixed(2)}deg`);
      card.style.setProperty("--tc-scale", (1 + (scaleOnHover - 1) * currentHover).toFixed(4));
      card.style.setProperty("--tc-gx", `${currentGlareX.toFixed(2)}%`);
      card.style.setProperty("--tc-gy", `${currentGlareY.toFixed(2)}%`);
      card.style.setProperty("--tc-glare", (glare * currentHover).toFixed(3));
      const settling = Math.abs(targetX - currentX) > 0.001
        || Math.abs(targetY - currentY) > 0.001
        || Math.abs(targetHover - currentHover) > 0.001
        || Math.abs(targetGlareX - currentGlareX) > 0.01
        || Math.abs(targetGlareY - currentGlareY) > 0.01;
      if (settling) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      targetX = x * 2 - 1;
      targetY = y * 2 - 1;
      targetGlareX = x * 100;
      targetGlareY = y * 100;
      targetHover = 1;
      wake();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      targetGlareX = 50;
      targetGlareY = 50;
      targetHover = 0;
      wake();
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, [glare, rotateAmplitude, scaleOnHover]);

  return <div ref={cardRef} className={`tilt-card ${className}`.trim()}>
    <div className="tilt-card__body">
      {children}
      <span className="tilt-card__glare" aria-hidden="true" />
    </div>
  </div>;
}
