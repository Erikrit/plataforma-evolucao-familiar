/**
 * Ticket 06 (CUI-V2-06): como o arquivo de um exame aparece na lista e no
 * detalhe. Só metadados; o conteúdo nunca é exibido na aplicação.
 */
export type MetadadosArquivo = {
  nomeArquivo: string;
  mimeTipo: string;
  tamanhoBytes: number;
};

export type TipoArquivo = "pdf" | "imagem" | "outro";

/** Não promete abrir sozinho (E3-EX-02). */
export const MENSAGEM_DOWNLOAD_CONCLUIDO =
  "Arquivo baixado. Você pode abri-lo no aplicativo do aparelho.";

export function tipoArquivo(mime: string): TipoArquivo {
  const m = (mime || "").toLowerCase();
  if (m.includes("pdf")) return "pdf";
  if (m.startsWith("image/")) return "imagem";
  return "outro";
}

export function rotuloTipoArquivo(mime: string): string {
  const tipo = tipoArquivo(mime);
  if (tipo === "pdf") return "PDF";
  if (tipo === "imagem") return "Imagem";
  return "Arquivo";
}

const decimal = (valor: number) => valor.toFixed(1).replace(".", ",");

export function formatarTamanhoArquivo(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${decimal(bytes / 1024)} KB`;
  return `${decimal(bytes / (1024 * 1024))} MB`;
}

export function descreverArquivo(arquivo: MetadadosArquivo): string {
  return `${arquivo.nomeArquivo} · ${rotuloTipoArquivo(arquivo.mimeTipo)} · ${formatarTamanhoArquivo(arquivo.tamanhoBytes)}`;
}
