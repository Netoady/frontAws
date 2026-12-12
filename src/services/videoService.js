const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/videos';

async function tratarResposta(response) {
  const dados = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(dados.erro || dados.message || `Erro HTTP ${response.status}`);
  }
  return dados;
}

export const videoService = {
  async uploadVideo(arquivo) {
    const formData = new FormData();
    formData.append('file', arquivo);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    return tratarResposta(response);
  },

  async listarOriginais() {
    const response = await fetch(`${API_BASE_URL}/originais`);
    return tratarResposta(response);
  },

  async listarComprimidos() {
    const response = await fetch(`${API_BASE_URL}/comprimidos`);
    return tratarResposta(response);
  },

  async buscarPorId(id) {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return tratarResposta(response);
  },

  async buscarOriginalPorId(id) {
    const response = await fetch(`${API_BASE_URL}/${id}/original`);
    return tratarResposta(response);
  },

  async buscarComprimidoPorId(id) {
    const response = await fetch(`${API_BASE_URL}/${id}/comprimido`);
    return tratarResposta(response);
  },

  async consultarStatus(chave) {
    const params = new URLSearchParams({ chave });
    const response = await fetch(`${API_BASE_URL}/status?${params.toString()}`);
    return tratarResposta(response);
  },

  async obterUrlDownload(chave, minutos = 15) {
    const params = new URLSearchParams({ chave, minutos: String(minutos) });
    const response = await fetch(`${API_BASE_URL}/download-url?${params.toString()}`);
    return tratarResposta(response);
  },

  async excluirVideo(chave) {
    const params = new URLSearchParams({ chave });
    const response = await fetch(`${API_BASE_URL}?${params.toString()}`, {
      method: 'DELETE',
    });
    return tratarResposta(response);
  },
};