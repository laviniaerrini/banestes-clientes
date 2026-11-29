import Papa from "papaparse";
import type { Agencia, Cliente, Conta } from "../types";
import { normalizarLista, paraAgencia, paraCliente, paraConta } from "../utils/normalizar";

// Endereço base da planilha. Só o nome da aba no final é que muda.
const URL_BASE =
  "https://docs.google.com/spreadsheets/d/1LkyaeCgiyaIN1IxXnbZQPmVMIcht3PIxMDUXHsvczK0/gviz/tq?tqx=out:csv&sheet=";

// Uma linha do CSV logo após o parsing: nomes das colunas e valores, tudo em texto.
export type LinhaCsv = Record<string, string>;

// Busca uma aba da planilha e devolve suas linhas como uma lista de objetos.
export async function buscarAba(nomeAba: string): Promise<LinhaCsv[]> {
  // 1. Faz o pedido GET. "no-store" impede o navegador de usar uma cópia
  //    antiga guardada (cache): a planilha pode mudar a qualquer momento.
  const resposta = await fetch(URL_BASE + nomeAba, { cache: "no-store" });

  // 2. Se a resposta não veio com sucesso, interrompe e avisa o erro.
  if (!resposta.ok) {
    throw new Error(`Erro ao buscar a aba "${nomeAba}". Código: ${resposta.status}`);
  }

  // 3. "Abre o pacote": lê o conteúdo da resposta como texto (o CSV).
  const texto = await resposta.text();

  // 4. Transforma o texto CSV em uma lista de objetos.
  //    header: usa a primeira linha como nomes dos campos.
  //    skipEmptyLines: ignora linhas vazias.
  //    transformHeader: limpa os nomes das colunas e dá um nome único
  //    às colunas sem título (a planilha tem várias colunas vazias sobrando).
  const resultado = Papa.parse<LinhaCsv>(texto, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (nome, indice) => nome.trim() || `coluna_sem_nome_${indice}`,
  });

  // 5. Devolve só a lista de linhas.
  return resultado.data;
}

export interface DadosBanco {
  clientes: Cliente[];
  contas: Conta[];
  agencias: Agencia[];
}

// Busca as 3 abas AO MESMO TEMPO (Promise.all) e já devolve os dados
// convertidos e tratados, prontos para o sistema usar.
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
