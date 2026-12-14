import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/**
 * Wrapper do <dialog> nativo: foco preso no modal, Esc, fundo inerte e retorno do foco
 * ao elemento que abriu. Os filhos só montam quando aberto, então o estado interno
 * (rascunhos, campos) é sempre reiniciado.
 */
export const Dialog = ({ open, onClose, labelledBy, className, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dialog ${className ?? ""}`}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault(); // deixamos o estado `open` ser a única fonte de verdade
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // clique no backdrop
      }}
    >
      {open && children}
    </dialog>
  );
};
