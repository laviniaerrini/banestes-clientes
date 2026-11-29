import { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { Capa } from "../components/Capa";
import { Destaque } from "../components/Destaque";
import { Carregando, EstadoVazio, MensagemErro } from "../components/Feedback";
import { Medalhao } from "../components/Medalhao";
import { Paginacao } from "../components/Paginacao";
import { useDados } from "../hooks/useDados";
import { ESTADOS_CIVIS } from "../types";
import type { Agencia } from "../types";
import { simplificarTexto, somenteDigitos } from "../utils/conversores";
import {
  ehCnpj,
  formatarCpfCnpj,
  formatarMoeda,
  formatarMoedaCompacta,
  nomeDeExibicao,
} from "../utils/formatadores";
import estilos from "./ListaClientes.module.css";

const CLIENTES_POR_PAGINA = 10;

export function ListaClientes() {
  const { clientes, contas, agencias, status, mensagemErro, recarregar } = useDados();
  const topoDaListaRef = useRef<HTMLDivElement>(null);

  // A busca, os filtros e a página ficam guardados no endereço (URL),
  // ex.: /?busca=ana&pagina=2. Assim, ao abrir um cliente e voltar,
  // a lista continua do mesmo jeito, e dá para compartilhar o link.
  const [parametros, setParametros] = useSearchParams();
  const busca = parametros.get("busca") ?? "";
  const filtroEstadoCivil = parametros.get("estadoCivil") ?? "";
  const filtroAgencia = parametros.get("agencia") ?? "";
  const filtroTipo = parametros.get("tipo") ?? "";
  const paginaPedida = Math.max(1, Number(parametros.get("pagina")) || 1);

  // Muda um parâmetro do endereço. Ao mudar busca ou filtro, volta para a página 1.
  function alterarParametro(nome: string, valor: string) {
    setParametros(
      (atuais) => {
        const novos = new URLSearchParams(atuais);
        if (valor) novos.set(nome, valor);
        else novos.delete(nome);
        if (nome !== "pagina") novos.delete("pagina");
        return novos;
      },
      { replace: true },
    );
  }

  function limparFiltros() {
    setParametros({}, { replace: true });
  }

  function mudarPagina(pagina: number) {
    alterarParametro("pagina", String(pagina));
    topoDaListaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Tabela de consulta rápida: código da agência -> agência.
  const agenciaPorCodigo = useMemo(() => {
    const mapa = new Map<number, Agencia>();
    for (const agencia of agencias) mapa.set(agencia.codigo, agencia);
    return mapa;
  }, [agencias]);

  // Aplica busca e filtros. useMemo só refaz a conta quando algo muda.
  const clientesFiltrados = useMemo(() => {
    const termo = simplificarTexto(busca);
    const digitos = somenteDigitos(busca);

    return clientes.filter((cliente) => {
      if (termo) {
        const nomeCombina =
          simplificarTexto(cliente.nome).includes(termo) ||
          simplificarTexto(cliente.nomeSocial ?? "").includes(termo);
        const documentoCombina = digitos.length > 0 && cliente.cpfCnpj.includes(digitos);
        if (!nomeCombina && !documentoCombina) return false;
      }
      if (filtroEstadoCivil && cliente.estadoCivil !== filtroEstadoCivil) return false;
      if (filtroAgencia && String(cliente.codigoAgencia) !== filtroAgencia) return false;
      if (filtroTipo === "pf" && ehCnpj(cliente.cpfCnpj)) return false;
      if (filtroTipo === "pj" && !ehCnpj(cliente.cpfCnpj)) return false;
      return true;
    });
  }, [clientes, busca, filtroEstadoCivil, filtroAgencia, filtroTipo]);

  // Paginação: corta a lista em pedaços de 10.
  const totalPaginas = Math.max(1, Math.ceil(clientesFiltrados.length / CLIENTES_POR_PAGINA));
  const paginaAtual = Math.min(paginaPedida, totalPaginas);
  const inicio = (paginaAtual - 1) * CLIENTES_POR_PAGINA;
  const clientesDaPagina = clientesFiltrados.slice(inicio, inicio + CLIENTES_POR_PAGINA);

  // Números do resumo no topo da página.
  const resumo = useMemo(
    () => ({
      patrimonio: clientes.reduce((soma, cliente) => soma + cliente.patrimonio, 0),
      saldo: contas.reduce((soma, conta) => soma + conta.saldo, 0),
      empresas: clientes.filter((cliente) => ehCnpj(cliente.cpfCnpj)).length,
    }),
    [clientes, contas],
  );

  const temFiltro = Boolean(busca || filtroEstadoCivil || filtroAgencia || filtroTipo);
  const carregado = status === "sucesso";

  return (
    <>
      <Capa
        sobretitulo="Painel de relacionamento"
        titulo="Carteira de clientes"
        descricao="Encontre qualquer cliente pelo nome ou documento e abra a ficha completa, com contas e agência."
        acao={
          <Link to="/clientes/novo" className="botao botao-claro">
            + Novo cliente
          </Link>
        }
      >
        <dl className={estilos.resumo}>
          <div>
            <dt>Clientes</dt>
            <dd>{carregado ? clientes.length : "—"}</dd>
            <dd className={estilos.resumoDetalhe}>
              {carregado ? `${resumo.empresas} empresas` : " "}
            </dd>
          </div>
          <div>
            <dt>Patrimônio declarado</dt>
            <dd>{carregado ? formatarMoedaCompacta(resumo.patrimonio) : "—"}</dd>
            <dd className={estilos.resumoDetalhe}>soma de todos os clientes</dd>
          </div>
          <div>
            <dt>Saldo em conta</dt>
            <dd>{carregado ? formatarMoedaCompacta(resumo.saldo) : "—"}</dd>
            <dd className={estilos.resumoDetalhe}>
              {carregado ? `em ${contas.length} contas` : " "}
            </dd>
          </div>
          <div>
            <dt>Agências</dt>
            <dd>{carregado ? agencias.length : "—"}</dd>
            <dd className={estilos.resumoDetalhe}>na rede</dd>
          </div>
        </dl>
      </Capa>

      <div className={`container ${estilos.corpo}`}>
        {/* Painel de busca e filtros, "flutuando" sobre a capa. */}
        <search className={`cartao ${estilos.painel}`}>
          <form onSubmit={(evento) => evento.preventDefault()}>
            <label htmlFor="busca" className={estilos.rotuloBusca}>
              Buscar cliente
            </label>
            <div className={estilos.campoBusca}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                id="busca"
                type="search"
                placeholder="Nome, nome social, CPF ou CNPJ"
                value={busca}
                onChange={(evento) => alterarParametro("busca", evento.target.value)}
                autoComplete="off"
              />
            </div>

            <div className={estilos.filtros}>
              <fieldset className={estilos.segmentos}>
                <legend className="somente-leitor-de-tela">Tipo de pessoa</legend>
                {[
                  { valor: "", texto: "Todos" },
                  { valor: "pf", texto: "Pessoas" },
                  { valor: "pj", texto: "Empresas" },
                ].map((opcao) => (
                  <label key={opcao.valor} className={estilos.segmento}>
                    <input
                      type="radio"
                      name="tipo"
                      value={opcao.valor}
                      checked={filtroTipo === opcao.valor}
                      onChange={() => alterarParametro("tipo", opcao.valor)}
                    />
                    <span>{opcao.texto}</span>
                  </label>
                ))}
              </fieldset>

              <div className={estilos.selecao}>
                <label htmlFor="filtro-estado-civil">Estado civil</label>
                <select
                  id="filtro-estado-civil"
                  value={filtroEstadoCivil}
                  onChange={(evento) => alterarParametro("estadoCivil", evento.target.value)}
                >
                  <option value="">Todos</option>
                  {ESTADOS_CIVIS.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
              </div>

              <div className={estilos.selecao}>
                <label htmlFor="filtro-agencia">Agência</label>
                <select
                  id="filtro-agencia"
                  value={filtroAgencia}
                  onChange={(evento) => alterarParametro("agencia", evento.target.value)}
                >
                  <option value="">Todas</option>
                  {agencias.map((agencia) => (
                    <option key={agencia.id} value={agencia.codigo}>
                      {agencia.nome}
                    </option>
                  ))}
                </select>
              </div>

              {temFiltro && (
                <button type="button" className="botao botao-fantasma" onClick={limparFiltros}>
                  Limpar filtros
                </button>
              )}
            </div>
          </form>
        </search>

        <div ref={topoDaListaRef} className={estilos.ancora} />

        {status === "carregando" && <Carregando />}

        {status === "erro" && (
          <MensagemErro
            titulo="Não conseguimos abrir a carteira"
            mensagem={mensagemErro ?? "Erro ao carregar os dados."}
            aoTentarNovamente={recarregar}
          />
        )}

        {carregado && (
          <section aria-labelledby="titulo-lista">
            <div className={estilos.cabecalhoLista}>
              <h2 id="titulo-lista">Clientes</h2>
              {/* role="status": o leitor de tela anuncia a contagem quando ela muda. */}
              <p role="status" className={estilos.contagem}>
                {clientesFiltrados.length === 0
                  ? "Nenhum cliente encontrado"
                  : `Mostrando ${inicio + 1}–${inicio + clientesDaPagina.length} de ${clientesFiltrados.length} ${
                      clientesFiltrados.length === 1 ? "cliente" : "clientes"
                    }`}
              </p>
            </div>

            {clientesFiltrados.length === 0 ? (
              <EstadoVazio
                titulo="Ninguém por aqui"
                mensagem="Nenhum cliente combina com a busca ou os filtros escolhidos. Tente outro termo."
                acao={
                  <button type="button" className="botao botao-secundario" onClick={limparFiltros}>
                    Limpar busca e filtros
                  </button>
                }
              />
            ) : (
              <ul className={estilos.lista}>
                {clientesDaPagina.map((cliente) => {
                  const agencia = agenciaPorCodigo.get(cliente.codigoAgencia);
                  const nome = nomeDeExibicao(cliente);
                  return (
                    <li key={cliente.id} className={estilos.linha}>
                      <Medalhao nome={nome} />

                      <div className={estilos.identidade}>
                        <Link to={`/clientes/${encodeURIComponent(cliente.id)}`} className={estilos.nome}>
                          <Destaque texto={nome} termo={busca} />
                        </Link>
                        <span className={estilos.secundario}>
                          {cliente.nomeSocial ? (
                            <>
                              Nome civil: <Destaque texto={cliente.nome} termo={busca} />
                            </>
                          ) : (
                            cliente.email
                          )}
                        </span>
                      </div>

                      <div className={estilos.celula}>
                        <span className="rotulo">{ehCnpj(cliente.cpfCnpj) ? "CNPJ" : "CPF"}</span>
                        <span className="numero">{formatarCpfCnpj(cliente.cpfCnpj)}</span>
                      </div>

                      <div className={estilos.celula}>
                        <span className="rotulo">Agência</span>
                        {agencia ? (
                          <span>{agencia.nome}</span>
                        ) : (
                          <span className="etiqueta etiqueta-alerta">Não encontrada</span>
                        )}
                      </div>

                      <div className={`${estilos.celula} ${estilos.valor}`}>
                        <span className="rotulo">Renda anual</span>
                        <span className="numero">{formatarMoeda(cliente.rendaAnual)}</span>
                      </div>

                      <span className={estilos.seta} aria-hidden="true">
                        →
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className={estilos.rodapeLista}>
              <Paginacao
                paginaAtual={paginaAtual}
                totalPaginas={totalPaginas}
                aoMudarPagina={mudarPagina}
              />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
