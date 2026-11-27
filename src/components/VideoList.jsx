import { VideoCard } from './VideoCard';

export function VideoList({
  titulo,
  videos,
  tipo,
  mensagemVazio,
  onStatus,
  onDownload,
  onExcluir,
  carregandoAcao,
}) {
  return (
    <section className="card">
      <div className="lista-header">
        <h2>
          {titulo} ({videos.length})
        </h2>
      </div>

      {videos.length === 0 ? (
        <p className="vazio">{mensagemVazio}</p>
      ) : (
        videos.map((item, index) => (
          <VideoCard
            key={item.chave || item.key || index}
            item={item}
            tipo={tipo}
            onStatus={onStatus}
            onDownload={onDownload}
            onExcluir={onExcluir}
            carregandoAcao={carregandoAcao}
          />
        ))
      )}
    </section>
  );
}