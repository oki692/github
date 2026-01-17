import { useState, useEffect, useRef } from "react";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Toaster } from "@/components/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import Playground from "@/pages/playground";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { ChevronRight, Loader2 } from "lucide-react";

const BackArrow = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M5.293 12.707a1 1 0 0 1 0-1.414l5-5a1 1 0 1 1 1.414 1.414L8.414 11H18a1 1 0 1 1 0 2H8.414l3.293 3.293a1 1 0 0 1-1.414 1.414l-5-5Z" clipRule="evenodd" />
  </svg>
);
import { useIOSKeyboard } from "@/hooks/use-ios-keyboard";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export const AVAILABLE_MODELS = [
  { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral' },
  { id: 'deepseek-r1-0528', name: 'DeepSeek R1', provider: 'NVIDIA' },
  { id: 'deepseek-v3.1', name: 'DeepSeek V3.1', provider: 'NVIDIA' },
  { id: 'qwen-3-coder', name: 'Qwen 3', provider: 'NVIDIA' },
  { id: 'kimi-k2-instruct', name: 'Kimi K2 Instruct', provider: 'NVIDIA' },
  { id: 'kimi-k2-thinking', name: 'Kimi K2 Thinking', provider: 'NVIDIA' },
];

const Logo = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10">
    <g clipPath="url(#clip0_8150_6581)">
      <path d="M9.20509 8.76514V6.50548C9.20509 6.31517 9.27649 6.17237 9.44293 6.07733L13.9861 3.46091C14.6046 3.10416 15.342 2.93772 16.103 2.93772C18.9573 2.93772 20.7651 5.14986 20.7651 7.50457C20.7651 7.67101 20.7651 7.86132 20.7412 8.05164L16.0316 5.29243C15.7462 5.12599 15.4607 5.12599 15.1753 5.29243L9.20509 8.76514ZM19.8136 17.566V12.1665C19.8136 11.8334 19.6708 11.5955 19.3854 11.4291L13.4152 7.95637L15.3656 6.83836C15.5321 6.74332 15.6749 6.74332 15.8413 6.83836L20.3845 9.45477C21.6928 10.216 22.5728 11.8334 22.5728 13.4032C22.5728 15.2108 21.5025 16.8759 19.8136 17.5657V17.566ZM7.80173 12.8088L5.8513 11.6671C5.68486 11.5721 5.61346 11.4293 5.61346 11.239V6.00616C5.61346 3.46114 7.56389 1.53436 10.2042 1.53436C11.2033 1.53436 12.1307 1.86746 12.9159 2.46205L8.2301 5.17374C7.94475 5.34018 7.80196 5.57801 7.80196 5.91112V12.809L7.80173 12.8088ZM12 15.2349L9.20509 13.6651V10.3352L12 8.76537L14.7947 10.3352V13.6651L12 15.2349ZM13.7958 22.4659C12.7967 22.4659 11.8693 22.1328 11.0841 21.5382L15.7699 18.8265C16.0553 18.6601 16.198 18.4223 16.198 18.0892V11.1912L18.1723 12.3329C18.3388 12.4279 18.4102 12.5707 18.4102 12.7611V17.9939C18.4102 20.5389 16.4359 22.4657 13.7958 22.4657V22.4659ZM8.15848 17.1617L3.61528 14.5453C2.30696 13.784 1.42701 12.1667 1.42701 10.5969C1.42701 8.76537 2.52115 7.12417 4.20987 6.43431V11.8575C4.20987 12.1906 4.35266 12.4284 4.63802 12.5948L10.5846 16.0437L8.63415 17.1617C8.46771 17.2567 8.32492 17.2567 8.15848 17.1617ZM7.897 21.0626C5.20919 21.0626 3.23488 19.0407 3.23488 16.5432C3.23488 16.3529 3.25875 16.1626 3.2824 15.9723L7.96817 18.684C8.25352 18.8504 8.53911 18.8504 8.82447 18.684L14.7947 15.2351V17.4948C14.7947 17.6851 14.7233 17.8279 14.5568 17.9229L10.0136 20.5394C9.39518 20.8961 8.6578 21.0626 7.89677 21.0626H7.897ZM13.7958 23.8929C16.6739 23.8929 19.0762 21.8475 19.6235 19.1358C22.2874 18.4459 24 15.9484 24 13.4034C24 11.7383 23.2865 10.121 22.002 8.95546C22.121 8.45591 22.1924 7.95637 22.1924 7.45705C22.1924 4.05573 19.4331 1.51048 16.2458 1.51048C15.6037 1.51048 14.9852 1.60553 14.3668 1.81971C13.2963 0.773101 11.8215 0.107117 10.2042 0.107117C7.32606 0.107117 4.92383 2.15259 4.37653 4.86428C1.7126 5.55414 0 8.05164 0 10.5967C0 12.2617 0.713506 13.8791 1.99795 15.0446C1.87904 15.5441 1.80764 16.0437 1.80764 16.543C1.80764 19.9443 4.56685 22.4896 7.75421 22.4896C8.39632 22.4896 9.01478 22.3945 9.63324 22.1803C10.7035 23.2269 12.1783 23.8929 13.7958 23.8929Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_8150_6581">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

function AuthPage() {
  const { signIn } = useAuthActions();
  const [view, setView] = useState<"login" | "signup">("login");
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setStep("password");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("flow", view === "login" ? "signIn" : "signUp");
    
    try {
      await signIn("password", formData);
    } catch (err: any) {
      setError(err?.message || (view === "login" ? "Nieprawidłowy email lub hasło" : "Nie udało się utworzyć konta"));
    }
    setLoading(false);
  };

  const handleBack = () => {
    setStep("email");
    setError("");
  };

  const switchView = () => {
    setView(view === "login" ? "signup" : "login");
    setStep("email");
    setEmail("");
    setPassword("");
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="flex flex-col gap-6 w-full max-w-md">
        <form onSubmit={step === "email" ? handleEmailSubmit : handleSubmit}>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md">
                <Logo />
              </div>
              <h1 className="text-2xl font-medium">
                {step === "email" 
                  ? (view === "login" ? "Zaloguj się lub zarejestruj" : "Utwórz konto")
                  : "Wprowadź hasło"
                }
              </h1>
            </div>
            <div className="flex flex-col gap-6">
              {step === "email" ? (
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex h-12 w-full rounded-full border border-input bg-transparent px-4 py-1 text-lg transition-colors placeholder:text-muted-foreground focus-visible:outline-none"
                />
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={handleBack} className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-accent">
                      <BackArrow />
                    </button>
                    <span className="text-base text-muted-foreground">{email}</span>
                  </div>
                  <input 
                    type="password" 
                    placeholder="Hasło"
                    required 
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex h-12 w-full rounded-full border border-input bg-transparent px-4 py-1 text-lg transition-colors placeholder:text-muted-foreground focus-visible:outline-none"
                  />
                </>
              )}
              {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
              )}
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full rounded-full bg-black text-white hover:bg-black/90 h-12 text-lg font-normal dark:bg-white dark:text-black dark:hover:bg-white/90 flex items-center justify-center"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (step === "email" ? "Kontynuuj" : (view === "login" ? "Zaloguj się" : "Zarejestruj się"))}
              </button>
              <div className="text-center text-base">
                {view === "login" ? "Nie masz konta?" : "Masz już konto?"}{" "}
                <button type="button" onClick={switchView} className="underline underline-offset-4">
                  {view === "login" ? "Zarejestruj się" : "Zaloguj się"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function NamePage() {
  const updateName = useMutation(api.users.updateName);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    setError("");
    
    try {
      await updateName({ name: name.trim() });
    } catch (err: any) {
      setError(err?.message || "Nie udało się zapisać imienia");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="flex flex-col gap-6 w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md">
                <Logo />
              </div>
              <h1 className="text-2xl font-medium">Podaj swoje imię</h1>
            </div>
            <div className="flex flex-col gap-6">
              <input 
                type="text" 
                placeholder="Imię"
                required 
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex h-12 w-full rounded-full border border-input bg-transparent px-4 py-1 text-lg transition-colors placeholder:text-muted-foreground focus-visible:outline-none"
              />
              {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
              )}
              <button 
                type="submit" 
                disabled={loading || !name.trim()} 
                className="w-full rounded-full bg-black text-white hover:bg-black/90 h-12 text-lg font-normal dark:bg-white dark:text-black dark:hover:bg-white/90 flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Kontynuuj"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function MainApp({ onLogout }: { onLogout: () => void }) {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedModel, setSelectedModel] = useState('deepseek-r1-0528');
  const viewer = useQuery(api.users.viewer);
  
  useIOSKeyboard();

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  const handleNewConversation = () => {
    setSelectedConversationId(null);
  };

  const handleConversationChange = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const userId = viewer?._id ?? "";
  const username = viewer?.name ?? viewer?.email ?? "User";
  const email = viewer?.email ?? "";

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-full w-full max-w-[2400px] mx-auto overflow-hidden bg-background">
        <AppSidebar 
          selectedConversationId={selectedConversationId}
          onSelectConversation={setSelectedConversationId}
          onNewConversation={handleNewConversation}
          refreshTrigger={refreshTrigger}
          userId={userId}
          username={username}
          email={email}
          onLogout={onLogout}
        />
        <SidebarInset className="overflow-hidden min-w-0">
          <header className="app-header bg-background z-10 flex h-11 w-full shrink-0 items-center gap-2 border-b border-transparent px-3 md:px-4 lg:px-6 xl:px-8 mt-2">
            <SidebarTrigger data-testid="button-sidebar-toggle" className="-ml-1" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <span className="text-base font-medium cursor-pointer hover-elevate active-elevate-2 rounded-md px-2 py-1 flex items-center gap-1" data-testid="dropdown-model">
                  {AVAILABLE_MODELS.find(m => m.id === selectedModel)?.name || "Select model"}
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[200px] p-2">
                <DropdownMenuRadioGroup value={selectedModel} onValueChange={setSelectedModel}>
                  {AVAILABLE_MODELS.map((model) => (
                    <DropdownMenuRadioItem 
                      key={model.id} 
                      value={model.id} 
                      className="relative pl-8 pr-3 py-2 font-medium transition-all flex items-center" 
                      data-testid={`dropdown-model-${model.id}`}
                    >
                      <span className="absolute left-2 flex items-center justify-center w-4 h-4">
                        {selectedModel === model.id && (
                          <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor">
                            <path
                              d="M18.0633 5.67387C18.5196 5.98499 18.6374 6.60712 18.3262 7.06343L10.8262 18.0634C10.6585 18.3095 10.3898 18.4679 10.0934 18.4957C9.79688 18.5235 9.50345 18.4178 9.29289 18.2072L4.79289 13.7072C4.40237 13.3167 4.40237 12.6835 4.79289 12.293C5.18342 11.9025 5.81658 11.9025 6.20711 12.293L9.85368 15.9396L16.6738 5.93676C16.9849 5.48045 17.607 5.36275 18.0633 5.67387Z"
                              fill="currentColor"
                            />
                          </svg>
                        )}
                      </span>
                      <span>{model.name}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="flex-1" />
          </header>
          <main className="app-main flex-1 overflow-hidden min-w-0">
            <Playground 
              conversationId={selectedConversationId}
              onConversationChange={handleConversationChange}
              selectedModel={selectedModel}
              onConversationCreated={setSelectedConversationId}
              userId={userId}
            />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function AuthenticatedApp({ onLogout }: { onLogout: () => void }) {
  const viewer = useQuery(api.users.viewer);
  
  if (viewer === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!viewer?.name) {
    return <NamePage />;
  }

  return <MainApp onLogout={onLogout} />;
}

function App() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();

  if (isLoading) {
    return (
      <ThemeProvider>
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      {isAuthenticated ? (
        <AuthenticatedApp onLogout={() => signOut()} />
      ) : (
        <AuthPage />
      )}
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
