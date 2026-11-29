// Funções que transformam dados em texto bonito para mostrar na tela.
// Usam a API Intl, que já conhece os formatos do Brasil (pt-BR).

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatoMoedaCompacta = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});
const formatoData = new Intl.DateTimeFormat("pt-BR");

// 85000 -> "R$ 85.000,00"
export function formatarMoeda(valor: number): string {
  return formatoMoeda.format(valor);
}

// 12500000 -> "R$ 12,5 mi"
export function formatarMoedaCompacta(valor: number): string {
  return formatoMoedaCompacta.format(valor);
}

// Date -> "14/05/1990"
export function formatarData(data: Date): string {
  return formatoData.format(data);
}

// Calcula a idade (ou o tempo de existência de uma empresa) em anos completos.
export function calcularIdade(data: Date, hoje: Date = new Date()): number {
  let idade = hoje.getFullYear() - data.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < data.getMonth() ||
    (hoje.getMonth() === data.getMonth() && hoje.getDate() < data.getDate());
  if (aindaNaoFezAniversario) idade--;
  return idade;
}

// CPF tem 11 dígitos; CNPJ tem 14.
export function ehCnpj(cpfCnpj: string): boolean {
  return cpfCnpj.length === 14;
}

// "11122233344" -> "111.222.333-44"
// "12345678000199" -> "12.345.678/0001-99"
export function formatarCpfCnpj(cpfCnpj: string): string {
  if (ehCnpj(cpfCnpj)) {
    return cpfCnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  }
  return cpfCnpj.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

// "Ana Souza" -> "AS" (usado no avatar)
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

// Escolhe sempre a mesma cor para o mesmo nome (para o avatar).
// Soma os códigos das letras e usa o resto da divisão para escolher um tom.
export function corDoNome(nome: string): string {
  let soma = 0;
  for (const letra of nome) soma += letra.charCodeAt(0);
  const tons = [205, 165, 260, 25, 330, 190, 45, 290];
  return `hsl(${tons[soma % tons.length]} 55% 45%)`;
}

// Nome que deve aparecer para o cliente: o nome social tem prioridade,
// por respeito à forma como a pessoa prefere ser chamada.
export function nomeDeExibicao(cliente: { nome: string; nomeSocial?: string }): string {
  return cliente.nomeSocial ?? cliente.nome;
}
