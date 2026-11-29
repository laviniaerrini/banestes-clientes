import { useParams } from "react-router";

// Página com todas as informações de um cliente (versão provisória).
export function DetalhesCliente() {
  // Lê o ":id" do endereço. Ex.: /clientes/CLI-001 -> id = "CLI-001"
  const { id } = useParams();

  return <h1>Cliente {id}</h1>;
}
