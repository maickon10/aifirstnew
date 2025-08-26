import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Brain, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Zap,
  Cpu,
  Globe,
  Sparkles
} from 'lucide-react';
import { apiService } from '../services/api';

export function ProvidersStatus() {
  const [providers, setProviders] = useState([]);
  const [health, setHealth] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchProvidersStatus = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getProvidersStatus();
      if (response.success) {
        setProviders(response.providers);
        setHealth(response.health);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Erro ao buscar status dos provedores:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProvidersStatus();
    
    // Atualizar a cada 30 segundos
    const interval = setInterval(fetchProvidersStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const getProviderIcon = (providerName) => {
    const icons = {
      'OpenAI GPT': <Brain className="h-4 w-4" />,
      'Groq Llama 3': <Zap className="h-4 w-4" />,
      'OpenRouter': <Globe className="h-4 w-4" />,
      'Google Gemini': <Sparkles className="h-4 w-4" />
    };
    return icons[providerName] || <Cpu className="h-4 w-4" />;
  };

  const getProviderColor = (providerName, isHealthy) => {
    if (!isHealthy) return 'destructive';
    
    const colors = {
      'OpenAI GPT': 'default',
      'Groq Llama 3': 'secondary',
      'OpenRouter': 'outline',
      'Google Gemini': 'default'
    };
    return colors[providerName] || 'default';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Provedores de IA
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchProvidersStatus}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
        {lastUpdate && (
          <p className="text-sm text-muted-foreground">
            Última atualização: {lastUpdate.toLocaleTimeString()}
          </p>
        )}
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : providers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum provedor de IA configurado</p>
            <p className="text-sm mt-2">
              Configure as chaves de API no arquivo .env
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.map((provider, index) => {
              const isHealthy = health[provider.name] !== false;
              
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getProviderIcon(provider.name)}
                      <span className="font-medium">{provider.name}</span>
                    </div>
                    <Badge
                      variant={getProviderColor(provider.name, isHealthy)}
                      className="gap-1"
                    >
                      {isHealthy ? (
                        <>
                          <CheckCircle className="h-3 w-3" />
                          Online
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          Offline
                        </>
                      )}
                    </Badge>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">
                      Prioridade: {provider.priority}
                    </div>
                    {provider.available && (
                      <div className="text-xs text-green-600">
                        Disponível
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Como funciona
          </h4>
          <p className="text-sm text-muted-foreground">
            A plataforma tenta usar os provedores em ordem de prioridade. Se um falhar, 
            automaticamente tenta o próximo disponível. Isso garante alta disponibilidade 
            e redundância para geração de código.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

