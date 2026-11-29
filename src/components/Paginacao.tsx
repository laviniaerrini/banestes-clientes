import estilos from "./Paginacao.module.css";

interface PropsPaginacao {
  paginaAtual: number;
  totalPaginas: number;
  aoMudarPagina: (pagina: number) => void;
}

// Decide quais números de página aparecem.
// Ex.: com 10 páginas e a atual sendo 5 -> [1, "…", 4, 5, 6, "…", 10]
function paginasVisiveis(atual: number, total: number): (number | "…")[] {
  const paginas: (number | "…")[] = [];
  for (let p = 1; p <= total; p++) {
    const ehPontaOuVizinha = p === 1 || p === total || Math.abs(p - atual) <= 1;
    if (ehPontaOuVizinha) {
      paginas.push(p);
    } else if (paginas[paginas.length - 1] !== "…") {
      paginas.push("…");
    }
  }
  return paginas;
}

export function Paginacao({ paginaAtual, totalPaginas, aoMudarPagina }: PropsPaginacao) {
  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label="Paginação da lista de clientes" className={estilos.paginacao}>
      <button
        type="button"
        className={estilos.seta}
        onClick={() => aoMudarPagina(paginaAtual - 1)}
        disabled={paginaAtual === 1}
      >
        <span aria-hidden="true">←</span> Anterior
      </button>

      <ol className={estilos.numeros}>
        {paginasVisiveis(paginaAtual, totalPaginas).map((pagina, indice) =>
          pagina === "…" ? (
            <li key={`reticencias-${indice}`} className={estilos.reticencias} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={pagina}>
              <button
                type="button"
                className={estilos.numero}
                onClick={() => aoMudarPagina(pagina)}
                aria-current={pagina === paginaAtual ? "page" : undefined}
                aria-label={`Página ${pagina}`}
              >
                {pagina}
              </button>
            </li>
          ),
        )}
      </ol>

      <button
        type="button"
        className={estilos.seta}
        onClick={() => aoMudarPagina(paginaAtual + 1)}
        disabled={paginaAtual === totalPaginas}
      >
        Próxima <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
