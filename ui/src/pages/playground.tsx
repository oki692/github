import React, { useState, useRef, useEffect, useMemo } from "react";
import ChatInput from "@/components/chat-input";
import { useConversations, Message } from "@/components/app-sidebar";
import { 
  UserMessageBubble,
  AssistantMessageBubble
} from "@/components/message-bubbles";
import { ArtifactPanel, parseArtifactsFromMessage } from "@/components/artifact-panel";
import { ReasoningPanel } from "@/components/reasoning-panel";
import { useArtifacts } from "@/hooks/use-artifacts";
import { useIsMobile } from "@/hooks/use-mobile";
import { Code, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/sheet";

interface PlaygroundProps {
  conversationId: string | null;
  onConversationChange: () => void;
  onConversationCreated: (id: string) => void;
  selectedModel: string;
  userId: string;
}

const API_URL = '/api';
const API_KEY = 'connectkey';

async function generateAITitle(userMessage: string, model: string): Promise<string> {
  try {
    const response = await fetch(`${API_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: 'Jesteś pomocnikiem generującym krótkie tytuły dla rozmów. Na podstawie pierwszej wiadomości użytkownika wygeneruj krótki, opisowy tytuł (maksymalnie 5 słów). Odpowiedz TYLKO tytułem, bez cudzysłowów, bez kropki na końcu.'
          },
          {
            role: 'user',
            content: `Wygeneruj krótki tytuł dla rozmowy rozpoczynającej się od: "${userMessage.slice(0, 200)}"`
          }
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate title');
    }

    const data = await response.json();
    const title = data.choices?.[0]?.message?.content?.trim();
    
    if (title && title.length > 0 && title.length <= 60) {
      return title;
    }
    return userMessage.trim().slice(0, 50) + (userMessage.length > 50 ? '...' : '');
  } catch (error) {
    console.error('Failed to generate AI title:', error);
    return userMessage.trim().slice(0, 50) + (userMessage.length > 50 ? '...' : '');
  }
}

export default function Playground({ conversationId, onConversationChange, onConversationCreated, selectedModel, userId }: PlaygroundProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const currentConversationIdRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMobile = useIsMobile();
  
  const { createConversation, updateConversation, conversations } = useConversations(userId);

  const currentConversation = useMemo(() => {
    if (!conversationId) return null;
    return conversations.find(c => c._id === conversationId) ?? null;
  }, [conversationId, conversations]);

  const {
    artifacts,
    selectedArtifactId,
    isPanelOpen,
    addArtifacts,
    updateArtifact,
    selectArtifact,
    closePanel,
    togglePanel,
    openPanel,
    clearArtifacts,
  } = useArtifacts();

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    container.scrollTop = container.scrollHeight;
  }, [messages]);

  const loadedConversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    currentConversationIdRef.current = conversationId;
    
    if (conversationId && currentConversation) {
      if (loadedConversationIdRef.current !== conversationId) {
        loadedConversationIdRef.current = conversationId;
        setMessages(currentConversation.messages);
        clearArtifacts();
        const allArtifacts = currentConversation.messages
          .filter((m: Message) => m.role === 'assistant')
          .flatMap((m: Message) => parseArtifactsFromMessage(m.content));
        if (allArtifacts.length > 0) {
          addArtifacts(allArtifacts);
        }
      }
    } else if (!conversationId) {
      loadedConversationIdRef.current = null;
      setMessages([]);
      clearArtifacts();
    }
  }, [conversationId, currentConversation, addArtifacts, clearArtifacts]);

  const saveConversation = async (msgs: Message[], existingId: string | null) => {
    const messagesWithoutStreaming = msgs.map(({ isStreaming, ...rest }) => rest);
    
    if (existingId) {
      await updateConversation(existingId, { messages: messagesWithoutStreaming });
      onConversationChange();
    } else {
      const firstUserMessage = msgs.find(m => m.role === "user");
      const tempTitle = firstUserMessage ? firstUserMessage.content.slice(0, 30) + "..." : "New conversation";
      
      const newConversationId = await createConversation(tempTitle, messagesWithoutStreaming);
      currentConversationIdRef.current = newConversationId;
      onConversationCreated(newConversationId);
      onConversationChange();
      
      if (firstUserMessage) {
        const aiTitle = await generateAITitle(firstUserMessage.content, selectedModel);
        await updateConversation(newConversationId, { title: aiTitle });
        onConversationChange();
      }
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  };

  const handleSubmit = async (message: string, imageBase64?: string) => {
    if (!message.trim() && !imageBase64) return;

    const userMessage: Message = { 
      role: "user", 
      content: message.trim() || "What's in this image?",
      imageUrl: imageBase64
    };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const assistantMessage: Message = {
      role: "assistant",
      content: "",
      isStreaming: true
    };
    setMessages([...newMessages, assistantMessage]);

    abortControllerRef.current = new AbortController();

    try {
      const apiMessages = newMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch(`${API_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: apiMessages,
          stream: true,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || 'API request failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let fullContent = '';
      let reasoning = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              console.log('Parsed chunk:', parsed);
              const delta = parsed.choices?.[0]?.delta;
              console.log('Delta:', delta);
              
              if (delta?.reasoning_content) {
                reasoning += delta.reasoning_content;
              }
              if (delta?.content) {
                fullContent += delta.content;
                console.log('Current fullContent:', fullContent);
              }

              setMessages(prev => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: fullContent,
                    reasoning: reasoning || undefined,
                    isStreaming: true
                  };
                }
                return updated;
              });
            } catch {
            }
          }
        }
      }

      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: fullContent,
            reasoning: reasoning || undefined,
            isStreaming: false
          };
        }
        return updated;
      });

      const newArtifacts = parseArtifactsFromMessage(fullContent);
      if (newArtifacts.length > 0) {
        addArtifacts(newArtifacts);
      }

      const finalMessages = [...newMessages, { role: "assistant" as const, content: fullContent, reasoning: reasoning || undefined }];
      saveConversation(finalMessages, currentConversationIdRef.current);

    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setMessages(prev => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
            updated[lastIdx] = { ...updated[lastIdx], isStreaming: false };
          }
          return updated;
        });
      } else {
        const errorMessage: Message = {
          role: "assistant",
          content: `Error: ${(error as Error).message}`
        };
        setMessages([...newMessages, errorMessage]);
        saveConversation([...newMessages, errorMessage], currentConversationIdRef.current);
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const desktopArtifactPanel = (
    <ArtifactPanel
      artifacts={artifacts}
      selectedArtifactId={selectedArtifactId}
      onSelectArtifact={selectArtifact}
      onUpdateArtifact={updateArtifact}
      onClose={closePanel}
      isOpen={isPanelOpen}
      isMobile={false}
    />
  );

  const mobileArtifactPanel = (
    <ArtifactPanel
      artifacts={artifacts}
      selectedArtifactId={selectedArtifactId}
      onSelectArtifact={selectArtifact}
      onUpdateArtifact={updateArtifact}
      onClose={closePanel}
      isOpen={isPanelOpen}
      isMobile={true}
    />
  );

  return (
    <div className="flex h-full overflow-hidden">
      <div className={`flex flex-col flex-1 overflow-hidden px-2 lg:px-4 xl:px-6 transition-all duration-300 ${isPanelOpen && !isMobile ? 'w-1/2 lg:w-[55%] xl:w-[60%] 2xl:w-[62%]' : 'w-full'}`}>
        <div 
          ref={scrollContainerRef} 
          className="relative flex-1 overflow-y-auto scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="flex flex-col gap-2 px-4 md:px-8 lg:px-10 xl:px-12 py-8 max-w-2xl lg:max-w-3xl xl:max-w-4xl 2xl:max-w-5xl 3xl:max-w-6xl mx-auto w-full">

            {messages.map((message, index) => {
              const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
              const isBeforeAssistant = message.role === "user" && nextMessage?.role === "assistant";
              return (
                <React.Fragment key={index}>
                  {message.role === "user" ? (
                    <div
                      className={`flex justify-end ${isBeforeAssistant ? "mb-4" : ""}`}
                      data-testid={`message-${message.role}-${index}`}
                    >
                      <UserMessageBubble 
                        content={message.content} 
                        imageUrl={message.imageUrl} 
                        index={index} 
                      />
                    </div>
                  ) : (
                    <>
                      {message.reasoning && (
                        <div className="reasoning-container">
                          <ReasoningPanel reasoning={message.reasoning} />
                        </div>
                      )}
                      <div
                        className="flex justify-start"
                        data-testid={`message-${message.role}-${index}`}
                      >
                        <AssistantMessageBubble 
                          content={message.content}
                          reasoning={message.reasoning}
                          isStreaming={message.isStreaming}
                          onOpenArtifact={openPanel}
                        />
                      </div>
                    </>
                  )}
                </React.Fragment>
              );
            })}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {messages.length === 0 && !isMobile ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 -mt-32">
            <h1 className="text-3xl font-normal text-foreground mb-6">Ask anything</h1>
            <div className="w-full max-w-2xl">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <ChatInput onSubmit={handleSubmit} isLoading={isLoading} onStop={handleStop} />
                </div>
                {artifacts.length > 0 && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={togglePanel}
                    className="h-10 w-10 shrink-0"
                    title="Toggle Artifacts Panel"
                  >
                    <Code className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="chat-input-container shrink-0 mx-auto w-full max-w-3xl lg:max-w-4xl xl:max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl px-2 sm:px-4 lg:px-6 xl:px-8 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 mb-4 bg-background">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <ChatInput onSubmit={handleSubmit} isLoading={isLoading} onStop={handleStop} />
              </div>
              {artifacts.length > 0 && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={togglePanel}
                  className="h-10 w-10 shrink-0"
                  title="Toggle Artifacts Panel"
                >
                  <Code className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {isMobile ? (
        <Sheet open={isPanelOpen && artifacts.length > 0} onOpenChange={(open) => !open && closePanel()}>
          <SheetContent side="bottom" className="h-[calc(100vh-2rem)] rounded-t-[2rem] bg-white dark:bg-[#1c1c1e] px-4 flex flex-col">
            <SheetHeader className="shrink-0 border-b border-border pb-4">
              <SheetTitle>Artifacts</SheetTitle>
              <SheetDescription>
                {artifacts.length > 1 
                  ? `${artifacts.findIndex(a => a.id === selectedArtifactId) + 1} / ${artifacts.length}` 
                  : "Kod wygenerowany przez AI"}
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-hidden flex flex-col mt-4">
              {artifacts.length > 1 && (
                <div className="flex items-center justify-center gap-2 pb-2 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                    const idx = artifacts.findIndex(a => a.id === selectedArtifactId);
                    const newIdx = idx > 0 ? idx - 1 : artifacts.length - 1;
                    selectArtifact(artifacts[newIdx].id);
                  }}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                    const idx = artifacts.findIndex(a => a.id === selectedArtifactId);
                    const newIdx = idx < artifacts.length - 1 ? idx + 1 : 0;
                    selectArtifact(artifacts[newIdx].id);
                  }}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <div className="flex-1 overflow-hidden pb-8">
                {mobileArtifactPanel}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        isPanelOpen && artifacts.length > 0 && (
          <div className="w-1/2 lg:w-[45%] xl:w-[40%] 2xl:w-[38%] h-full transition-all duration-300">
            {desktopArtifactPanel}
          </div>
        )
      )}
    </div>
  );
}
