import { ESTADOS_CIVIS, TIPOS_CONTA } from "../types";
import type { EstadoCivil, TipoConta } from "../types";

export function simplificarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function textoOpcional(valor: string | undefined): string | undefined {
  const limpo = (valor ?? "").trim();
  return limpo === "" ? undefined : limpo;
}

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

// A planilha trata o documento como número e perde os zeros à esquerda.
// Até 11 dígitos é CPF; de 12 a 14, CNPJ.
export function normalizarCpfCnpj(valor: string | undefined): string | undefined {
  const digitos = somenteDigitos(valor ?? "");

  if (digitos === "" || Number(digitos) === 0 || digitos.length > 14) {
    return undefined;
  }

  return digitos.length <= 11 ? digitos.padStart(11, "0") : digitos.padStart(14, "0");
}

// Aceita também o formato brasileiro (85.000,00).
export function paraNumero(valor: string | undefined): number | undefined {
  let limpo = (valor ?? "").trim().replace(/[R$\s]/g, "");
  if (limpo === "") return undefined;

  if (limpo.includes(",")) {
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  }

  const numero = Number(limpo);
  return Number.isFinite(numero) ? numero : undefined;
}

// new Date("1990-05-14") é interpretado em UTC e mostra o dia anterior no Brasil,
// por isso a data é montada no fuso local.
export function paraData(valor: string | undefined): Date | undefined {
  const texto = (valor ?? "").trim();

  const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const br = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  let ano: number, mes: number, dia: number;
  if (iso) {
    [ano, mes, dia] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else if (br) {
    [dia, mes, ano] = [Number(br[1]), Number(br[2]), Number(br[3])];
  } else {
    return undefined;
  }

  const data = new Date(ano, mes - 1, dia);

  // Rejeita datas inexistentes, como 31/02.
  const dataExiste =
    data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;

  return dataExiste ? data : undefined;
}

// Tolera variações como "casado" ou "viuvo".
export function paraEstadoCivil(valor: string | undefined): EstadoCivil | undefined {
  const procurado = simplificarTexto(valor ?? "");
  return ESTADOS_CIVIS.find((opcao) => simplificarTexto(opcao) === procurado);
}

export function paraTipoConta(valor: string | undefined): TipoConta | undefined {
  const procurado = simplificarTexto(valor ?? "");
  return TIPOS_CONTA.find((opcao) => opcao === procurado);
}
