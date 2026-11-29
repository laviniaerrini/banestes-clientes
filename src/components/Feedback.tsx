import type { ReactNode } from "react";
import estilos from "./Feedback.module.css";

// Componentes que dão retorno ao usuário: carregando, erro e "nada encontrado".

export function Carregando({ texto = "Carregando dados da planilha…" }: { texto?: string }) {
  // role="status" faz o leitor de tela anunciar o texto automaticamente.
  return (
    <div className={estilos.caixa} role="status">
      <span className={estilos.spinner} aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

interface PropsErro {
  titulo?: string;
  mensagem: string;
  aoTentarNovamente?: () => void;
}

export function MensagemErro({ titulo = "Algo deu errado", mensagem, aoTentarNovamente }: PropsErro) {
  // role="alert" faz o leitor de tela anunciar o erro imediatamente.
  return (
    <div className={`${estilos.caixa} ${estilos.erro}`} role="alert">
      <span className={estilos.iconeErro} aria-hidden="true">
        !
      </span>
      <h2>{titulo}</h2>
      <p>{mensagem}</p>
      {aoTentarNovamente && (
        <button type="button" className="botao botao-primario" onClick={aoTentarNovamente}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}

interface PropsVazio {
  titulo: string;
  mensagem: string;
  acao?: ReactNode;
}

export function EstadoVazio({ titulo, mensagem, acao }: PropsVazio) {
  return (
    <div className={estilos.caixa}>
      <span className={estilos.iconeVazio} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5M8.5 11h5" />
        </svg>
      </span>
      <h2>{titulo}</h2>
      <p>{mensagem}</p>
      {acao}
    </div>
  );
}
