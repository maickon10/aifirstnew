import express from 'express';
import cors from 'cors';
import routes from './routes';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors({
  origin: '*', // Permitir todas as origens para desenvolvimento
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rotas
app.use('/', routes);

app.get('/', (req, res) => {
  res.json({
    message: 'Backend da Plataforma IA-First está funcionando!',
    version: '1.0.0',
    endpoints: [
      'POST /api/generate-project',
      'POST /api/modify-project', 
      'POST /api/generate-database',
      'GET /api/health'
    ]
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});


