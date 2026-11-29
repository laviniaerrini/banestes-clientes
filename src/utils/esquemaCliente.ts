import { z } from "zod";
import { ESTADOS_CIVIS } from "../types";
import { paraData, paraNumero, somenteDigitos } from "./conversores";
import { cpfCnpjValido } from "./validacoes";

// Regras de validação do formulário de cadastro, escritas com a biblioteca Zod.
// Todos os campos chegam do formulário como TEXTO; a conversão para os tipos
// da interface Cliente acontece depois que tudo foi validado.

const valorEmReais = (rotulo: string) =>
  z
    .string()
    .trim()
    .min(1, `Informe ${rotulo}.`)
    .refine((valor) => paraNumero(valor) !== undefined, `${rotulo[0].toUpperCase() + rotulo.slice(1)} deve ser um número. Ex.: 85.000,00`)
    .refine((valor) => (paraNumero(valor) ?? 0) >= 0, "O valor não pode ser negativo.");

export const esquemaCliente = z.object({
  nome: z
    .string()
    .trim()
    .min(3, "Informe o nome completo (pelo menos 3 letras).")
    .max(120, "O nome pode ter no máximo 120 caracteres."),

  nomeSocial: z.string().trim().max(120, "O nome social pode ter no máximo 120 caracteres."),

  cpfCnpj: z
    .string()
    .trim()
    .min(1, "Informe o CPF ou CNPJ.")
    .refine(
      (valor) => [11, 14].includes(somenteDigitos(valor).length),
      "O CPF deve ter 11 dígitos e o CNPJ, 14.",
    )
    .refine(cpfCnpjValido, "Número inválido: os dígitos verificadores não conferem."),

  rg: z.string().trim().max(20, "O RG pode ter no máximo 20 caracteres."),

  dataNascimento: z
    .string()
    .min(1, "Informe a data.")
    .refine((valor) => paraData(valor) !== undefined, "Data inválida.")
    .refine((valor) => {
      const data = paraData(valor);
      return !data || data <= new Date();
    }, "A data não pode estar no futuro.")
    .refine((valor) => {
      const data = paraData(valor);
      return !data || data.getFullYear() >= 1900;
    }, "Informe uma data a partir de 1900."),

  email: z.string().trim().pipe(z.email("Informe um e-mail válido. Ex.: nome@email.com")),

  endereco: z.string().trim().min(5, "Informe o endereço completo."),

  rendaAnual: valorEmReais("a renda anual"),

  patrimonio: valorEmReais("o patrimônio"),

  estadoCivil: z
    .string()
    .refine((valor) => (ESTADOS_CIVIS as readonly string[]).includes(valor), "Selecione o estado civil."),

  codigoAgencia: z.string().min(1, "Selecione a agência."),
});

// Tipo gerado automaticamente a partir do esquema: os campos do formulário.
export type DadosFormularioCliente = z.infer<typeof esquemaCliente>;
