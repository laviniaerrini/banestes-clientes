import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { DetalhesCliente } from "./pages/DetalhesCliente";
import { ListaClientes } from "./pages/ListaClientes";
import { NaoEncontrada } from "./pages/NaoEncontrada";
import { NovoCliente } from "./pages/NovoCliente";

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
