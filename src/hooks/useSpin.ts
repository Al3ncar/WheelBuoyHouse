import { useCallback, useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";

import { SPIN_DURATION_MS, SPIN_TURNS, TAU, easeOut, indexAtPointer, pickIndex, targetRotation } from "../lib/wheel";

export type SpinStatus = "idle" | "spinning" | "finished";

type Options = {
  /** Quantidade atual de setores (lida no instante do giro). */
  count: number;
  reducedMotion: boolean;
  /** Redesenha a roleta com o ângulo atual de `angleRef`. */
  onFrame: () => void;
  /** Chamado quando o ponteiro cruza uma divisa de setor (feedback do ponteiro). */
  onTick?: () => void;
  onFinish: (winnerIndex: number) => void;
};

/**
 * Máquina de estados do giro. O vencedor é definido ANTES da animação e a rotação
 * final é calculada para parar exatamente nele; ao terminar, o índice é conferido
 * a partir do ângulo real sob o ponteiro, então animação e resultado não divergem.
 *
 * A trava é um ref (síncrono): um duplo clique no mesmo tick é bloqueado antes de
 * qualquer re-render, sem depender do `disabled` visual.
 */
export const useSpin = ({ count, reducedMotion, onFrame, onTick, onFinish }: Options) => {
  const angleRef: MutableRefObject<number> = useRef(0);
  const lockRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const latest = useRef({ count, reducedMotion, onFrame, onTick, onFinish });
  const [status, setStatus] = useState<SpinStatus>("idle");

  useEffect(() => {
    latest.current = { count, reducedMotion, onFrame, onTick, onFinish };
  });

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const spin = useCallback((): boolean => {
    const { count: n, reducedMotion: reduced } = latest.current;
    if (lockRef.current || n < 2) return false;
    lockRef.current = true;
    setStatus("spinning");

    const from = angleRef.current;
    const winner = pickIndex(n);
    const to = targetRotation(from, winner, n, reduced ? 10 : SPIN_TURNS);
    const duration = SPIN_DURATION_MS;
    const startedAt = performance.now();
    let lastSector = indexAtPointer(from, n);

    const frame = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration);
      angleRef.current = from + (to - from) * easeOut(t);
      latest.current.onFrame();

      const sector = indexAtPointer(angleRef.current, n);
      if (sector !== lastSector) {
        lastSector = sector;
        if (!reduced) latest.current.onTick?.();
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
        return;
      }
      rafRef.current = null;
      angleRef.current = ((to % TAU) + TAU) % TAU; // mantém o ângulo pequeno entre giros
      latest.current.onFrame();
      const landed = indexAtPointer(angleRef.current, n);
      setStatus("finished");
      lockRef.current = false;
      latest.current.onFinish(landed);
    };
    rafRef.current = requestAnimationFrame(frame);
    return true;
  }, []);

  return { angleRef, status, isSpinning: status === "spinning", spin };
};
