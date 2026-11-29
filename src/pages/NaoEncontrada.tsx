import { Link } from "react-router";
import { Capa } from "../components/Capa";
import { EstadoVazio } from "../components/Feedback";

export function NaoEncontrada() {
  return (
    <>
      <Capa sobretitulo="Erro 404" titulo="Página não encontrada" />
      <div className="container">
        <EstadoVazio
          titulo="Este endereço não existe"
          mensagem="A página que você tentou acessar não existe ou foi removida."
          acao={
            <Link to="/" className="botao botao-primario">
              Voltar para a lista de clientes
            </Link>
          }
        />
      </div>
    </>
  );
}
