import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { Capa } from "../components/Capa";
import { Medalhao } from "../components/Medalhao";
import { useDados } from "../hooks/useDados";
import { ESTADOS_CIVIS } from "../types";
import type { Cliente, EstadoCivil } from "../types";
import {
  normalizarCpfCnpj,
  paraData,
  paraNumero,
  somenteDigitos,
  textoOpcional,
} from "../utils/conversores";
import { esquemaCliente } from "../utils/esquemaCliente";
import type { DadosFormularioCliente } from "../utils/esquemaCliente";
import { mascaraCpfCnpj } from "../utils/formatadores";
import estilos from "./NovoCliente.module.css";

const VALORES_INICIAIS: DadosFormularioCliente = {
  nome: "",
  nomeSocial: "",
  cpfCnpj: "",
  rg: "",
  dataNascimento: "",
  email: "",
  endereco: "",
  rendaAnual: "",
  patrimonio: "",
  estadoCivil: "",
  codigoAgencia: "",
};

// Data de hoje no formato do <input type="date"> ("AAAA-MM-DD"), no fuso local.
function hojeIso(): string {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

interface PropsCampo {
  id: string;
  rotulo: string;
  erro?: string;
  dica?: string;
  obrigatorio?: boolean;
  largo?: boolean;
  children: ReactNode;
}

// Moldura de um campo: rótulo, o próprio campo, dica e mensagem de erro.
function Campo({ id, rotulo, erro, dica, obrigatorio, largo, children }: PropsCampo) {
  return (
    <div className={`${estilos.campo} ${largo ? estilos.largo : ""} ${erro ? estilos.comErro : ""}`}>
      <label htmlFor={id}>
        {rotulo}
        {obrigatorio && (
          <span className={estilos.obrigatorio} aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {dica && !erro && (
        <p id={`${id}-dica`} className={estilos.dica}>
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className={estilos.erro}>
          {erro}
        </p>
      )}
    </div>
  );
}

// Atributos de acessibilidade de cada campo: avisam ao leitor de tela
// se o campo está com erro e onde está a mensagem que o explica.
function ariaDoCampo(id: string, erro?: string, temDica = false) {
  return {
    id,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": erro ? `${id}-erro` : temDica ? `${id}-dica` : undefined,
  };
}

export function NovoCliente() {
  const { clientes, agencias, status, adicionarCliente } = useDados();
  const navigate = useNavigate();

  // useForm cuida do estado de todos os campos, e o zodResolver
  // usa o esquema do Zod para validar. mode "onTouched": valida um campo
  // quando a pessoa sai dele, e depois a cada letra digitada.
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DadosFormularioCliente>({
    resolver: zodResolver(esquemaCliente),
    defaultValues: VALORES_INICIAIS,
    mode: "onTouched",
  });

  // useWatch "observa" campos para a pré-visualização ao lado do formulário.
  const [nome, nomeSocial, cpfCnpj, codigoAgencia] = useWatch({
    control,
    name: ["nome", "nomeSocial", "cpfCnpj", "codigoAgencia"],
  });
  const nomePrevia = nomeSocial.trim() || nome.trim();
  const agenciaPrevia = agencias.find((a) => String(a.codigo) === codigoAgencia);
  const ehEmpresa = somenteDigitos(cpfCnpj).length > 11;

  // Só é chamada quando TODOS os campos passaram na validação.
  function salvar(dados: DadosFormularioCliente) {
    const documento = normalizarCpfCnpj(dados.cpfCnpj)!;

    // Regra que depende dos dados já carregados: o CPF/CNPJ não pode repetir.
    if (clientes.some((cliente) => cliente.cpfCnpj === documento)) {
      setError("cpfCnpj", { message: "Já existe um cliente com este CPF/CNPJ." });
      setFocus("cpfCnpj");
      return;
    }

    // O id é gerado no próprio navegador (front-end), como o teste pede.
    const novoCliente: Cliente = {
      id: `NOVO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      cpfCnpj: documento,
      rg: textoOpcional(dados.rg),
      dataNascimento: paraData(dados.dataNascimento)!,
      nome: dados.nome.trim(),
      nomeSocial: textoOpcional(dados.nomeSocial),
      email: dados.email.trim(),
      endereco: dados.endereco.trim(),
      rendaAnual: paraNumero(dados.rendaAnual)!,
      patrimonio: paraNumero(dados.patrimonio)!,
      estadoCivil: dados.estadoCivil as EstadoCivil,
      codigoAgencia: Number(dados.codigoAgencia),
    };

    adicionarCliente(novoCliente);

    // Vai para a página do novo cliente, avisando que ele acabou de ser criado.
    navigate(`/clientes/${encodeURIComponent(novoCliente.id)}`, { state: { criado: true } });
  }

  return (
    <>
      <Capa
        sobretitulo="Cadastro"
        titulo="Novo cliente"
        descricao="Preencha os dados abaixo. O cadastro fica salvo apenas nesta sessão e aparece na lista até a página ser recarregada."
      />

      <div className={`container ${estilos.corpo}`}>
        <form className={estilos.formulario} onSubmit={handleSubmit(salvar)} noValidate>
          <p className={estilos.legendaObrigatorio}>
            Campos marcados com <span className={estilos.obrigatorio}>*</span> são obrigatórios.
          </p>

          <fieldset className={`cartao ${estilos.secao}`}>
            <legend>Identificação</legend>
            <div className={estilos.grade}>
              <Campo id="nome" rotulo="Nome completo ou razão social" erro={errors.nome?.message} obrigatorio largo>
                <input
                  type="text"
                  autoComplete="name"
                  {...ariaDoCampo("nome", errors.nome?.message)}
                  {...register("nome")}
                />
              </Campo>

              <Campo
                id="nomeSocial"
                rotulo="Nome social"
                erro={errors.nomeSocial?.message}
                dica="Opcional. Como a pessoa prefere ser chamada."
                largo
              >
                <input type="text" {...ariaDoCampo("nomeSocial", errors.nomeSocial?.message, true)} {...register("nomeSocial")} />
              </Campo>

              <Campo
                id="cpfCnpj"
                rotulo="CPF ou CNPJ"
                erro={errors.cpfCnpj?.message}
                dica="Digite só os números; a pontuação entra sozinha."
                obrigatorio
              >
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  {...ariaDoCampo("cpfCnpj", errors.cpfCnpj?.message, true)}
                  {...register("cpfCnpj")}
                  onChange={(evento) => {
                    // Aplica a máscara antes de o formulário guardar o valor.
                    evento.target.value = mascaraCpfCnpj(evento.target.value);
                    return register("cpfCnpj").onChange(evento);
                  }}
                />
              </Campo>

              <Campo
                id="rg"
                rotulo="RG"
                erro={errors.rg?.message}
                dica={ehEmpresa ? "Empresas não têm RG: deixe em branco." : "Opcional."}
              >
                <input type="text" {...ariaDoCampo("rg", errors.rg?.message, true)} {...register("rg")} />
              </Campo>

              <Campo
                id="dataNascimento"
                rotulo={ehEmpresa ? "Data de fundação" : "Data de nascimento"}
                erro={errors.dataNascimento?.message}
                obrigatorio
              >
                <input
                  type="date"
                  min="1900-01-01"
                  max={hojeIso()}
                  {...ariaDoCampo("dataNascimento", errors.dataNascimento?.message)}
                  {...register("dataNascimento")}
                />
              </Campo>

              <Campo id="estadoCivil" rotulo="Estado civil" erro={errors.estadoCivil?.message} obrigatorio>
                <select {...ariaDoCampo("estadoCivil", errors.estadoCivil?.message)} {...register("estadoCivil")}>
                  <option value="">Selecione…</option>
                  {ESTADOS_CIVIS.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
          </fieldset>

          <fieldset className={`cartao ${estilos.secao}`}>
            <legend>Contato</legend>
            <div className={estilos.grade}>
              <Campo id="email" rotulo="E-mail" erro={errors.email?.message} obrigatorio largo>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="nome@email.com"
                  {...ariaDoCampo("email", errors.email?.message)}
                  {...register("email")}
                />
              </Campo>

              <Campo id="endereco" rotulo="Endereço" erro={errors.endereco?.message} obrigatorio largo>
                <input
                  type="text"
                  autoComplete="street-address"
                  placeholder="Rua, número - Cidade UF"
                  {...ariaDoCampo("endereco", errors.endereco?.message)}
                  {...register("endereco")}
                />
              </Campo>
            </div>
          </fieldset>

          <fieldset className={`cartao ${estilos.secao}`}>
            <legend>Financeiro e agência</legend>
            <div className={estilos.grade}>
              <Campo id="rendaAnual" rotulo="Renda anual (R$)" erro={errors.rendaAnual?.message} obrigatorio>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="85.000,00"
                  {...ariaDoCampo("rendaAnual", errors.rendaAnual?.message)}
                  {...register("rendaAnual")}
                />
              </Campo>

              <Campo id="patrimonio" rotulo="Patrimônio (R$)" erro={errors.patrimonio?.message} obrigatorio>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="250.000,00"
                  {...ariaDoCampo("patrimonio", errors.patrimonio?.message)}
                  {...register("patrimonio")}
                />
              </Campo>

              <Campo id="codigoAgencia" rotulo="Agência" erro={errors.codigoAgencia?.message} obrigatorio largo>
                <select
                  disabled={status !== "sucesso"}
                  {...ariaDoCampo("codigoAgencia", errors.codigoAgencia?.message)}
                  {...register("codigoAgencia")}
                >
                  <option value="">{status === "sucesso" ? "Selecione…" : "Carregando agências…"}</option>
                  {agencias.map((agencia) => (
                    <option key={agencia.id} value={agencia.codigo}>
                      {agencia.codigo} — {agencia.nome}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
          </fieldset>

          <div className={estilos.acoes}>
            <Link to="/" className="botao botao-secundario">
              Cancelar
            </Link>
            <button type="submit" className="botao botao-primario" disabled={isSubmitting}>
              Cadastrar cliente
            </button>
          </div>
        </form>

        {/* Pré-visualização: mostra como o cliente vai aparecer, enquanto é preenchido. */}
        <aside className={estilos.lateral} aria-label="Pré-visualização do cliente">
          <div className={`cartao ${estilos.previa}`}>
            <p className="rotulo">Pré-visualização</p>
            <div className={estilos.previaPerfil}>
              <Medalhao nome={nomePrevia || "?"} tamanho="g" />
              <p className={estilos.previaNome}>{nomePrevia || "Nome do cliente"}</p>
              <p className={estilos.previaDoc}>
                {cpfCnpj ? `${ehEmpresa ? "CNPJ" : "CPF"} ${cpfCnpj}` : "CPF ou CNPJ"}
              </p>
              <span className="etiqueta etiqueta-rosa">{ehEmpresa ? "Pessoa jurídica" : "Pessoa física"}</span>
            </div>
            <div className={estilos.previaAgencia}>
              <span className="rotulo">Agência</span>
              <span>{agenciaPrevia?.nome ?? "Não selecionada"}</span>
            </div>
          </div>
          <p className={estilos.aviso}>
            O cadastro é guardado só na memória do navegador. Ao recarregar a página, ele some.
          </p>
        </aside>
      </div>
    </>
  );
}
