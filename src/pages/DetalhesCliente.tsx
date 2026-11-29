import { useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { CartaoConta } from "../components/CartaoConta";
import { Carregando, EstadoVazio, MensagemErro } from "../components/Feedback";
import { Medalhao } from "../components/Medalhao";
import { useDados } from "../hooks/useDados";
import {
  calcularIdade,
  ehCnpj,
  formatarCpfCnpj,
  formatarData,
  formatarMoeda,
  nomeDeExibicao,
} from "../utils/formatadores";
import estilos from "./DetalhesCliente.module.css";

// Página com todas as informações de um cliente, suas contas e sua agência.
export function DetalhesCliente() {
  // Lê o ":id" do endereço. Ex.: /clientes/CLI-001 -> id = "CLI-001"
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { clientes, contas, agencias, status, mensagemErro, recarregar } = useDados();

  // Se o cliente acabou de ser cadastrado, o formulário avisa por aqui.
  const acabouDeSerCriado = Boolean((location.state as { criado?: boolean } | null)?.criado);

  const cliente = clientes.find((c) => c.id === id);

  // Contas do cliente: ligadas pelo CPF/CNPJ (a "chave estrangeira").
  const contasDoCliente = useMemo(
    () => (cliente ? contas.filter((conta) => conta.cpfCnpjCliente === cliente.cpfCnpj) : []),
    [cliente, contas],
  );

  // Agência do cliente: ligada pelo código.
  const agencia = cliente ? agencias.find((a) => a.codigo === cliente.codigoAgencia) : undefined;

  // "Voltar": se a pessoa veio da lista, volta para ela do jeito que estava
  // (com a busca e a página). Se abriu o link direto, vai para a lista.
  function voltar() {
    if (location.key !== "default") navigate(-1);
    else navigate("/");
  }

  if (status === "carregando") return <div className="container"><Carregando /></div>;

  if (status === "erro") {
    return (
      <div className="container">
        <MensagemErro mensagem={mensagemErro ?? "Erro ao carregar os dados."} aoTentarNovamente={recarregar} />
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="container">
        <h1 className="somente-leitor-de-tela">Cliente não encontrado</h1>
        <EstadoVazio
          titulo="Cliente não encontrado"
          mensagem={`Não existe nenhum cliente com o código "${id}". Ele pode ter sido removido da planilha.`}
          acao={
            <Link to="/" className="botao botao-primario">
              Ver todos os clientes
            </Link>
          }
        />
      </div>
    );
  }

  const empresa = ehCnpj(cliente.cpfCnpj);
  const nome = nomeDeExibicao(cliente);
  const saldoTotal = contasDoCliente.reduce((soma, conta) => soma + conta.saldo, 0);

  return (
    <>
      <section className={estilos.capa}>
        <div className={`container ${estilos.capaInterna}`}>
          <button type="button" className={estilos.voltar} onClick={voltar}>
            <span aria-hidden="true">←</span> Voltar para a lista
          </button>

          <div className={estilos.perfil}>
            <Medalhao nome={nome} tamanho="g" />
            <div className={estilos.perfilTextos}>
              <div className={estilos.etiquetas}>
                <span className={estilos.etiquetaCapa}>{empresa ? "Pessoa jurídica" : "Pessoa física"}</span>
                {!empresa && <span className={estilos.etiquetaCapa}>{cliente.estadoCivil}</span>}
                {acabouDeSerCriado && <span className={estilos.etiquetaNova}>Cadastrado agora</span>}
              </div>
              <h1 className={estilos.nome}>{nome}</h1>
              <p className={estilos.documento}>
                {empresa ? "CNPJ" : "CPF"} <span className="numero">{formatarCpfCnpj(cliente.cpfCnpj)}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className={`container ${estilos.corpo}`}>
        {/* Números principais em destaque. */}
        <dl className={`cartao ${estilos.indicadores}`}>
          <div>
            <dt>Renda anual</dt>
            <dd className="numero">{formatarMoeda(cliente.rendaAnual)}</dd>
          </div>
          <div>
            <dt>Patrimônio</dt>
            <dd className="numero">{formatarMoeda(cliente.patrimonio)}</dd>
          </div>
          <div>
            <dt>Saldo somado em contas</dt>
            <dd className="numero">{formatarMoeda(saldoTotal)}</dd>
          </div>
        </dl>

        {acabouDeSerCriado && (
          <p className={estilos.avisoSucesso} role="status">
            Cliente cadastrado com sucesso! Ele aparece na lista até a página ser recarregada.
          </p>
        )}

        <div className={estilos.grade}>
          <section className={`cartao ${estilos.bloco}`} aria-labelledby="titulo-dados">
            <h2 id="titulo-dados">Dados cadastrais</h2>
            <dl className={estilos.ficha}>
              <div>
                <dt>{empresa ? "Razão social" : "Nome civil"}</dt>
                <dd>{cliente.nome}</dd>
              </div>
              <div>
                <dt>Nome social</dt>
                <dd>{cliente.nomeSocial ?? <span className={estilos.vazio}>Não informado</span>}</dd>
              </div>
              <div>
                <dt>{empresa ? "CNPJ" : "CPF"}</dt>
                <dd className="numero">{formatarCpfCnpj(cliente.cpfCnpj)}</dd>
              </div>
              <div>
                <dt>RG</dt>
                <dd>
                  {cliente.rg ?? (
                    <span className={estilos.vazio}>{empresa ? "Isento" : "Não informado"}</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>{empresa ? "Data de fundação" : "Data de nascimento"}</dt>
                <dd>
                  <span className="numero">{formatarData(cliente.dataNascimento)}</span>{" "}
                  <span className={estilos.vazio}>
                    ({calcularIdade(cliente.dataNascimento)} anos)
                  </span>
                </dd>
              </div>
              <div>
                <dt>Estado civil</dt>
                <dd>{cliente.estadoCivil}</dd>
              </div>
              <div className={estilos.largo}>
                <dt>E-mail</dt>
                <dd>
                  {cliente.email ? (
                    <a href={`mailto:${cliente.email}`}>{cliente.email}</a>
                  ) : (
                    <span className={estilos.vazio}>Não informado</span>
                  )}
                </dd>
              </div>
              <div className={estilos.largo}>
                <dt>Endereço</dt>
                <dd>{cliente.endereco || <span className={estilos.vazio}>Não informado</span>}</dd>
              </div>
              <div>
                <dt>Código do cliente</dt>
                <dd className="numero">{cliente.id}</dd>
              </div>
              <div>
                <dt>Código da agência</dt>
                <dd className="numero">{cliente.codigoAgencia}</dd>
              </div>
            </dl>
          </section>

          <section className={`cartao ${estilos.bloco} ${estilos.agencia}`} aria-labelledby="titulo-agencia">
            <h2 id="titulo-agencia">Agência</h2>
            {agencia ? (
              <>
                <div className={estilos.agenciaTopo}>
                  <span className={estilos.agenciaIcone} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
                    </svg>
                  </span>
                  <div>
                    <p className={estilos.agenciaNome}>{agencia.nome}</p>
                    <p className={estilos.vazio}>
                      Agência <span className="numero">{agencia.codigo}</span>
                    </p>
                  </div>
                </div>
                <dl className={estilos.ficha}>
                  <div className={estilos.largo}>
                    <dt>Endereço</dt>
                    <dd>{agencia.endereco || <span className={estilos.vazio}>Não informado</span>}</dd>
                  </div>
                  <div>
                    <dt>Código</dt>
                    <dd className="numero">{agencia.codigo}</dd>
                  </div>
                  <div>
                    <dt>Identificador</dt>
                    <dd className="numero">{agencia.id}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <div className={estilos.alerta} role="note">
                <strong>Agência não encontrada</strong>
                <p>
                  O cliente está ligado à agência de código <span className="numero">{cliente.codigoAgencia}</span>,
                  que não existe na planilha de agências. Verifique o cadastro.
                </p>
              </div>
            )}
          </section>
        </div>

        <section className={estilos.contas} aria-labelledby="titulo-contas">
          <div className={estilos.contasCabecalho}>
            <h2 id="titulo-contas">Contas bancárias</h2>
            <span className="etiqueta etiqueta-azul">
              {contasDoCliente.length} {contasDoCliente.length === 1 ? "conta" : "contas"}
            </span>
          </div>

          {contasDoCliente.length === 0 ? (
            <div className={`cartao ${estilos.semContas}`}>
              <p>Este cliente ainda não possui contas bancárias.</p>
            </div>
          ) : (
            <ul className={estilos.listaContas}>
              {contasDoCliente.map((conta) => (
                <li key={conta.id}>
                  <CartaoConta conta={conta} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
