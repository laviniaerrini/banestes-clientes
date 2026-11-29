import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { DetalhesCliente } from "./pages/DetalhesCliente";
import { ListaClientes } from "./pages/ListaClientes";
import { NaoEncontrada } from "./pages/NaoEncontrada";
import { NovoCliente } from "./pages/NovoCliente";

// Mapa de rotas: qual página aparece para cada endereço.
// Todas ficam "dentro" do Layout, que desenha cabeçalho e rodapé.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ListaClientes />} />
        <Route path="clientes/novo" element={<NovoCliente />} />
        <Route path="clientes/:id" element={<DetalhesCliente />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;
