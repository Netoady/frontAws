import { useState } from 'react';
import { videoService } from '../services/videoService';

export function UploadCard({ onUploadConcluido, onErro, onAtualizarListas, carregandoListas }) {
  const [arquivo, setArquivo] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!arquivo) {
      onErro('Selecione um arquivo .mp4 antes de enviar.');
      return;
    }

    setEnviando(true);
    try {
      const res = await videoService.uploadVideo(arquivo);
      setArquivo(null);
      e.target.reset();
      await onUploadConcluido(res);
    } catch (erro) {
      onErro(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="card upload-section">
      <h2>Enviar novo vídeo (.mp4)</h2>
      <form className="upload-form" onSubmit={handleSubmit}>
        <input
          type="file"
          accept="video/mp4"
          onChange={(e) => setArquivo(e.target.files?.[0] || null)}
        />
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? 'Enviando para o S3...' : 'Enviar Vídeo'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={carregandoListas}
          onClick={onAtualizarListas}
        >
          {carregandoListas ? 'Atualizando...' : 'Atualizar Listas'}
        </button>
      </form>
    </section>
  );
}