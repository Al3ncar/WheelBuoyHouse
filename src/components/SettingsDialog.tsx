import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

import { defaultParticipants } from "../data/data";
import { Dialog } from "./ui/Dialog";
import { Icon } from "./ui/Icon";

type Props = {
  open: boolean;
  participants: string[];
  onClose: () => void;
  onSave: (names: string[]) => void;
};

const normalize = (s: string) => s.trim().toLocaleLowerCase("pt-BR");

const SettingsForm = ({ participants, onClose, onSave }: Omit<Props, "open">) => {
  // Rascunho local: nada afeta a roleta até clicar em "Salvar".
  const [draft, setDraft] = useState<string[]>(participants);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const dirty = useMemo(
    () => draft.length !== participants.length || draft.some((n, i) => n !== participants[i]),
    [draft, participants],
  );

  useEffect(() => {
    if (lastAdded) listRef.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [lastAdded, draft.length]);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const value = name.trim().replace(/\s+/g, " ");
    if (!value) return setError("Digite um nome para adicionar.");
    if (draft.some((n) => normalize(n) === normalize(value))) return setError(`“${value}” já está na lista.`);
    setDraft((d) => [...d, value]);
    setLastAdded(value);
    setName("");
    setError(null);
    inputRef.current?.focus();
  };

  const remove = (target: string) => {
    setDraft((d) => d.filter((n) => n !== target));
    setLastAdded(null);
    inputRef.current?.focus();
  };

  return (
    <div className="panel panel--settings">
      <header className="panel__head">
        <div>
          <h2 id="settings-title">Participantes</h2>
          <p className="panel__sub" aria-live="polite">
            {draft.length === 1 ? "1 pessoa na roleta" : `${draft.length} pessoas na roleta`}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="Fechar sem salvar" onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>

      <form className="add" onSubmit={add} noValidate>
        <div className="add__row">
          <input
            ref={inputRef}
            type="text"
            value={name}
            maxLength={40}
            autoComplete="off"
            placeholder="Nome da pessoa"
            aria-label="Nome da pessoa"
            aria-invalid={error !== null}
            aria-describedby="add-error"
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
          />
          <button type="submit" className="btn btn--secondary">
            <Icon name="plus" size={18} />
            Adicionar
          </button>
        </div>
        <p id="add-error" className="add__error" role="alert">
          {error}
        </p>
      </form>

      {draft.length === 0 ? (
        <div className="empty">
          <Icon name="users" size={28} />
          <p>Nenhuma pessoa na roleta.</p>
          <span>Adicione nomes acima ou restaure a lista inicial.</span>
        </div>
      ) : (
        <ul className="people" ref={listRef} aria-label="Lista de participantes">
          {draft.map((person) => (
            <li key={person} className={person === lastAdded ? "people__item is-new" : "people__item"}>
              <span className="people__name">{person}</span>
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                aria-label={`Remover ${person}`}
                title="Remover"
                onClick={() => remove(person)}
              >
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="panel__foot">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setDraft([...defaultParticipants]);
            setError(null);
          }}
        >
          <Icon name="refresh" size={18} />
          Restaurar lista inicial
        </button>
        <div className="panel__foot-main">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn btn--primary" disabled={!dirty} onClick={() => onSave(draft)}>
            Salvar alterações
          </button>
        </div>
      </footer>
    </div>
  );
};

export const SettingsDialog = ({ open, participants, onClose, onSave }: Props) => (
  <Dialog open={open} onClose={onClose} labelledBy="settings-title" className="dialog--settings">
    {open && <SettingsForm participants={participants} onClose={onClose} onSave={onSave} />}
  </Dialog>
);
