import type { CSSProperties } from "react";
import { corDoNome, iniciais } from "../utils/formatadores";
import estilos from "./Medalhao.module.css";

interface PropsMedalhao {
  nome: string;
  tamanho?: "p" | "g";
}

// Avatar redondo com as iniciais do cliente.
// A cor é sempre a mesma para o mesmo nome.
export function Medalhao({ nome, tamanho = "p" }: PropsMedalhao) {
  return (
    <span
      className={`${estilos.medalhao} ${tamanho === "g" ? estilos.grande : ""}`}
      style={{ "--cor-medalhao": corDoNome(nome) } as CSSProperties}
      aria-hidden="true"
    >
      {iniciais(nome)}
    </span>
  );
}
