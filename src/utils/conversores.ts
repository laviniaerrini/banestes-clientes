import { ESTADOS_CIVIS, TIPOS_CONTA } from "../types";
import type { EstadoCivil, TipoConta } from "../types";

// Funções pequenas que convertem UM valor de texto (vindo do CSV)
// para o tipo correto. Quando o valor não pode ser entendido,
// elas devolvem undefined, e quem chamou decide o que fazer.

// Remove acentos, espaços nas pontas e deixa tudo minúsculo.
// Ex.: "  Viúvo " -> "viuvo". Usado para comparar textos sem
// se preocupar com maiúsculas ou acentos.
export function simplificarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

// Texto opcional: espaços nas pontas são removidos e
// texto vazio vira undefined (o campo "não existe").
export function textoOpcional(valor: string | undefined): string | undefined {
  const limpo = (valor ?? "").trim();
  return limpo === "" ? undefined : limpo;
}

// Mantém só os dígitos de um texto. Ex.: "111.222.333-44" -> "11122233344".
export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

// Corrige CPF/CNPJ que perderam os zeros à esquerda na planilha.
// Até 11 dígitos = CPF (completa até 11). De 12 a 14 = CNPJ (completa até 14).
// Vazio, "0" ou com mais de 14 dígitos = inválido.
export function normalizarCpfCnpj(valor: string | undefined): string | undefined {
  const digitos = somenteDigitos(valor ?? "");

  if (digitos === "" || Number(digitos) === 0 || digitos.length > 14) {
    return undefined;
  }

  return digitos.length <= 11 ? digitos.padStart(11, "0") : digitos.padStart(14, "0");
}

// Converte texto em número. Aceita o formato da planilha ("85000.00")
// e também o formato brasileiro ("85.000,00"), por segurança.
export function paraNumero(valor: string | undefined): number | undefined {
  let limpo = (valor ?? "").trim().replace(/[R$\s]/g, "");
  if (limpo === "") return undefined;

  // Formato brasileiro: tira os pontos de milhar e troca a vírgula por ponto.
  if (limpo.includes(",")) {
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  }

  const numero = Number(limpo);
  return Number.isFinite(numero) ? numero : undefined;
}

// Converte "AAAA-MM-DD" (ou "DD/MM/AAAA") em Date.
// A data é criada no fuso horário LOCAL. Se usássemos new Date("1990-05-14"),
// o JavaScript entenderia como meia-noite em Londres (UTC), e no Brasil
// a data apareceria como 13/05/1990: um dia antes!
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

  // Nos objetos Date, os meses começam do zero (janeiro = 0).
  const data = new Date(ano, mes - 1, dia);

  // Garante que a data existe de verdade (ex.: 31/02 seria inválida).
  const dataExiste =
    data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;

  return dataExiste ? data : undefined;
}

// Encontra o estado civil correto mesmo com variações de escrita.
// Ex.: "casado", " CASADO ", "viuvo" -> "Casado", "Casado", "Viúvo".
export function paraEstadoCivil(valor: string | undefined): EstadoCivil | undefined {
  const procurado = simplificarTexto(valor ?? "");
  return ESTADOS_CIVIS.find((opcao) => simplificarTexto(opcao) === procurado);
}

// Mesma ideia para o tipo de conta. Ex.: "Poupança" -> "poupanca".
export function paraTipoConta(valor: string | undefined): TipoConta | undefined {
  const procurado = simplificarTexto(valor ?? "");
  return TIPOS_CONTA.find((opcao) => opcao === procurado);
}
