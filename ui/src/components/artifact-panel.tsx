import { useState, useCallback, Suspense, useEffect } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { X, Code, FileText, Globe, Copy, Check, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/button";
import { type Artifact } from "@/lib/liveblocks";
import { cn } from "@/lib/utils";

interface ArtifactPanelProps {
  artifacts: Artifact[];
  selectedArtifactId: string | null;
  onSelectArtifact: (id: string | null) => void;
  onUpdateArtifact: (id: string, content: string) => void;
  onClose: () => void;
  isOpen: boolean;
  isMobile?: boolean;
}

function getLanguageExtension(language?: string) {
  switch (language) {
    case "javascript":
    case "jsx":
    case "typescript":
    case "tsx":
      return javascript({ jsx: true, typescript: language?.includes("ts") });
    case "python":
      return python();
    case "html":
      return html();
    case "css":
      return css();
    default:
      return javascript();
  }
}

function getArtifactIcon(type: Artifact["type"]) {
  switch (type) {
    case "code":
      return Code;
    case "html":
      return Globe;
    default:
      return FileText;
  }
}

function ArtifactTabs({ 
  artifacts, 
  selectedId, 
  onSelect 
}: { 
  artifacts: Artifact[]; 
  selectedId: string | null; 
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-2 px-1">
      {artifacts.map((artifact) => {
        const Icon = getArtifactIcon(artifact.type);
        const isSelected = artifact.id === selectedId;
        
        return (
          <button
            key={artifact.id}
            onClick={() => onSelect(artifact.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
              isSelected 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted hover:bg-muted/80 text-muted-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="max-w-[120px] truncate">{artifact.title}</span>
          </button>
        );
      })}
    </div>
  );
}

function CodeEditor({ 
  artifact, 
  onUpdate,
  isMobile = false
}: { 
  artifact: Artifact; 
  onUpdate: (content: string) => void;
  isMobile?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [artifact.content]);

  const isHtml = artifact.type === "html" || artifact.language === "html";

  return (
    <div className="flex flex-col h-full">
      {!isMobile && (
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {artifact.language || artifact.type}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {isHtml && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
                className="h-7 px-2"
              >
                <Play className="h-3.5 w-3.5 mr-1" />
                {showPreview ? "Code" : "Preview"}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>
      )}
      
      <div className="flex-1 overflow-hidden">
        {showPreview && isHtml ? (
          <iframe
            srcDoc={artifact.content}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts"
            title="HTML Preview"
          />
        ) : (
          <CodeMirror
            value={artifact.content}
            height="100%"
            extensions={[getLanguageExtension(artifact.language)]}
            onChange={onUpdate}
            theme="dark"
            className="h-full text-sm"
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightActiveLine: true,
              foldGutter: true,
            }}
          />
        )}
      </div>
    </div>
  );
}

function TextEditor({ 
  artifact, 
  onUpdate 
}: { 
  artifact: Artifact; 
  onUpdate: (content: string) => void;
}) {
  return (
    <div className="flex flex-col h-full p-4">
      <textarea
        value={artifact.content}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onUpdate(e.target.value)}
        className="flex-1 w-full resize-none bg-transparent border-0 focus:outline-none text-sm leading-relaxed"
        placeholder="Start typing..."
      />
    </div>
  );
}

function ArtifactContent({ 
  artifact, 
  onUpdate,
  isMobile = false
}: { 
  artifact: Artifact; 
  onUpdate: (content: string) => void;
  isMobile?: boolean;
}) {
  if (artifact.type === "code" || artifact.type === "html") {
    return <CodeEditor artifact={artifact} onUpdate={onUpdate} isMobile={isMobile} />;
  }
  return <TextEditor artifact={artifact} onUpdate={onUpdate} />;
}

export function ArtifactPanel({
  artifacts,
  selectedArtifactId,
  onSelectArtifact,
  onUpdateArtifact,
  onClose,
  isOpen,
  isMobile = false,
}: ArtifactPanelProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (selectedArtifactId) {
      const index = artifacts.findIndex(a => a.id === selectedArtifactId);
      if (index !== -1) {
        setCurrentIndex(index);
      }
    }
  }, [selectedArtifactId, artifacts]);

  const selectedArtifact = artifacts[currentIndex] || artifacts[0];

  const handlePrev = () => {
    setCurrentIndex((prev: number) => (prev > 0 ? prev - 1 : artifacts.length - 1));
    const newArtifact = artifacts[currentIndex > 0 ? currentIndex - 1 : artifacts.length - 1];
    if (newArtifact) onSelectArtifact(newArtifact.id);
  };

  const handleNext = () => {
    setCurrentIndex((prev: number) => (prev < artifacts.length - 1 ? prev + 1 : 0));
    const newArtifact = artifacts[currentIndex < artifacts.length - 1 ? currentIndex + 1 : 0];
    if (newArtifact) onSelectArtifact(newArtifact.id);
  };

  const handleUpdate = useCallback((content: string) => {
    if (selectedArtifact) {
      onUpdateArtifact(selectedArtifact.id, content);
    }
  }, [selectedArtifact, onUpdateArtifact]);

  if (!isOpen || artifacts.length === 0) return null;

  if (isMobile) {
    return (
      <div className="h-full w-full rounded-[1.5rem] bg-[#f2f2f2] dark:bg-[#2c2c2e] overflow-hidden">
        {selectedArtifact && (
          <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading...</div>}>
            <ArtifactContent 
              artifact={selectedArtifact} 
              onUpdate={handleUpdate}
              isMobile={true}
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background border-l border-border">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Artifacts</span>
          <span className="text-xs text-muted-foreground">
            {currentIndex + 1} / {artifacts.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handlePrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {artifacts.length > 1 && (
        <div className="border-b border-border">
          <ArtifactTabs 
            artifacts={artifacts} 
            selectedId={selectedArtifact?.id || null} 
            onSelect={onSelectArtifact}
          />
        </div>
      )}

      <div className="flex-1 overflow-hidden rounded-[1.5rem] bg-[#f2f2f2] dark:bg-[#2c2c2e]">
        {selectedArtifact && (
          <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading...</div>}>
            <ArtifactContent 
              artifact={selectedArtifact} 
              onUpdate={handleUpdate}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}

export function parseArtifactsFromMessage(content: string): Artifact[] {
  const artifacts: Artifact[] = [];
  
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let match;
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1] || "text";
    const code = match[2].trim();
    
    if (code.length < 50) continue;
    
    const isHtml = language === "html" || code.includes("<!DOCTYPE") || code.includes("<html");
    
    artifacts.push({
      id: `artifact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: isHtml ? "html" : "code",
      title: getArtifactTitle(code, language),
      content: code,
      language,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
  
  return artifacts;
}

function getArtifactTitle(code: string, language: string): string {
  const functionMatch = code.match(/(?:function|const|let|var|def|class)\s+(\w+)/);
  if (functionMatch) {
    return functionMatch[1];
  }
  
  const titleMatch = code.match(/<title>(.*?)<\/title>/i);
  if (titleMatch) {
    return titleMatch[1];
  }
  
  return `${language.charAt(0).toUpperCase() + language.slice(1)} Snippet`;
}
