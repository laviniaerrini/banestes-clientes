import { useContext } from "react";
import { DadosContext } from "../context/DadosContext";
import type { ValorDados } from "../context/DadosContext";

export function useDados(): ValorDados {
  const valor = useContext(DadosContext);
  if (!valor) {
    throw new Error("useDados precisa ser usado dentro de um <DadosProvider>.");
  }
  return valor;
}
