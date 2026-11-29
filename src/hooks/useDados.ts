import { useContext } from "react";
import { DadosContext } from "../context/DadosContext";
import type { ValorDados } from "../context/DadosContext";

// Hook personalizado: atalho para qualquer componente pegar os dados.
// Uso: const { clientes, contas } = useDados();
export function useDados(): ValorDados {
  const valor = useContext(DadosContext);
  if (!valor) {
    throw new Error("useDados precisa ser usado dentro de um <DadosProvider>.");
  }
  return valor;
}
