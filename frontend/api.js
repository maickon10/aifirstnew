import axios from 'axios';

// Configuração base da API
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' // Em produção, usar rota relativa
  : 'http://localhost:3000/api'; // Em desenvolvimento, usar localhost

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para logging de requests
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Interceptor para logging de responses
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Serviços da API
export const apiService = {
  // Gerar projeto baseado em comando
  async generateProject(command) {
    try {
      const response = await api.post('/generate-project', { command });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erro ao gerar projeto');
    }
  },

  // Modificar projeto existente
  async modifyProject(projectId, modification, currentCode) {
    try {
      const response = await api.post('/modify-project', {
        projectId,
        modification,
        currentCode
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erro ao modificar projeto');
    }
  },

  // Gerar esquema de banco de dados
  async generateDatabase(description) {
    try {
      const response = await api.post('/generate-database', { description });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erro ao gerar banco de dados');
    }
  },

  // Verificar saúde da API
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('API não está respondendo');
    }
  },

  // Verificar status dos provedores de IA
  async getProvidersStatus() {
    try {
      const response = await api.get('/providers/status');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erro ao buscar status dos provedores');
    }
  }
};

export default api;

