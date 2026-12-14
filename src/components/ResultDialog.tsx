import { useEffect, useState } from "react";
import Confetti from "react-confetti";

import { Dialog } from "./ui/Dialog";

type Props = {
  winner: string | null;
  celebrate: boolean;
  onClose: () => void;
  onSpinAgain: () => void;
  onRemove: (name: string) => void;
};

// Marca (marrons/dourados) + cores vivas para aparecerem sobre o fundo escurecido do modal.
const CONFETTI_COLORS = [
  "#FFC83D",
  "#FF6B6B",
  "#4ECDC4",
  "#7B61FF",
  "#FF9F43",
  "#D7AC81",
  "#EBD3B6",
  "#FFFFFF",
];

type Viewport = { width: number; height: number };

/** Chuva do topo + dois canhões laterais que disparam ao revelar o vencedor. */
const WinConfetti = ({ width, height }: Viewport) => (
  <>
    <Confetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={600}
      gravity={0.18}
      colors={CONFETTI_COLORS}
    />
    {/* <Confetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={300}
      gravity={0.35}
      initialVelocityX={{ min: 6, max: 20 }}
      initialVelocityY={{ min: -28, max: -12 }}
      confettiSource={{ x: 0, y: height * 0.9, w: 0, h: 0 }}
      colors={CONFETTI_COLORS}
    /> */}
    {/* <Confetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={140}
      gravity={0.35}
      initialVelocityX={{ min: -20, max: -6 }}
      initialVelocityY={{ min: -28, max: -12 }}
      confettiSource={{ x: width, y: height * 0.9, w: 0, h: 0 }}
      colors={CONFETTI_COLORS}
    /> */}
  </>
);

const useViewport = () => {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
};

export const ResultDialog = ({ winner, celebrate, onClose, onSpinAgain, onRemove }: Props) => {
  const viewport = useViewport();
  const open = winner !== null;

  return (
    <Dialog open={open} onClose={onClose} labelledBy="result-title" className="dialog--result">
      {winner !== null && (
        <>
          {celebrate && (
            <div className="confetti-layer" aria-hidden="true">
              <WinConfetti width={viewport.width} height={viewport.height} />
            </div>
          )}
          <div className="panel panel--result">
            <button type="button" className="icon-btn panel__close" aria-label="Fechar" onClick={onClose}>
              <span aria-hidden="true">×</span>
            </button>
            <p className="result__caption" id="result-caption">
              A pessoa sorteada é
            </p>
            <h2 className="result__name" id="result-title" aria-describedby="result-caption">
              {winner}
            </h2>
            <div className="result__actions">
              <button type="button" className="btn btn--primary" autoFocus onClick={onSpinAgain}>
                Sortear novamente
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => onRemove(winner)}>
                Remover da roleta
              </button>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
};
