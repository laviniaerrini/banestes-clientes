import { somenteDigitos } from "./conversores";

// Validação dos dígitos verificadores de CPF e CNPJ.
// Os 2 últimos dígitos de um CPF/CNPJ são calculados a partir dos outros,
// então dá para saber se um número foi digitado errado.

export function cpfValido(valor: string): boolean {
  const cpf = somenteDigitos(valor);
  // 11 dígitos e não pode ser tudo igual (ex.: 111.111.111-11).
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  const calcularDigito = (quantidade: number) => {
    let soma = 0;
    for (let i = 0; i < quantidade; i++) {
      soma += Number(cpf[i]) * (quantidade + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return calcularDigito(9) === Number(cpf[9]) && calcularDigito(10) === Number(cpf[10]);
}

export function cnpjValido(valor: string): boolean {
  const cnpj = somenteDigitos(valor);
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;

  const calcularDigito = (quantidade: number) => {
    // Os pesos vão de 2 a 9 e recomeçam, da direita para a esquerda.
    let soma = 0;
    let peso = 2;
    for (let i = quantidade - 1; i >= 0; i--) {
      soma += Number(cnpj[i]) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  return calcularDigito(12) === Number(cnpj[12]) && calcularDigito(13) === Number(cnpj[13]);
}

export function cpfCnpjValido(valor: string): boolean {
  const digitos = somenteDigitos(valor);
  return digitos.length === 11 ? cpfValido(digitos) : cnpjValido(digitos);
}
