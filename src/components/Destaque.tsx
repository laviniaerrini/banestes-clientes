// Grifa (com <mark>) o trecho do texto que combina com a busca.
// Ignora acentos e maiúsculas: buscar "jose" grifa "José".

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function Destaque({ texto, termo }: { texto: string; termo: string }) {
  const procurado = semAcento(termo.trim());
  if (!procurado) return <>{texto}</>;

  const inicio = semAcento(texto).indexOf(procurado);
  if (inicio === -1) return <>{texto}</>;

  const fim = inicio + procurado.length;
  return (
    <>
      {texto.slice(0, inicio)}
      <mark>{texto.slice(inicio, fim)}</mark>
      {texto.slice(fim)}
    </>
  );
}
