import type { SpinStatus } from "../hooks/useSpin";

type Props = {
  status: SpinStatus;
  participantCount: number;
  minParticipants: number;
  onSpin: () => void;
  onOpenSettings: () => void;
};

const statusText = (status: SpinStatus, count: number, min: number): string => {
  if (count < min) return `Adicione ao menos ${min} participantes para sortear.`;
  if (status === "spinning") return "Sorteando…";
  if (status === "finished") return "Sorteio concluído. Pronta para um novo sorteio.";
  return `Pronta para sortear · ${count} participantes`;
};

export const SpinControls = ({ status, participantCount, minParticipants, onSpin, onOpenSettings }: Props) => {
  const notEnough = participantCount < minParticipants;
  const spinning = status === "spinning";

  return (
    <div className="controls">
      <p className="controls__status" role="status" aria-live="polite" data-state={spinning ? "busy" : "ready"}>
        {statusText(status, participantCount, minParticipants)}
      </p>
      {notEnough ? (
        <button type="button" className="btn btn--primary" onClick={onOpenSettings}>
          Adicionar participantes
        </button>
      ) : (
        <button
          type="button"
          className="btn btn--primary btn--lg"
          aria-busy={spinning}
          aria-disabled={spinning}
          onClick={onSpin}
        >
          {spinning ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Sorteando
            </>
          ) : (
            "Girar roleta"
          )}
        </button>
      )}
    </div>
  );
};
