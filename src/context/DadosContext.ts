import { createContext } from "react";
import type { Agencia, Cliente, Conta } from "../types";

export type StatusCarregamento = "carregando" | "sucesso" | "erro";

export interface ValorDados {
  clientes: Cliente[];
  contas: Conta[];
  agencias: Agencia[];
  status: StatusCarregamento;
  mensagemErro?: string;
  atualizadoEm?: Date;
  recarregar: () => void;
  adicionarCliente: (cliente: Cliente) => void;
}

export const DadosContext = createContext<ValorDados | null>(null);
