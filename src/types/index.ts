// Listas com os únicos valores aceitos. O "as const" faz o TypeScript
// entender cada item como um valor fixo, e não como um texto qualquer.
export const ESTADOS_CIVIS = ["Solteiro", "Casado", "Viúvo", "Divorciado"] as const;
export const TIPOS_CONTA = ["corrente", "poupanca"] as const;

// Tipos criados a partir das listas acima:
// EstadoCivil = "Solteiro" | "Casado" | "Viúvo" | "Divorciado"
// TipoConta   = "corrente" | "poupanca"
export type EstadoCivil = (typeof ESTADOS_CIVIS)[number];
export type TipoConta = (typeof TIPOS_CONTA)[number];

// Molde de um cliente do banco.
// Pode ser pessoa física (CPF) ou pessoa jurídica (CNPJ).
export interface Cliente {
  id: string; // identificador único do cliente
  cpfCnpj: string; // texto, pois pode começar com zero
  rg?: string; // opcional: empresas (CNPJ) não têm RG
  dataNascimento: Date;
  nome: string;
  nomeSocial?: string; // opcional: nem todo cliente tem nome social
  email: string;
  endereco: string;
  rendaAnual: number;
  patrimonio: number;
  estadoCivil: EstadoCivil; // só uma das 4 opções
  codigoAgencia: number; // liga o cliente à sua agência (Agencia.codigo)
}

// Molde de uma conta bancária.
export interface Conta {
  id: string;
  cpfCnpjCliente: string; // liga a conta ao seu dono (Cliente.cpfCnpj)
  tipo: TipoConta; // só uma das 2 opções
  saldo: number;
  limiteCredito: number;
  creditoDisponivel: number;
}

// Molde de uma agência bancária.
export interface Agencia {
  id: string;
  codigo: number;
  nome: string;
  endereco: string;
}
