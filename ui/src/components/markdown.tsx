"use client"

import { Streamdown } from "streamdown"
import { cn } from "@/lib/utils"

interface MarkdownProps {
  children: string
  className?: string
  onOpenArtifact?: () => void
}

function ExpandIcon({ onClick }: { onClick?: () => void }) {
  if (!onClick) return null;
  
  return (
    <button
      onClick={onClick}
      className="absolute top-2 right-2 p-1.5 rounded-md bg-zinc-200/80 dark:bg-zinc-700/80 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
      title="Open in Artifacts"
    >
      <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-zinc-600 dark:text-zinc-300">
        <path d="M13 4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0V6.414l-3.793 3.793a1 1 0 0 1-1.414-1.414L17.586 5H14a1 1 0 0 1-1-1Zm-9 9a1 1 0 0 1 1 1v3.586l3.793-3.793a1 1 0 0 1 1.414 1.414L6.414 19H10a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" />
      </svg>
    </button>
  );
}

export function Markdown({ children, className, onOpenArtifact }: MarkdownProps) {
  return (
    <div className={cn(className)}>
      <Streamdown
        components={{
          pre: ({ children }) => (
            <pre className="relative my-3 overflow-x-auto rounded-md bg-zinc-100 dark:bg-zinc-900 p-4 text-sm group">
              {children}
              <ExpandIcon onClick={onOpenArtifact} />
            </pre>
          ),
          code: ({ children, className: codeClassName }) => {
            const isBlock = codeClassName?.includes("language-");
            
            if (isBlock) {
              return (
                <code className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
                  {children}
                </code>
              );
            }
            return (
              <code className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-sm">
                {children}
              </code>
            );
          },
        }}
      >
        {children}
      </Streamdown>
    </div>
  )
}
