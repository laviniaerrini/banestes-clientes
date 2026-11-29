import Papa from "papaparse";
import type { Agencia, Cliente, Conta } from "../types";
import { normalizarLista, paraAgencia, paraCliente, paraConta } from "../utils/normalizar";

const URL_BASE =
  "https://docs.google.com/spreadsheets/d/1LkyaeCgiyaIN1IxXnbZQPmVMIcht3PIxMDUXHsvczK0/gviz/tq?tqx=out:csv&sheet=";

export type LinhaCsv = Record<string, string>;

export async function buscarAba(nomeAba: string): Promise<LinhaCsv[]> {
  // no-store: a planilha pode mudar a qualquer momento.
  const resposta = await fetch(URL_BASE + nomeAba, { cache: "no-store" });

  if (!resposta.ok) {
    throw new Error(`Erro ao buscar a aba "${nomeAba}". Código: ${resposta.status}`);
  }

  const texto = await resposta.text();

  // A planilha tem colunas sem título; recebem um nome para não gerar chaves duplicadas.
  const resultado = Papa.parse<LinhaCsv>(texto, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (nome, indice) => nome.trim() || `coluna_sem_nome_${indice}`,
  });

  return resultado.data;
}

export interface DadosBanco {
  clientes: Cliente[];
  contas: Conta[];
  agencias: Agencia[];
}

export async function buscarDadosBanco(): Promise<DadosBanco> {
  const [linhasClientes, linhasContas, linhasAgencias] = await Promise.all([
    buscarAba("clientes"),
    buscarAba("contas"),
    buscarAba("agencias"),
  ]);

  return {
    clientes: normalizarLista(linhasClientes, paraCliente),
    contas: normalizarLista(linhasContas, paraConta),
    agencias: normalizarLista(linhasAgencias, paraAgencia),
  };
}
