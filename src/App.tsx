import { useCallback, useRef, useState } from "react";

import logo from "./assets/logo_casa.jpg";
import { Header } from "./components/Header";
import { ResultDialog } from "./components/ResultDialog";
import { SettingsDialog } from "./components/SettingsDialog";
import { Wheel } from "./components/wheel/Wheel";
import type { WheelHandle } from "./components/wheel/Wheel";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useSpin } from "./hooks/useSpin";
import { useSpinAudio } from "./hooks/useSpinAudio";
import { RaffleProvider } from "./state/RaffleProvider";
import { MIN_PARTICIPANTS, useRaffle } from "./state/raffleContext";
import "./styles/global.scss";
import "./styles/wheel.scss";
import "./styles/dialog.scss";

const RafflePage = () => {
  const { participants, setParticipants, removeParticipant } = useRaffle();
  const reducedMotion = usePrefersReducedMotion();
  const [muted, setMuted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const wheelRef = useRef<WheelHandle>(null);
  const audio = useSpinAudio(muted);

  const { angleRef, isSpinning, spin } = useSpin({
    count: participants.length,
    reducedMotion,
    onFrame: () => wheelRef.current?.redraw(),
    onTick: () => wheelRef.current?.tick(),
    onFinish: (index) => {
      audio.stop();
      setWinner(participants[index] ?? null);
    },
  });

  const startSpin = useCallback(() => {
    if (spin()) audio.play(); // `spin` devolve false se já girando → sem áudio duplicado
  }, [spin, audio]);

  const canSpin = participants.length >= MIN_PARTICIPANTS;

  return (
    <div className="app">
      <Header
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onOpenSettings={() => setSettingsOpen(true)}
        settingsDisabled={isSpinning}
      />

      <main className="stage">
        <Wheel
          ref={wheelRef}
          names={participants}
          angleRef={angleRef}
          hub={
            <button
              type="button"
              className={`hub-btn${isSpinning ? "__rotation" : ""}`}
              aria-label="Girar roleta"
              aria-disabled={isSpinning || !canSpin}
              onClick={startSpin}
            >
              <img src={logo} alt="" draggable={false} />
            </button>
          }
        />
      </main>

      <ResultDialog
        winner={winner}
        celebrate={true}
        onClose={() => setWinner(null)}
        onSpinAgain={() => {
          setWinner(null);
          requestAnimationFrame(startSpin);
        }}
        onRemove={(name) => {
          removeParticipant(name);
          setWinner(null);
        }}
      />

      <SettingsDialog
        open={settingsOpen}
        participants={participants}
        onClose={() => setSettingsOpen(false)}
        onSave={(names) => {
          setParticipants(names);
          setSettingsOpen(false);
        }}
      />
    </div>
  );
};

const App = () => (
  <RaffleProvider>
    <RafflePage />
  </RaffleProvider>
);

export default App;
