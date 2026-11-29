import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useDados } from "../hooks/useDados";
import estilos from "./Layout.module.css";

// Estrutura que se repete em todas as páginas: cabeçalho, conteúdo e rodapé.
// O <Outlet /> é o "buraco" onde o React Router coloca a página atual.
export function Layout() {
  const { pathname } = useLocation();
  const { atualizadoEm, recarregar, status } = useDados();
  const conteudoRef = useRef<HTMLElement>(null);

  // Ao trocar de página: volta ao topo e leva o foco para o conteúdo,
  // assim quem usa leitor de tela é avisado de que a página mudou.
  useEffect(() => {
    window.scrollTo(0, 0);
    conteudoRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className={estilos.pagina}>
      {/* Link escondido que aparece ao apertar Tab: pula direto para o conteúdo. */}
      <a href="#conteudo" className={estilos.pularLink}>
        Pular para o conteúdo
      </a>

      <header className={estilos.cabecalho}>
        <div className={`container ${estilos.cabecalhoInterno}`}>
          <Link to="/" className={estilos.marca}>
            <span className={estilos.logo} aria-hidden="true">
              <svg viewBox="0 0 32 32" width="34" height="34">
                <rect width="32" height="32" rx="9" fill="#fff" fillOpacity="0.12" />
                <path
                  d="M10 22V10h7a4 4 0 0 1 0 8h-7"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="22.5" cy="22.5" r="3" fill="#E6397A" />
              </svg>
            </span>
            <span className={estilos.marcaTexto}>
              Painel de Clientes
            </span>
          </Link>

          <nav aria-label="Navegação principal">
            <ul className={estilos.menu}>
              <li>
                <NavLink to="/" end className={estilos.link}>
                  Clientes
                </NavLink>
              </li>
              <li>
                <NavLink to="/clientes/novo" className={estilos.link}>
                  Novo cliente
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="conteudo" ref={conteudoRef} tabIndex={-1} className={estilos.conteudo}>
        <Outlet />
      </main>

      <footer className={estilos.rodape}>
        <div className={`container ${estilos.rodapeInterno}`}>
          <p>
            <span className={estilos.pontoAoVivo} aria-hidden="true" />
            Dados lidos em tempo real da planilha
            {atualizadoEm && (
              <>
                {" "}
                · última leitura às{" "}
                <time dateTime={atualizadoEm.toISOString()} className="numero">
                  {atualizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </time>
              </>
            )}
          </p>
          <button
            type="button"
            className="botao botao-fantasma"
            onClick={recarregar}
            disabled={status === "carregando"}
          >
            {status === "carregando" ? "Atualizando…" : "↻ Atualizar dados"}
          </button>
        </div>
      </footer>
    </div>
  );
}
