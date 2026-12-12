function formatarTamanho(bytes) {
  if (bytes === null || bytes === undefined) return '—';
  const mb = Number(bytes) / (1024 * 1024);
  if (Number.isNaN(mb)) return '—';
  return `${mb.toFixed(2)} MB`;
}

function extrairChave(item, tipo) {
  if (tipo === 'comprimido' && item.chaveComprimidoS3) {
    return item.chaveComprimidoS3;
  }
  return (
    item.chave ||
    item.chaveS3 ||
    item.key ||
    item.objectKey ||
    item.caminho ||
    item.nome ||
    item.nomeArquivo ||
    ''
  );
}

function extrairTitulo(item, chave) {
  if (item.titulo) return item.titulo;
  const base = (chave || item.nome || item.nomeArquivo || '').split('/').pop() || 'Vídeo sem título';
  // Se tiver formato "<uuid>-Nome_Do_Video.mp4", tenta destacar o nome final sem quebrar se não tiver UUID
  const semUuid = base.replace(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i,
    ''
  );
  return semUuid.replaceAll('_', ' ');
}

export function VideoCard({ item, tipo, onStatus, onDownload, onExcluir, carregandoAcao }) {
  const chave = extrairChave(item);
  const titulo = extrairTitulo(item, chave);
  const tamanho =
    tipo === 'comprimido' && item.tamanhoComprimidoBytes != null
      ? item.tamanhoComprimidoBytes
      : (item.tamanhoBytes ?? item.tamanho ?? item.size);
  const prefixoId = item.id !== undefined && item.id !== null ? `#${item.id} · ` : '';

  return (
    <div className="video-item">
      <div className="video-nome">{prefixoId}{titulo}</div>
      <div className="video-meta">
        Tamanho: {formatarTamanho(tamanho)}{item.status ? ` · Status: ${item.status}` : ''}
      </div>
      <div className="acoes">
        {tipo === 'original' && (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={carregandoAcao || !chave}
            onClick={() => onStatus(chave)}
          >
            Ver Status
          </button>
        )}

        <button
          type="button"
          className="btn btn-primary"
          disabled={carregandoAcao || !chave}
          onClick={() => onDownload(chave)}
        >
          Baixar (URL)
        </button>

        <button
          type="button"
          className="btn btn-danger"
          disabled={carregandoAcao || !chave}
          onClick={() => onExcluir(chave)}
        >
          Excluir
        </button>
      </div>
    </div>
  );
}