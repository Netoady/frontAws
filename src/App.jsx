import { useEffect, useState } from 'react';
import { videoService } from './services/videoService';
import { UploadCard } from './components/UploadCard';
import { BuscaPorIdCard } from './components/BuscaPorIdCard';
import { VideoList } from './components/VideoList';

export default function App() {
  const [originais, setOriginais] = useState([]);
  const [comprimidos, setComprimidos] = useState([]);
  const [carregandoListas, setCarregandoListas] = useState(false);
  const [carregandoAcao, setCarregandoAcao] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function carregarListas() {
    setCarregandoListas(true);
    try {
      const [listaOriginais, listaComprimidos] = await Promise.all([
        videoService.listarOriginais(),
        videoService.listarComprimidos(),
      ]);
      setOriginais(Array.isArray(listaOriginais) ? listaOriginais : []);
      setComprimidos(Array.isArray(listaComprimidos) ? listaComprimidos : []);
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: `Falha ao carregar vídeos: ${erro.message}` });
    } finally {
      setCarregandoListas(false);
    }
  }

  useEffect(() => {
    carregarListas();
  }, []);

  async function handleUploadConcluido(res) {
    const sufixoId = res.id !== undefined ? ` [ID #${res.id}]` : '';
    setFeedback({
      tipo: 'ok',
      texto: `${res.mensagem}${sufixoId} (${res.chaveS3}) — A compressão na EC2 já foi iniciada.`,
    });
    await carregarListas();
  }

  async function handleStatus(chave) {
    setCarregandoAcao(true);
    try {
      const res = await videoService.consultarStatus(chave);
      const statusTexto = res.status || JSON.stringify(res);
      setFeedback({ tipo: 'ok', texto: `Status de ${chave.split('/').pop()}: ${statusTexto}` });
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message });
    } finally {
      setCarregandoAcao(false);
    }
  }

  async function handleDownload(chave) {
    setCarregandoAcao(true);
    try {
      const res = await videoService.obterUrlDownload(chave, 15);
      window.open(res.urlDownload, '_blank', 'noopener,noreferrer');
      setFeedback({
        tipo: 'ok',
        texto: `Link temporário gerado (${res.expiraEmMinutos} min) e aberto em nova aba.`,
      });
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message });
    } finally {
      setCarregandoAcao(false);
    }
  }

  async function handleExcluir(chave) {
    if (!window.confirm(`Deseja realmente excluir "${chave}" do S3?`)) return;

    setCarregandoAcao(true);
    try {
      const res = await videoService.excluirVideo(chave);
      setFeedback({ tipo: 'ok', texto: res.mensagem || 'Vídeo excluído com sucesso.' });
      await carregarListas();
    } catch (erro) {
      setFeedback({ tipo: 'erro', texto: erro.message });
    } finally {
      setCarregandoAcao(false);
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Compressor de Rhavídeos</h1>
        <p>Envio, compressão assíncrona na AWS e gerenciamento S3</p>
      </header>

      <UploadCard
        onUploadConcluido={handleUploadConcluido}
        onErro={(texto) => setFeedback({ tipo: 'erro', texto })}
        onAtualizarListas={carregarListas}
        carregandoListas={carregandoListas}
      />

      <BuscaPorIdCard onBaixarUrl={handleDownload} carregandoAcao={carregandoAcao} />

      {feedback && (
        <div className={`feedback ${feedback.tipo}`} style={{ marginBottom: '1.5rem' }}>
          {feedback.texto}
        </div>
      )}

      <main className="grid-listas">
        <VideoList
          titulo="Originais"
          videos={originais}
          tipo="original"
          mensagemVazio="Nenhum vídeo na pasta videos-originais/."
          onStatus={handleStatus}
          onDownload={handleDownload}
          onExcluir={handleExcluir}
          carregandoAcao={carregandoAcao}
        />

        <VideoList
          titulo="Comprimidos"
          videos={comprimidos}
          tipo="comprimido"
          mensagemVazio="Nenhum vídeo na pasta videos-comprimidos/."
          onStatus={handleStatus}
          onDownload={handleDownload}
          onExcluir={handleExcluir}
          carregandoAcao={carregandoAcao}
        />
      </main>
    </div>
  );
}