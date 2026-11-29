import type { LinhaCsv } from "../services/planilha";
import type { Agencia, Cliente, Conta } from "../types";
import {
  normalizarCpfCnpj,
  paraData,
  paraEstadoCivil,
  paraNumero,
  paraTipoConta,
  textoOpcional,
} from "./conversores";

// Transformam uma linha do CSV (tudo texto) em um objeto tipado.
// Se algum campo obrigatório estiver faltando ou for impossível de entender,
// a linha é descartada (retorna null) e um aviso aparece no console.

function avisar(tabela: string, linha: LinhaCsv, motivo: string): null {
  console.warn(`[${tabela}] Linha ignorada (id: ${linha.id || "sem id"}): ${motivo}`);
  return null;
}

export function paraCliente(linha: LinhaCsv): Cliente | null {
  const id = textoOpcional(linha.id);
  const cpfCnpj = normalizarCpfCnpj(linha.cpfCnpj);
  const nome = textoOpcional(linha.nome);
  const email = textoOpcional(linha.email);
  const endereco = textoOpcional(linha.endereco);
  const dataNascimento = paraData(linha.dataNascimento);
  const rendaAnual = paraNumero(linha.rendaAnual);
  const patrimonio = paraNumero(linha.patrimonio);
  const estadoCivil = paraEstadoCivil(linha.estadoCivil);
  const codigoAgencia = paraNumero(linha.codigoAgencia);

  if (!id) return avisar("clientes", linha, "id vazio");
  if (!cpfCnpj) return avisar("clientes", linha, "CPF/CNPJ inválido");
  if (!nome) return avisar("clientes", linha, "nome vazio");
  if (!dataNascimento) return avisar("clientes", linha, "data de nascimento inválida");
  if (rendaAnual === undefined) return avisar("clientes", linha, "renda anual inválida");
  if (patrimonio === undefined) return avisar("clientes", linha, "patrimônio inválido");
  if (!estadoCivil) return avisar("clientes", linha, `estado civil desconhecido "${linha.estadoCivil}"`);
  if (codigoAgencia === undefined) return avisar("clientes", linha, "código de agência inválido");

  // RG "ISENTO" (comum em empresas) é tratado como "sem RG".
  const rg = textoOpcional(linha.rg);

  return {
    id,
    cpfCnpj,
    rg: rg?.toUpperCase() === "ISENTO" ? undefined : rg,
    dataNascimento,
    nome,
    nomeSocial: textoOpcional(linha.nomeSocial),
    email: email ?? "",
    endereco: endereco ?? "",
    rendaAnual,
    patrimonio,
    estadoCivil,
    codigoAgencia,
  };
}

export function paraConta(linha: LinhaCsv): Conta | null {
  const id = textoOpcional(linha.id);
  const cpfCnpjCliente = normalizarCpfCnpj(linha.cpfCnpjCliente);
  const tipo = paraTipoConta(linha.tipo);
  const saldo = paraNumero(linha.saldo);
  const limiteCredito = paraNumero(linha.limiteCredito);
  const creditoDisponivel = paraNumero(linha.creditoDisponivel);

  if (!id) return avisar("contas", linha, "id vazio");
  if (!cpfCnpjCliente) return avisar("contas", linha, "CPF/CNPJ do cliente inválido");
  if (!tipo) return avisar("contas", linha, `tipo de conta desconhecido "${linha.tipo}"`);
  if (saldo === undefined) return avisar("contas", linha, "saldo inválido");

  return {
    id,
    cpfCnpjCliente,
    tipo,
    saldo,
    // Sem limite informado, consideramos que a conta não tem crédito.
    limiteCredito: limiteCredito ?? 0,
    creditoDisponivel: creditoDisponivel ?? 0,
  };
}

export function paraAgencia(linha: LinhaCsv): Agencia | null {
  const id = textoOpcional(linha.id);
  const codigo = paraNumero(linha.codigo);
  const nome = textoOpcional(linha.nome);

  if (!id) return avisar("agencias", linha, "id vazio");
  if (codigo === undefined) return avisar("agencias", linha, "código inválido");
  if (!nome) return avisar("agencias", linha, "nome vazio");

  return { id, codigo, nome, endereco: textoOpcional(linha.endereco) ?? "" };
}

// Aplica uma das funções acima em todas as linhas, descarta as inválidas
// (null) e remove itens com id repetido, mantendo o primeiro.
export function normalizarLista<T extends { id: string }>(
  linhas: LinhaCsv[],
  converter: (linha: LinhaCsv) => T | null,
): T[] {
  const idsVistos = new Set<string>();
  const resultado: T[] = [];

  for (const linha of linhas) {
    const item = converter(linha);
    if (!item) continue;

    if (idsVistos.has(item.id)) {
      console.warn(`Item com id repetido ignorado: ${item.id}`);
      continue;
    }

    idsVistos.add(item.id);
    resultado.push(item);
  }

  return resultado;
}
