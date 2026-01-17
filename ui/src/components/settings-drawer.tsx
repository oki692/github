import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { AVAILABLE_MODELS } from "@/App";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/sheet";
import { Label } from "@/components/label";
import { Separator } from "@/components/separator";

const THEME_OPTIONS = [
  { id: "system", name: "Systemowy" },
  { id: "light", name: "Jasny" },
  { id: "dark", name: "Ciemny" },
] as const;

interface SettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  username?: string;
  email?: string;
  onLogout?: () => void;
  onDeleteAllChats?: () => void;
}

function UserProfile({ username, email }: { username?: string; email?: string }) {
  const displayName = username || "User";
  return (
    <div className="flex flex-col items-center py-6">
      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary text-primary-foreground text-2xl font-semibold">
        {displayName.charAt(0).toUpperCase()}
      </div>
      <span className="mt-3 text-base font-medium">{displayName}</span>
    </div>
  );
}

function SettingsContent({ email, onLogout, onDeleteAllChats }: { email?: string; onLogout?: () => void; onDeleteAllChats?: () => void }) {
  const { theme, setTheme } = useTheme();
  const [defaultModel, setDefaultModel] = useState('deepseek-r1-0528');
  const [showMemorySection, setShowMemorySection] = useState(false);
  const [showModelSection, setShowModelSection] = useState(false);
  const [showThemeSection, setShowThemeSection] = useState(false);
  const displayEmail = email || "user@example.com";

  return (
    <div className="space-y-4 w-full px-1">
      <div className="rounded-[1.5rem] bg-[#f2f2f2] dark:bg-[#2c2c2e] px-4 py-0 space-y-0">
        <div className="flex items-center justify-between gap-4 py-3">
          <Label className="text-sm font-medium flex items-center gap-2">
            <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M6.95984 4.00006H17.0402C17.706 4.00005 18.2656 4.00003 18.7234 4.03744C19.2022 4.07656 19.6571 4.1615 20.089 4.38154C20.7475 4.7171 21.283 5.25253 21.6185 5.9111C21.8386 6.34295 21.9235 6.79791 21.9626 7.27664C22 7.7345 22 8.29402 22 8.95988V15.0402C22 15.7061 22 16.2656 21.9626 16.7235C21.9235 17.2022 21.8386 17.6572 21.6185 18.089C21.283 18.7476 20.7475 19.283 20.089 19.6186C19.6571 19.8386 19.2021 19.9236 18.7234 19.9627C18.2656 20.0001 17.706 20.0001 17.0402 20.0001H6.95982C6.29396 20.0001 5.73444 20.0001 5.27657 19.9627C4.79785 19.9236 4.34289 19.8386 3.91103 19.6186C3.25247 19.283 2.71704 18.7476 2.38148 18.089C2.16144 17.6572 2.0765 17.2022 2.03738 16.7235C1.99997 16.2656 1.99999 15.7061 2 15.0402V8.9599C1.99999 8.29403 1.99997 7.73451 2.03738 7.27664C2.0765 6.79791 2.16144 6.34295 2.38148 5.9111C2.71704 5.25253 3.25247 4.7171 3.91103 4.38154C4.34289 4.1615 4.79785 4.07656 5.27657 4.03744C5.73445 4.00003 6.29397 4.00005 6.95984 4.00006ZM5.43944 6.0308C5.0844 6.05981 4.92194 6.11111 4.81902 6.16355C4.53677 6.30736 4.3073 6.53683 4.16349 6.81908C4.12649 6.89169 4.09006 6.99394 4.06163 7.17255C4.06673 7.17601 4.07181 7.17953 4.07686 7.18309L11.4235 12.369C11.7692 12.613 12.2311 12.613 12.5769 12.369L19.9235 7.18309C19.9284 7.1796 19.9334 7.17616 19.9384 7.17277C19.91 6.99402 19.8735 6.89172 19.8365 6.81908C19.6927 6.53683 19.4632 6.30736 19.181 6.16355C19.0781 6.11111 18.9156 6.05981 18.5606 6.0308C18.1939 6.00084 17.7166 6.00006 17 6.00006H7C6.28344 6.00006 5.80615 6.00084 5.43944 6.0308ZM20 9.57717L13.7302 14.0029C12.693 14.735 11.3073 14.735 10.2701 14.0029L4 9.57692V15.0001C4 15.7166 4.00078 16.1939 4.03074 16.5606C4.05975 16.9157 4.11105 17.0781 4.16349 17.181C4.3073 17.4633 4.53677 17.6928 4.81902 17.8366C4.92194 17.889 5.0844 17.9403 5.43944 17.9693C5.80615 17.9993 6.28343 18.0001 7 18.0001H17C17.7166 18.0001 18.1939 17.9993 18.5606 17.9693C18.9156 17.9403 19.0781 17.889 19.181 17.8366C19.4632 17.6928 19.6927 17.4633 19.8365 17.181C19.889 17.0781 19.9403 16.9157 19.9693 16.5606C19.9992 16.1939 20 15.7166 20 15.0001V9.57717Z"
                fill="currentColor"
              />
            </svg>
            Email
          </Label>
          <span className="text-sm text-muted-foreground">{displayEmail}</span>
        </div>
        <Separator />
        <button 
          className="flex items-center justify-between gap-4 py-3 w-full"
          onClick={() => setShowModelSection(!showModelSection)}
        >
          <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
            <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M9.96751 2.23646C10.86 0.652956 13.1403 0.652948 14.0329 2.23645L16.169 6.02623C16.2165 6.11062 16.2984 6.17014 16.3934 6.1893L20.6578 7.04973C22.4396 7.40924 23.1442 9.57795 21.914 10.9161L18.9698 14.1188C18.9043 14.1901 18.873 14.2864 18.8841 14.3826L19.3836 18.7042C19.5922 20.5099 17.7474 21.8502 16.0946 21.0937L12.1389 19.2833C12.0508 19.243 11.9496 19.243 11.8615 19.2833L7.90578 21.0937C6.25295 21.8502 4.40814 20.5099 4.61683 18.7042L5.11628 14.3826C5.1274 14.2864 5.09611 14.1901 5.03054 14.1188L2.08634 10.9161C0.856146 9.57795 1.56079 7.40924 3.34261 7.04973L7.60698 6.1893C7.70194 6.17014 7.78387 6.11062 7.83143 6.02623L9.96751 2.23646ZM12.2906 3.21849C12.1631 2.99228 11.8373 2.99227 11.7098 3.21849L9.57373 7.00826C9.24076 7.59901 8.66727 8.01567 8.00255 8.1498L3.73817 9.01022C3.48363 9.06158 3.38297 9.37139 3.55871 9.56256L6.50291 12.7652C6.96185 13.2644 7.18091 13.9386 7.10305 14.6122L6.6036 18.9338C6.57379 19.1917 6.83733 19.3832 7.07345 19.2751L11.0291 17.4647C11.6458 17.1825 12.3546 17.1825 12.9712 17.4647L16.9269 19.2751C17.1631 19.3832 17.4266 19.1917 17.3968 18.9338L16.8973 14.6122C16.8195 13.9386 17.0385 13.2644 17.4975 12.7652L20.4417 9.56256C20.6174 9.3714 20.5168 9.06158 20.2622 9.01022L15.9978 8.1498C15.3331 8.01567 14.7596 7.59901 14.4266 7.00826L12.2906 3.21849Z"
                fill="currentColor"
              />
            </svg>
            Default model
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{AVAILABLE_MODELS.find(m => m.id === defaultModel)?.name || "Wybierz model"}</span>
            <ChevronRight className={`h-4 w-4 opacity-50 transition-transform ${showModelSection ? 'rotate-90' : ''}`} />
          </div>
        </button>
        {showModelSection && (
          <>
            <Separator />
            <div className="py-3 space-y-1">
              {AVAILABLE_MODELS.map((model) => (
                <button
                  key={model.id}
                  className="flex items-center gap-3 w-full py-2 px-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  onClick={() => setDefaultModel(model.id)}
                  data-testid={`dropdown-default-model-${model.id}`}
                >
                  <span className="flex items-center justify-center w-5 h-5">
                    {defaultModel === model.id && (
                      <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor" className="text-primary">
                        <path
                          d="M18.0633 5.67387C18.5196 5.98499 18.6374 6.60712 18.3262 7.06343L10.8262 18.0634C10.6585 18.3095 10.3898 18.4679 10.0934 18.4957C9.79688 18.5235 9.50345 18.4178 9.29289 18.2072L4.79289 13.7072C4.40237 13.3167 4.40237 12.6835 4.79289 12.293C5.18342 11.9025 5.81658 11.9025 6.20711 12.293L9.85368 15.9396L16.6738 5.93676C16.9849 5.48045 17.607 5.36275 18.0633 5.67387Z"
                          fill="currentColor"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="text-sm font-medium">{model.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <Separator />
        <button 
          className="flex items-center justify-between gap-4 py-3 w-full"
          onClick={() => setShowMemorySection(!showMemorySection)}
        >
          <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
            <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M6.00633 5.5C6.02321 5.53319 6.07042 5.60366 6.19525 5.70906C6.42458 5.9027 6.81573 6.12215 7.38659 6.32603C8.5196 6.73067 10.1506 7 12 7C13.8494 7 15.4804 6.73067 16.6134 6.32603C17.1843 6.12215 17.5754 5.9027 17.8048 5.70906C17.9296 5.60366 17.9768 5.53319 17.9937 5.5C17.9768 5.46681 17.9296 5.39634 17.8048 5.29094C17.5754 5.0973 17.1843 4.87785 16.6134 4.67397C15.4804 4.26933 13.8494 4 12 4C10.1506 4 8.5196 4.26933 7.38659 4.67397C6.81573 4.87785 6.42458 5.0973 6.19525 5.29094C6.07042 5.39634 6.02321 5.46681 6.00633 5.5ZM18 7.91726C17.7726 8.02403 17.5333 8.12123 17.2861 8.20951C15.8856 8.70968 14.0166 9 12 9C9.98341 9 8.1144 8.70968 6.71392 8.20951C6.46674 8.12123 6.22738 8.02403 6 7.91726V11.9866C6.00813 12.0073 6.03931 12.0661 6.14259 12.1624C6.31976 12.3277 6.63181 12.5252 7.10609 12.7189C8.04837 13.1039 9.43027 13.3932 11.051 13.476C11.6026 13.5042 12.0269 13.9741 11.9987 14.5257C11.9705 15.0773 11.5005 15.5016 10.949 15.4734C9.17744 15.3829 7.55934 15.0646 6.34969 14.5704C6.23097 14.5219 6.11419 14.4709 6 14.4173V18.4866C6.00813 18.5073 6.03931 18.5661 6.14259 18.6624C6.31976 18.8277 6.63181 19.0252 7.10609 19.2189C8.04837 19.6039 9.43027 19.8932 11.051 19.976C11.6026 20.0042 12.0269 20.4741 11.9987 21.0257C11.9705 21.5773 11.5005 22.0016 10.949 21.9734C9.17744 21.8829 7.55934 21.5646 6.34969 21.0704C5.74801 20.8246 5.19611 20.5146 4.77833 20.1249C4.35948 19.7341 4 19.1866 4 18.5V5.5C4 4.74631 4.43048 4.16346 4.90494 3.76283C5.38405 3.35829 6.01803 3.03902 6.71392 2.79049C8.1144 2.29032 9.98341 2 12 2C14.0166 2 15.8856 2.29032 17.2861 2.79049C17.982 3.03902 18.616 3.35829 19.0951 3.76283C19.5695 4.16346 20 4.74631 20 5.5V10C20 10.5523 19.5523 11 19 11C18.4477 11 18 10.5523 18 10V7.91726Z"
                fill="currentColor"
              />
              <path
                d="M17.4635 13H18.5364C18.8205 13 19.0802 13.1605 19.2072 13.4146L19.7416 14.4833L20.9344 14.4118C21.218 14.3947 21.4868 14.5394 21.6288 14.7854L22.1653 15.7146C22.3074 15.9606 22.2982 16.2658 22.1417 16.5028L21.4833 17.5L22.1417 18.4972C22.2982 18.7342 22.3074 19.0394 22.1653 19.2854L21.6289 20.2146C21.4868 20.4606 21.218 20.6053 20.9344 20.5882L19.7416 20.5167L19.2072 21.5854C19.0802 21.8395 18.8205 22 18.5364 22H17.4635C17.1794 22 16.9197 21.8395 16.7926 21.5854L16.2583 20.5167L15.0655 20.5883C14.782 20.6053 14.5131 20.4606 14.3711 20.2146L13.8346 19.2854C13.6926 19.0394 13.7017 18.7342 13.8582 18.4972L14.5166 17.5L13.8583 16.5028C13.7017 16.2658 13.6926 15.9606 13.8346 15.7146L14.3711 14.7854C14.5131 14.5394 14.782 14.3947 15.0656 14.4117L16.2583 14.4833L16.7926 13.4146C16.9197 13.1605 17.1794 13 17.4635 13ZM17.9999 19C18.8284 19 19.4999 18.3284 19.4999 17.5C19.4999 16.6716 18.8284 16 17.9999 16C17.1715 16 16.4999 16.6716 16.4999 17.5C16.4999 18.3284 17.1715 19 17.9999 19Z"
                fill="currentColor"
              />
            </svg>
            Pamięć
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Włączona</span>
            <ChevronRight className={`h-4 w-4 opacity-50 transition-transform ${showMemorySection ? 'rotate-90' : ''}`} />
          </div>
        </button>
        {showMemorySection && (
          <>
            <Separator />
            <div className="py-3">
              <p className="text-xs text-muted-foreground mb-3">Zarządzaj zapisanymi czatami</p>
              <button
                className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-600"
                onClick={onDeleteAllChats}
              >
                <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1h4a1 1 0 1 1 0 2h-1v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7H4a1 1 0 0 1 0-2h4V4zm2 1h4V4h-4v1zM7 7v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7H7zm3 3a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1zm4 0a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1z" />
                </svg>
                Usuń wszystkie czaty
              </button>
            </div>
          </>
        )}
      </div>

      <div className="rounded-[1.5rem] bg-[#f2f2f2] dark:bg-[#2c2c2e] px-4 py-0 space-y-0">
        <button 
          className="flex items-center justify-between gap-4 py-3 w-full"
          onClick={() => setShowThemeSection(!showThemeSection)}
        >
          <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
            <span className="dark:hidden">
              <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M12 1a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V2a1 1 0 0 1 1-1ZM1 12a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2H2a1 1 0 0 1-1-1Zm19 0a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2h-1a1 1 0 0 1-1-1Zm-8 8a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1Zm0-12a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-6 4a6 6 0 1 1 12 0 6 6 0 0 1-12 0Zm-.364-7.778a1 1 0 1 0-1.414 1.414l.707.707A1 1 0 0 0 6.343 4.93l-.707-.707ZM4.222 18.364a1 1 0 1 0 1.414 1.414l.707-.707a1 1 0 1 0-1.414-1.414l-.707.707ZM17.657 4.929a1 1 0 1 0 1.414 1.414l.707-.707a1 1 0 0 0-1.414-1.414l-.707.707Zm1.414 12.728a1 1 0 1 0-1.414 1.414l.707.707a1 1 0 0 0 1.414-1.414l-.707-.707Z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <span className="hidden dark:inline">
              <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M12.784 2.47a1 1 0 0 1 .047.975A8 8 0 0 0 20 15h.057a1 1 0 0 1 .902 1.445A10 10 0 0 1 12 22C6.477 22 2 17.523 2 12c0-5.499 4.438-9.961 9.928-10a1 1 0 0 1 .856.47ZM10.41 4.158a8 8 0 1 0 7.942 12.707C13.613 16.079 10 11.96 10 7c0-.986.143-1.94.41-2.842Z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            Motyw
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{THEME_OPTIONS.find(t => t.id === theme)?.name || "Systemowy"}</span>
            <ChevronRight className={`h-4 w-4 opacity-50 transition-transform ${showThemeSection ? 'rotate-90' : ''}`} />
          </div>
        </button>
        {showThemeSection && (
          <>
            <Separator />
            <div className="py-3 space-y-1">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  className="flex items-center gap-3 w-full py-2 px-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  onClick={() => setTheme(option.id as "system" | "light" | "dark")}
                  data-testid={`dropdown-theme-${option.id}`}
                >
                  <span className="flex items-center justify-center w-5 h-5">
                    {theme === option.id && (
                      <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor" className="text-primary">
                        <path
                          d="M18.0633 5.67387C18.5196 5.98499 18.6374 6.60712 18.3262 7.06343L10.8262 18.0634C10.6585 18.3095 10.3898 18.4679 10.0934 18.4957C9.79688 18.5235 9.50345 18.4178 9.29289 18.2072L4.79289 13.7072C4.40237 13.3167 4.40237 12.6835 4.79289 12.293C5.18342 11.9025 5.81658 11.9025 6.20711 12.293L9.85368 15.9396L16.6738 5.93676C16.9849 5.48045 17.607 5.36275 18.0633 5.67387Z"
                          fill="currentColor"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="text-sm font-medium">{option.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <Separator />
        <div className="flex items-center justify-between gap-4 py-3">
          <Label className="text-sm font-medium">Wersja</Label>
          <span className="text-sm text-muted-foreground">1.0.0</span>
        </div>
        <Separator />
        <div className="flex items-center justify-between gap-4 py-3">
          <Label className="text-sm font-medium">Informacje</Label>
          <span className="text-sm text-muted-foreground">AI Chat</span>
        </div>
      </div>

      <div className="rounded-[1.5rem] bg-[#f2f2f2] dark:bg-[#2c2c2e] px-4 py-0 space-y-0">
        <button 
          className="flex items-center gap-2 w-full py-3"
          data-testid="button-logout"
          onClick={onLogout}
        >
          <svg width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M8.7587 3L10 3C10.5523 3 11 3.44772 11 4C11 4.55229 10.5523 5 10 5H8.8C7.94342 5 7.36113 5.00078 6.91104 5.03755C6.47262 5.07337 6.24842 5.1383 6.09202 5.21799C5.7157 5.40973 5.40973 5.7157 5.21799 6.09202C5.1383 6.24842 5.07337 6.47262 5.03755 6.91104C5.00078 7.36113 5 7.94342 5 8.8V15.2C5 16.0566 5.00078 16.6389 5.03755 17.089C5.07337 17.5274 5.1383 17.7516 5.21799 17.908C5.40973 18.2843 5.7157 18.5903 6.09202 18.782C6.24842 18.8617 6.47262 18.9266 6.91104 18.9624C7.36113 18.9992 7.94342 19 8.8 19H10C10.5523 19 11 19.4477 11 20C11 20.5523 10.5523 21 10 21H8.75868C7.95372 21 7.28936 21 6.74817 20.9558C6.18608 20.9099 5.66937 20.8113 5.18404 20.564C4.43139 20.1805 3.81947 19.5686 3.43597 18.816C3.18868 18.3306 3.09012 17.8139 3.04419 17.2518C2.99998 16.7106 2.99999 16.0463 3 15.2413V8.7587C2.99999 7.95373 2.99998 7.28937 3.04419 6.74817C3.09012 6.18608 3.18868 5.66937 3.43597 5.18404C3.81947 4.43139 4.43139 3.81947 5.18404 3.43597C5.66937 3.18868 6.18608 3.09012 6.74817 3.04419C7.28937 2.99998 7.95373 2.99999 8.7587 3ZM15.2929 7.29289C15.6834 6.90237 16.3166 6.90237 16.7071 7.29289L20.7071 11.2929C21.0976 11.6834 21.0976 12.3166 20.7071 12.7071L16.7071 16.7071C16.3166 17.0976 15.6834 17.0976 15.2929 16.7071C14.9024 16.3166 14.9024 15.6834 15.2929 15.2929L17.5858 13H11C10.4477 13 10 12.5523 10 12C10 11.4477 10.4477 11 11 11H17.5858L15.2929 8.70711C14.9024 8.31658 14.9024 7.68342 15.2929 7.29289Z"
              fill="currentColor"
            />
          </svg>
          <span className="text-sm font-medium">Wyloguj</span>
        </button>
      </div>
    </div>
  );
}

export function SettingsDrawer({ open, onOpenChange, username, email, onLogout, onDeleteAllChats }: SettingsDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[calc(100vh-2rem)] rounded-t-[2rem] bg-white dark:bg-[#1c1c1e] px-4 pt-4 flex flex-col overflow-y-auto">
        <div className="text-center pb-2">
          <SheetTitle>Ustawienia</SheetTitle>
          <SheetDescription>Zarządzaj ustawieniami aplikacji</SheetDescription>
        </div>
        <UserProfile username={username} email={email} />
        <div className="mt-2 pb-8">
          <SettingsContent email={email} onLogout={onLogout} onDeleteAllChats={onDeleteAllChats} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
