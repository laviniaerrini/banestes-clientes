import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { buscarDadosBanco } from "../services/planilha";
import type { DadosBanco } from "../services/planilha";
import type { Cliente } from "../types";
import { DadosContext } from "./DadosContext";
import type { StatusCarregamento, ValorDados } from "./DadosContext";

const DADOS_VAZIOS: DadosBanco = { clientes: [], contas: [], agencias: [] };

// Componente que busca os dados da planilha e os disponibiliza
// para todo o sistema através do DadosContext.
export function DadosProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<DadosBanco>(DADOS_VAZIOS);
  const [status, setStatus] = useState<StatusCarregamento>("carregando");
  const [mensagemErro, setMensagemErro] = useState<string>();
  const [atualizadoEm, setAtualizadoEm] = useState<Date>();

  // Clientes cadastrados pelo formulário. Ficam separados para não serem
  // apagados quando os dados da planilha são recarregados.
  // Como ficam só na memória, somem ao recarregar a página (F5).
  const [clientesNovos, setClientesNovos] = useState<Cliente[]>([]);

  // Cada vez que esse número muda, o useEffect abaixo busca os dados de novo.
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // Evita atualizar o estado se o componente sair da tela antes da
    // resposta chegar (ou se uma busca mais nova já tiver começado).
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

    // Função de "limpeza": o React chama quando o efeito vai ser refeito
    // ou quando o componente sai da tela.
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
    // Novos clientes entram no início da lista.
    setClientesNovos((anteriores) => [cliente, ...anteriores]);
  }, []);

  // useMemo evita recriar o objeto a cada desenho da tela, o que faria
  // todos os componentes que usam o Context serem redesenhados à toa.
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
