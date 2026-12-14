import logo from "../assets/logo_casa.jpg";
import { Icon } from "./ui/Icon";

type Props = {
  muted: boolean;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  settingsDisabled: boolean;
};

export const Header = ({
  muted,
  onToggleMute,
  onOpenSettings,
  settingsDisabled,
}: Props) => (
  <header className="header">
    <div className="header__brand">
      <img src={logo} alt="" width={36} height={36} />
      <h1>Roleta Casa da Boia</h1>
    </div>
    <div className="header__actions">
      <button
        type="button"
        className="icon-btn"
        disabled={settingsDisabled}
        aria-pressed={muted}
        aria-label={muted ? "Ativar som" : "Silenciar som"}
        title={muted ? "Ativar som" : "Silenciar som"}
        onClick={onToggleMute}
      >
        <Icon name={muted ? "volumeOff" : "volumeOn"} />
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label="Configurar participantes"
        title="Participantes"
        disabled={settingsDisabled}
        onClick={onOpenSettings}
      >
        <Icon name="settings" />
      </button>
    </div>
  </header>
);
