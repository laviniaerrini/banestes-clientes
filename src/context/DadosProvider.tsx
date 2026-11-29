import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { buscarDadosBanco } from "../services/planilha";
import type { DadosBanco } from "../services/planilha";
import type { Cliente } from "../types";
import { DadosContext } from "./DadosContext";
import type { StatusCarregamento, ValorDados } from "./DadosContext";

const DADOS_VAZIOS: DadosBanco = { clientes: [], contas: [], agencias: [] };

export function DadosProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<DadosBanco>(DADOS_VAZIOS);
  const [status, setStatus] = useState<StatusCarregamento>("carregando");
  const [mensagemErro, setMensagemErro] = useState<string>();
  const [atualizadoEm, setAtualizadoEm] = useState<Date>();

  // Mantidos à parte para não serem descartados quando a planilha é recarregada.
  const [clientesNovos, setClientesNovos] = useState<Cliente[]>([]);

  // Incrementado para disparar uma nova busca.
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // Ignora respostas que chegam depois de o componente sair da tela ou de uma busca mais recente.
    let ativo = true;

    buscarDadosBanco()
      .then((resultado) => {
        if (!ativo) return;
        setDados(resultado);
        setStatus("sucesso");
        setAtualizadoEm(new Date());
      })
      .catch((erro: unknown) => {
        if (!ativo) return;
        console.error(erro);
        setMensagemErro(
          "Não foi possível carregar os dados do banco. Verifique sua conexão e tente novamente.",
        );
        setStatus("erro");
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const recarregar = useCallback(() => {
    setStatus("carregando");
    setMensagemErro(undefined);
    setTentativa((valor) => valor + 1);
  }, []);

  const adicionarCliente = useCallback((cliente: Cliente) => {
    setClientesNovos((anteriores) => [cliente, ...anteriores]);
  }, []);

  const valor = useMemo<ValorDados>(
    () => ({
      clientes: [...clientesNovos, ...dados.clientes],
      contas: dados.contas,
      agencias: dados.agencias,
      status,
      mensagemErro,
      atualizadoEm,
      recarregar,
      adicionarCliente,
    }),
    [clientesNovos, dados, status, mensagemErro, atualizadoEm, recarregar, adicionarCliente],
  );

  return <DadosContext.Provider value={valor}>{children}</DadosContext.Provider>;
}
