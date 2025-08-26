import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Code, 
  Eye, 
  Download, 
  Copy, 
  FileText, 
  Database,
  Globe,
  Server
} from 'lucide-react';

export function CodeEditor({ project, onCodeChange }) {
  const [activeTab, setActiveTab] = useState('frontend');
  const [viewMode, setViewMode] = useState('code'); // 'code' or 'preview'

  if (!project) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <Code className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Nenhum projeto gerado</h3>
          <p className="text-muted-foreground">
            Digite um comando acima para gerar seu primeiro projeto
          </p>
        </CardContent>
      </Card>
    );
  }

  const getFileIcon = (filename) => {
    if (filename.includes('server') || filename.includes('api')) return <Server className="h-4 w-4" />;
    if (filename.includes('database') || filename.includes('.sql')) return <Database className="h-4 w-4" />;
    if (filename.includes('.html') || filename.includes('.jsx')) return <Globe className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  const getLanguage = (filename) => {
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
    if (filename.endsWith('.html')) return 'html';
    if (filename.endsWith('.css')) return 'css';
    if (filename.endsWith('.sql')) return 'sql';
    if (filename.endsWith('.json')) return 'json';
    return 'javascript';
  };

  const renderFileTree = (files, category) => {
    if (!files) return null;

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary" className="gap-1">
            {category === 'frontend' && <Globe className="h-3 w-3" />}
            {category === 'backend' && <Server className="h-3 w-3" />}
            {category === 'database' && <Database className="h-3 w-3" />}
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Badge>
        </div>
        
        {Object.entries(files).map(([filename, content]) => (
          <Card key={filename} className="border-l-4 border-l-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                {getFileIcon(filename)}
                {filename}
                <div className="ml-auto flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="relative">
                <Editor
                  height="300px"
                  language={getLanguage(filename)}
                  value={content}
                  onChange={(value) => onCodeChange && onCodeChange(filename, value)}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: 'on'
                  }}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              {project.projectName || 'Projeto Gerado'}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {project.description || 'Projeto gerado pela IA'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="frontend" className="gap-2">
              <Globe className="h-4 w-4" />
              Frontend
            </TabsTrigger>
            <TabsTrigger value="backend" className="gap-2">
              <Server className="h-4 w-4" />
              Backend
            </TabsTrigger>
            <TabsTrigger value="database" className="gap-2">
              <Database className="h-4 w-4" />
              Database
            </TabsTrigger>
          </TabsList>

          <TabsContent value="frontend" className="mt-4">
            {renderFileTree(project.structure?.frontend?.files, 'frontend')}
          </TabsContent>

          <TabsContent value="backend" className="mt-4">
            {renderFileTree(project.structure?.backend?.files, 'backend')}
          </TabsContent>

          <TabsContent value="database" className="mt-4">
            {project.structure?.database?.schema ? (
              <Card className="border-l-4 border-l-primary/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    schema.sql
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Editor
                    height="300px"
                    language="sql"
                    value={project.structure.database.schema}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      readOnly: false,
                      wordWrap: 'on'
                    }}
                  />
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4" />
                <p>Nenhum esquema de banco de dados gerado</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

