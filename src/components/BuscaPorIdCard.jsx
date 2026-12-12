import { useState } from 'react';
import { videoService } from '../services/videoService';

function formatarMb(mb, bytes) {
  if (mb !== null && mb !== undefined) return `${mb} MB`;
  if (bytes === null || bytes === undefined) return '—';
  return `${(Number(bytes) / (1024 * 1024)).toFixed(2)} MB`;
}

export function BuscaPorIdCard({ onBaixarUrl, carregandoAcao }) {
  const [idBusca, setIdBusca] = useState('');
  const [escopo, setEscopo] = useState('completo'); // 'completo' | 'original' | 'comprimido'
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');
  const [buscando, setBuscando] = useState(false);

  async function handleBuscar(e) {
    e.preventDefault();
    setErro('');
    setResultado(null);

    const idNumero = Number(idBusca);
    if (!idBusca.trim() || Number.isNaN(idNumero) || idNumero <= 0) {
      setErro('Informe um ID numérico válido (ex.: 1).');
      return;
    }

    setBuscando(true);
    try {
      let dados;
      if (escopo === 'original') {
        dados = await videoService.buscarOriginalPorId(idNumero);
      } else if (escopo === 'comprimido') {
        dados = await videoService.buscarComprimidoPorId(idNumero);
      } else {
        dados = await videoService.buscarPorId(idNumero);
      }
      setResultado(dados);
    } catch (err) {
      setErro(err.message);
    } finally {
      setBuscando(false);
    }
  }

  function handleLimpar() {
    setIdBusca('');
    setResultado(null);
    setErro('');
  }

  const original = resultado?.original;
  const comprimido = resultado?.comprimido;

  return (
    <section className="video-item" style={{ marginBottom: '1.5rem' }}>
      <div className="video-nome">Buscar vídeo por ID</div>
      <div className="video-meta" style={{ marginBottom: '0.75rem' }}>
        Consulta detalhada no banco PostgreSQL e sincronização com o S3
      </div>

      <form
        onSubmit={handleBuscar}
        className="acoes"
        style={{ flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}
      >
        <input
          type="number"
          min="1"
          placeholder="ID (ex.: 1)"
          value={idBusca}
          onChange={(e) => setIdBusca(e.target.value)}
          style={{ width: '130px', padding: '0.45rem 0.6rem' }}
        />

        <select
          value={escopo}
          onChange={(e) => setEscopo(e.target.value)}
          style={{ padding: '0.45rem 0.6rem' }}
        >
          <option value="completo">Completo (Original + Comprimido)</option>
          <option value="original">Apenas Original</option>
          <option value="comprimido">Apenas Comprimido</option>
        </select>

        <button type="submit" className="btn btn-primary" disabled={buscando || carregandoAcao}>
          {buscando ? 'Buscando...' : 'Buscar por ID'}
        </button>

        {(resultado || erro) && (
          <button type="button" className="btn btn-secondary" onClick={handleLimpar}>
            Limpar
          </button>
        )}
      </form>

      {erro && (
        <div className="feedback erro" style={{ marginBottom: '0.75rem' }}>
          {erro}
        </div>
      )}

      {resultado && (
        <div className="video-item" style={{ marginTop: '0.5rem' }}>
          <div className="video-nome">
            #{resultado.id} — {resultado.nomeArquivo}
          </div>
          <div className="video-meta" style={{ marginBottom: '0.75rem' }}>
            Status: {resultado.status}
            {resultado.criadoEm ? ` · Criado em: ${resultado.criadoEm}` : ''}
          </div>

          {original && (
            <div style={{ marginBottom: '0.75rem' }}>
              <strong>Original</strong>
              <div className="video-meta">Chave S3: {original.chaveS3}</div>
              <div className="video-meta">
                Tamanho: {formatarMb(original.tamanhoMb, original.tamanhoBytes)}
              </div>
              {onBaixarUrl && original.chaveS3 && (
                <div className="acoes" style={{ marginTop: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={carregandoAcao}
                    onClick={() => onBaixarUrl(original.chaveS3)}
                  >
                    Baixar Original
                  </button>
                </div>
              )}
            </div>
          )}

          {comprimido && (
            <div>
              <strong>Comprimido</strong>
              <div className="video-meta">
                Disponível: {comprimido.disponivel ? 'Sim' : 'Ainda não'}
              </div>
              {comprimido.disponivel ? (
                <>
                  <div className="video-meta">Chave S3: {comprimido.chaveS3}</div>
                  <div className="video-meta">
                    Tamanho: {formatarMb(comprimido.tamanhoMb, comprimido.tamanhoBytes)}
                  </div>
                  {onBaixarUrl && comprimido.chaveS3 && (
                    <div className="acoes" style={{ marginTop: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={carregandoAcao}
                        onClick={() => onBaixarUrl(comprimido.chaveS3)}
                      >
                        Baixar Comprimido
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="video-meta">
                  Aguardando a Lambda + EC2 concluírem a compressão em videos-comprimidos/.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}