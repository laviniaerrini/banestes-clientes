import { createContext } from "react";
import type { Agencia, Cliente, Conta } from "../types";

// Situação do carregamento dos dados da planilha.
export type StatusCarregamento = "carregando" | "sucesso" | "erro";

// Tudo o que o Context oferece para as telas.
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

// O Context é uma "despensa" compartilhada: qualquer componente dentro
// do DadosProvider consegue ler esses dados, sem precisar passá-los
// de componente em componente.
export const DadosContext = createContext<ValorDados | null>(null);
