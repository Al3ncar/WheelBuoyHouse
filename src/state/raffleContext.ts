import { createContext, useContext } from "react";

export const MIN_PARTICIPANTS = 2;

export type RaffleContextValue = {
  participants: string[];
  /** Substitui a lista inteira (usado ao salvar o modal de configurações). */
  setParticipants: (names: string[]) => void;
  removeParticipant: (name: string) => void;
  restoreDefaults: () => void;
};

export const RaffleContext = createContext<RaffleContextValue | null>(null);

export const useRaffle = (): RaffleContextValue => {
  const ctx = useContext(RaffleContext);
  if (!ctx) throw new Error("useRaffle deve ser usado dentro de <RaffleProvider>");
  return ctx;
};
