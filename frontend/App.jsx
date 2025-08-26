import { useState, useEffect } from 'react';
import { CommandInput } from './components/CommandInput';
import { CodeEditor } from './components/CodeEditor';
import { ChatInterface } from './components/ChatInterface';
import { ProvidersStatus } from './components/ProvidersStatus';
import { apiService } from './services/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Zap, 
  Code, 
  Globe, 
  AlertCircle,
  CheckCircle,
  Wifi,
  WifiOff,
  Settings
} from 'lucide-react';
import './App.css';

function App() {
  const [currentProject, setCurrentProject] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isModifying, setIsModifying] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking', 'online', 'offline'
  const [error, setError] = useState(null);

  // Verificar status da API ao carregar
  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      await apiService.healthCheck();
      setApiStatus('online');
    } catch (error) {
      setApiStatus('offline');
      console.error('API Health Check failed:', error);
    }
  };

  const handleGenerateProject = async (command) => {
    setIsGenerating(true);
    setError(null);

    try {
      const result = await apiService.generateProject(command);
      
      if (result.success) {
        setCurrentProject(result.project);
      } else {
        setError('Falha ao gerar projeto. Tente novamente.');
      }
    } catch (error) {
      setError(error.message);
      console.error('Error generating project:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleModifyProject = async (modification) => {
    if (!currentProject) return;

    setIsModifying(true);
    setError(null);

    try {
      const result = await apiService.modifyProject(
        currentProject.projectName,
        modification,
        currentProject.structure
      );

      if (result.success) {
        setCurrentProject(prev => ({
          ...prev,
          structure: result.modifiedCode
        }));
      } else {
        throw new Error('Falha ao modificar projeto');
      }
    } catch (error) {
      setError(error.message);
      console.error('Error modifying project:', error);
    } finally {
      setIsModifying(false);
    }
  };

  const handleCodeChange = (filename, newCode) => {
    // Atualizar código quando editado no Monaco Editor
    setCurrentProject(prev => {
      if (!prev) return prev;
      
      const newProject = { ...prev };
      
      // Encontrar e atualizar o arquivo correto
      Object.keys(newProject.structure).forEach(category => {
        if (newProject.structure[category]?.files?.[filename]) {
          newProject.structure[category].files[filename] = newCode;
        }
      });
      
      return newProject;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Plataforma IA-First
                </h1>
              </div>
              <Badge variant="secondary" className="gap-1">
                <Zap className="h-3 w-3" />
                Beta
              </Badge>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge 
                variant={apiStatus === 'online' ? 'default' : 'destructive'} 
                className="gap-1"
              >
                {apiStatus === 'online' ? (
                  <>
                    <Wifi className="h-3 w-3" />
                    API Online
                  </>
                ) : apiStatus === 'offline' ? (
                  <>
                    <WifiOff className="h-3 w-3" />
                    API Offline
                  </>
                ) : (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                    Verificando...
                  </>
                )}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Hero Section */}
          {!currentProject && (
            <div className="text-center space-y-4 py-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Code className="h-12 w-12 text-primary" />
                <Globe className="h-12 w-12 text-primary/60" />
              </div>
              <h2 className="text-4xl font-bold tracking-tight">
                Crie sites e apps com{' '}
                <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Inteligência Artificial
                </span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Descreva o que você quer em linguagem natural e nossa IA gerará o código completo, 
                banco de dados e fará o deploy automaticamente.
              </p>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* API Offline Warning */}
          {apiStatus === 'offline' && (
            <Alert>
              <WifiOff className="h-4 w-4" />
              <AlertDescription>
                A API está offline. Verifique se o backend está rodando em http://localhost:3000
              </AlertDescription>
            </Alert>
          )}

          {/* Command Input */}
          <CommandInput 
            onSubmit={handleGenerateProject} 
            isLoading={isGenerating || apiStatus !== 'online'} 
          />

          {/* Success Message */}
          {currentProject && !isGenerating && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Projeto "{currentProject.projectName}" gerado com sucesso! 
                Use o chat abaixo para fazer modificações.
              </AlertDescription>
            </Alert>
          )}

          {/* Main Content Grid */}
          {currentProject && (
            <Tabs defaultValue="editor" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="editor" className="gap-2">
                  <Code className="h-4 w-4" />
                  Editor
                </TabsTrigger>
                <TabsTrigger value="chat" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Chat IA
                </TabsTrigger>
                <TabsTrigger value="settings" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Configurações
                </TabsTrigger>
              </TabsList>

              <TabsContent value="editor" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-3">
                    <CodeEditor 
                      project={currentProject} 
                      onCodeChange={handleCodeChange}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="chat" className="mt-6">
                <div className="max-w-2xl mx-auto">
                  <ChatInterface 
                    onModifyProject={handleModifyProject}
                    isLoading={isModifying}
                  />
                </div>
              </TabsContent>

              <TabsContent value="settings" className="mt-6">
                <div className="max-w-4xl mx-auto">
                  <ProvidersStatus />
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Providers Status for non-project view */}
          {!currentProject && (
            <div className="max-w-4xl mx-auto">
              <ProvidersStatus />
            </div>
          )}

          {/* Features Section */}
          {!currentProject && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-12">
              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">IA-First</h3>
                  <p className="text-sm text-muted-foreground">
                    Apenas descreva o que você quer e a IA cria tudo automaticamente
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <Code className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Código Completo</h3>
                  <p className="text-sm text-muted-foreground">
                    Frontend, backend e banco de dados gerados automaticamente
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Deploy Instantâneo</h3>
                  <p className="text-sm text-muted-foreground">
                    Seu projeto fica online automaticamente com URL pública
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
