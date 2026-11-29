import type { ReactNode } from "react";
import estilos from "./Capa.module.css";

interface PropsCapa {
  sobretitulo?: ReactNode;
  titulo: ReactNode;
  descricao?: ReactNode;
  acao?: ReactNode;
  children?: ReactNode;
}

// Banner do topo de cada página: gradiente azul com um detalhe em rosa.
export function Capa({ sobretitulo, titulo, descricao, acao, children }: PropsCapa) {
  return (
    <section className={estilos.capa}>
      <div className={`container ${estilos.interno}`}>
        <div className={estilos.topo}>
          <div className={estilos.textos}>
            {sobretitulo && <p className={estilos.sobretitulo}>{sobretitulo}</p>}
            <h1 className={estilos.titulo}>{titulo}</h1>
            {descricao && <p className={estilos.descricao}>{descricao}</p>}
          </div>
          {acao && <div className={estilos.acao}>{acao}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
