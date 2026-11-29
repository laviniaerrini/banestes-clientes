import type { Conta } from "../types";
import { formatarMoeda } from "../utils/formatadores";
import estilos from "./CartaoConta.module.css";

// Uma conta bancária desenhada como um cartão de banco.
export function CartaoConta({ conta }: { conta: Conta }) {
  const ehCorrente = conta.tipo === "corrente";

  // Quanto do limite de crédito já foi usado, em porcentagem (0 a 100).
  const creditoUsado = Math.max(0, conta.limiteCredito - conta.creditoDisponivel);
  const percentualUsado =
    conta.limiteCredito > 0 ? Math.min(100, Math.round((creditoUsado / conta.limiteCredito) * 100)) : 0;

  return (
    <article
      className={`${estilos.cartao} ${ehCorrente ? estilos.corrente : estilos.poupanca}`}
      aria-label={`Conta ${ehCorrente ? "corrente" : "poupança"} ${conta.id}`}
    >
      <header className={estilos.topo}>
        <span className={estilos.tipo}>{ehCorrente ? "Conta corrente" : "Poupança"}</span>
        <span className={estilos.chip} aria-hidden="true" />
      </header>

      <div className={estilos.saldo}>
        <span className={estilos.legenda}>Saldo</span>
        <strong className="numero">{formatarMoeda(conta.saldo)}</strong>
      </div>

      <dl className={estilos.detalhes}>
        <div>
          <dt>Limite de crédito</dt>
          <dd className="numero">{formatarMoeda(conta.limiteCredito)}</dd>
        </div>
        <div>
          <dt>Crédito disponível</dt>
          <dd className="numero">{formatarMoeda(conta.creditoDisponivel)}</dd>
        </div>
      </dl>

      {conta.limiteCredito > 0 ? (
        <div className={estilos.uso}>
          {/* <meter> é o elemento HTML próprio para medidas, lido pelos leitores de tela. */}
          <meter
            className={estilos.barra}
            min={0}
            max={100}
            value={percentualUsado}
            aria-label="Limite de crédito utilizado"
          />
          <span className={estilos.legenda}>{percentualUsado}% do limite utilizado</span>
        </div>
      ) : (
        <span className={estilos.legenda}>Conta sem limite de crédito</span>
      )}

      <footer className={`numero ${estilos.id}`}>{conta.id}</footer>
    </article>
  );
}
