import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Mic, Sparkles } from 'lucide-react';

export function CommandInput({ onSubmit, isLoading }) {
  const [command, setCommand] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (command.trim() && !isLoading) {
      onSubmit(command.trim());
      setCommand('');
    }
  };

  const exampleCommands = [
    "Crie um site de e-commerce com carrinho e checkout",
    "Monte um app de controle financeiro com gráficos",
    "Gere um webapp para gerenciar tarefas com drag-and-drop",
    "Crie um blog pessoal com sistema de comentários"
  ];

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Descreva seu projeto</h2>
            </div>
            <p className="text-muted-foreground">
              Digite ou fale o que você quer criar e nossa IA gerará o código completo
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Textarea
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="Ex: Crie um site de e-commerce com carrinho de compras e sistema de pagamento..."
                className="min-h-[120px] pr-12 resize-none"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 h-8 w-8 p-0"
                disabled={isLoading}
              >
                <Mic className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {command.length}/500 caracteres
              </div>
              <Button 
                type="submit" 
                disabled={!command.trim() || isLoading}
                className="gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Gerando...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Gerar Projeto
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Exemplos:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {exampleCommands.map((example, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="justify-start text-left h-auto p-3 whitespace-normal"
                  onClick={() => setCommand(example)}
                  disabled={isLoading}
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

