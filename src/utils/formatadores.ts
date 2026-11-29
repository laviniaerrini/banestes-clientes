
const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatoMoedaCompacta = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});
const formatoData = new Intl.DateTimeFormat("pt-BR");

export function formatarMoeda(valor: number): string {
  return formatoMoeda.format(valor);
}

export function formatarMoedaCompacta(valor: number): string {
  return formatoMoedaCompacta.format(valor);
}

export function formatarData(data: Date): string {
  return formatoData.format(data);
}

export function calcularIdade(data: Date, hoje: Date = new Date()): number {
  let idade = hoje.getFullYear() - data.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < data.getMonth() ||
    (hoje.getMonth() === data.getMonth() && hoje.getDate() < data.getDate());
  if (aindaNaoFezAniversario) idade--;
  return idade;
}

export function ehCnpj(cpfCnpj: string): boolean {
  return cpfCnpj.length === 14;
}

export function formatarCpfCnpj(cpfCnpj: string): string {
  if (ehCnpj(cpfCnpj)) {
    return cpfCnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  }
  return cpfCnpj.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

export function mascaraCpfCnpj(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 14);
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  }
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

// Tons escuros o bastante para manter o contraste mínimo sobre fundo claro.
const CORES_MEDALHAO = ["#004a8f", "#0057b8", "#b3195a", "#0b5566", "#3730a3", "#045c40", "#1e40af", "#8a1546"];

export function corDoNome(nome: string): string {
  let soma = 0;
  for (const letra of nome) soma += letra.charCodeAt(0);
  return CORES_MEDALHAO[soma % CORES_MEDALHAO.length];
}

// O nome social tem prioridade sobre o nome civil.
export function nomeDeExibicao(cliente: { nome: string; nomeSocial?: string }): string {
  return cliente.nomeSocial ?? cliente.nome;
}
