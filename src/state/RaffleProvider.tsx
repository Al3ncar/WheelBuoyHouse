import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { defaultParticipants } from "../data/data";
import { loadParticipants, saveParticipants } from "../lib/storage";
import { RaffleContext } from "./raffleContext";
import type { RaffleContextValue } from "./raffleContext";

export const RaffleProvider = ({ children }: { children: ReactNode }) => {
  const [participants, setParticipants] = useState<string[]>(loadParticipants);

  useEffect(() => saveParticipants(participants), [participants]);

  const removeParticipant = useCallback(
    (name: string) => setParticipants((prev) => prev.filter((p) => p !== name)),
    [],
  );
  const restoreDefaults = useCallback(() => setParticipants([...defaultParticipants]), []);

  const value = useMemo<RaffleContextValue>(
    () => ({ participants, setParticipants, removeParticipant, restoreDefaults }),
    [participants, removeParticipant, restoreDefaults],
  );

  return <RaffleContext.Provider value={value}>{children}</RaffleContext.Provider>;
};
