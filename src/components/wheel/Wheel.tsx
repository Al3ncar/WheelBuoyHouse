import { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { MutableRefObject, ReactNode } from "react";

import { TAU, toneFor } from "../../lib/wheel";

export type WheelHandle = {
  /** Redesenha o canvas com o ângulo atual. */
  redraw: () => void;
  /** Anima o ponteiro quando cruza uma divisa. */
  tick: () => void;
};

type Props = {
  names: string[];
  angleRef: MutableRefObject<number>;
  /** Conteúdo do cubo central (logo/botão). */
  hub: ReactNode;
};

const FONT = '600 {size}px Manrope, system-ui, sans-serif';

/** Parte apenas visual: desenha setores e nomes. Não conhece sorteio nem estado. */
export const Wheel = forwardRef<WheelHandle, Props>(({ names, angleRef, hub }, ref) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<SVGSVGElement>(null);
  const sizeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const size = sizeRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || size === 0) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const n = names.length;
    const r = size / 2 - 4;
    ctx.save();
    ctx.translate(size / 2, size / 2);

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = "#EFEBE7";
      ctx.fill();
      ctx.restore();
      return;
    }

    const sector = TAU / n;
    ctx.rotate(angleRef.current);

    for (let i = 0; i < n; i++) {
      const tone = toneFor(i, n);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, i * sector, (i + 1) * sector);
      ctx.closePath();
      ctx.fillStyle = tone.bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.stroke();
    }

    const textEnd = r - size * 0.035;
    const textStart = r * 0.3;
    const maxWidth = textEnd - textStart;
    const arcAtLabel = sector * r * 0.72;
    const baseFont = Math.max(9, Math.min(size * 0.034, arcAtLabel * 0.5));

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate((i + 0.5) * sector);
      ctx.fillStyle = toneFor(i, n).fg;
      let fs = baseFont;
      ctx.font = FONT.replace("{size}", String(fs));
      let label = names[i];
      while (ctx.measureText(label).width > maxWidth && fs > 9) {
        fs -= 0.5;
        ctx.font = FONT.replace("{size}", String(fs));
      }
      while (ctx.measureText(label).width > maxWidth && label.length > 2) {
        label = label.slice(0, -2).trimEnd() + "…";
      }
      ctx.fillText(label, textEnd, 0);
      ctx.restore();
    }
    ctx.restore();

    // Aro externo
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, TAU);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2B1D16";
    ctx.stroke();
  }, [names, angleRef]);

  const tick = useCallback(() => {
    pointerRef.current?.animate(
      [{ transform: "rotate(-16deg)" }, { transform: "rotate(0deg)" }],
      { duration: 120, easing: "ease-out" },
    );
  }, []);

  useImperativeHandle(ref, () => ({ redraw: draw, tick }), [draw, tick]);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;

    const resize = () => {
      const size = Math.round(box.clientWidth);
      if (size === 0) return;
      const dpr = window.devicePixelRatio || 1;
      sizeRef.current = size;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      draw();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    void document.fonts?.ready.then(draw);
    return () => observer.disconnect();
  }, [draw]);

  return (
    <div className="wheel" ref={boxRef}>
      <svg ref={pointerRef} className="wheel__pointer" viewBox="0 0 40 48" aria-hidden="true">
        <path d="M20 46 4 8a4 4 0 0 1 3.7-5.5h24.6A4 4 0 0 1 36 8L20 46Z" />
      </svg>
      <canvas ref={canvasRef} className="wheel__canvas" aria-hidden="true" />
      <div className="wheel__hub">{hub}</div>
    </div>
  );
});
Wheel.displayName = "Wheel";
