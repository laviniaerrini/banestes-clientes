import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import { DadosProvider } from "./context/DadosProvider.tsx";
import "./index.css";

// Ponto de partida do sistema. As "camadas" em volta do App:
// - BrowserRouter: permite navegar entre páginas sem recarregar o site;
// - DadosProvider: busca os dados da planilha e os compartilha com todas as páginas.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <DadosProvider>
        <App />
      </DadosProvider>
    </BrowserRouter>
  </StrictMode>,
);
