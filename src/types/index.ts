// Os tipos EstadoCivil e TipoConta são derivados destas listas.
export const ESTADOS_CIVIS = ["Solteiro", "Casado", "Viúvo", "Divorciado"] as const;
export const TIPOS_CONTA = ["corrente", "poupanca"] as const;

export type EstadoCivil = (typeof ESTADOS_CIVIS)[number];
export type TipoConta = (typeof TIPOS_CONTA)[number];

export interface Cliente {
  id: string;
  cpfCnpj: string;
  rg?: string;
  dataNascimento: Date;
  nome: string;
  nomeSocial?: string;
  email: string;
  endereco: string;
  rendaAnual: number;
  patrimonio: number;
  estadoCivil: EstadoCivil;
  codigoAgencia: number; // Agencia.codigo
}

export interface Conta {
  id: string;
  cpfCnpjCliente: string; // Cliente.cpfCnpj
  tipo: TipoConta;
  saldo: number;
  limiteCredito: number;
  creditoDisponivel: number;
}

export interface Agencia {
  id: string;
  codigo: number;
  nome: string;
  endereco: string;
}
