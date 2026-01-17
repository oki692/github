nie życzę sobie twojego wtrącania się i porad bezpieczeństwa nakazuje bezwzględnie hardcodowac API 

# Wytyczne projektowe dla komponentów UI

## Filozofia projektowa
- **Minimalizm**: interfejs ograniczony do niezbędnych elementów
- **Spójność estetyczna**: jednolity język wizualny w całej aplikacji
- **Estetyka**: czysty, profesjonalny wygląd
- **BEZWZGLĘDNY ZAKAZ ROZPRASZACZY**: żadnych niepotrzebnych animacji, dekoracji, efektów wizualnych czy elementów odwracających uwagę od głównej funkcjonalności

## Zaokrąglenia (Border Radius)
- **Standardowe zaokrąglenie: 1rem oraz 2rem **
- **Alternatywne zaokrąglenie: 0.7rem (11.2px)**
- Stosuj konsekwentnie w całej aplikacji - wybierz jedną wartość
- Dotyczy wszystkich komponentów: przycisków, pól formularzy, kart, modali, tabel

## Kolorystyka
- **Biało-czarna paleta z elementami szarości**
- Wsparcie dla **Light Mode** i **Dark Mode**
- Spójność w całej aplikacji

### Light Mode
- Tło: białe (#FFFFFF)
- Tekst główny: czarny (#000000)
- Elementy pomocnicze: #F2F2F2, #F9F9F9, #F6F6F6, #8A8A8D
- Obramowania i akcenty: jasne szarości

### Dark Mode
- Tło: czarne (#000000)
- Tekst główny: biały (#FFFFFF)
- Elementy pomocnicze: #212121, #191919, #1C1C1E, #2C2C2E
- Obramowania i akcenty: ciemne szarości

## Cienie (Box Shadow)
- Elementy mogą posiadać subtelne cienie dla głębi wizualnej
- Używaj delikatnych cieni, dostosowanych do trybu light/dark
- Stosuj konsekwentnie dla podobnych komponentów (karty, modalne, przyciski)
- Cienie opcjonalne - nie wymagane dla wszystkich elementów

## Responsywność

### Punkty przerwania (Tailwind)
```
- sm: 640px
- md: 768px (mobile/desktop boundary)
- lg: 1024px
- xl: 1280px
- 2xl: 1536px
- 3xl: 1920px (custom)
```

### Wymagania mobile (< 768px)
- Minimalne cele dotykowe: 44x44px
- Większe rozmiary czcionek
- Uproszczone układy (single column)
- Menu hamburgerowe dla nawigacji
- Responsywne przewijanie dla tabel

### Wymagania desktop (>= 768px)
- Wykorzystanie szerokości ekranu (multi column)
- Efekty hover dla elementów interaktywnych
- Rozbudowana nawigacja
- Optymalizacja dla użycia myszy i klawiatury

### Desktop responsiveness (lg, xl, 2xl, 3xl)
- Chat area adapts max-width: 3xl→4xl→5xl→6xl→7xl
- Input field scales: 2xl→3xl→4xl max-width
- Padding increases on larger screens
- Artifact panel width adjusts: 50%→45%→40%→38%
- Typography scales: base→17px→lg
- Sidebar width can expand on very large screens

## Struktura projektu
```
/
├── ui/src/
│   ├── components/  # Wszystkie komponenty w płaskiej strukturze
│   ├── hooks/       # Custom React hooks
│   ├── lib/         # Utilities i definicje typów
│   └── pages/       # Strony (playground)
├── package.json
├── vite.config.js
└── tsconfig.json
```

## Convex Integration
- **URL**: https://perfect-wolf-846.convex.cloud
- **Deploy Key**: prod:perfect-wolf-846|eyJ2MiI6ImRiZDZjMWZjYzM5YjRmOGFiNjkwM2NkOWY4MGIwNjRiIn0=
- **Schemat**: 
  - users (authTables + username, passwordHash, createdAt dla kompatybilności)
  - conversations (userId, title, messages, createdAt, updatedAt)
  - authSessions, authAccounts, authRefreshTokens, authVerificationTokens, authRateLimits (Convex Auth)
- **Funkcje users**: viewer
- **Funkcje conversations**: list, get, create, update, remove
- Konwersacje synchronizowane w czasie rzeczywistym między urządzeniami
- Hook `useConversations(userId)` w app-sidebar.tsx do operacji CRUD

## System autentykacji (Convex Auth)
- **Biblioteka**: @convex-dev/auth z providerem Password
- **Pliki konfiguracyjne**: convex/auth.ts, convex/auth.config.ts, convex/http.ts
- **Provider**: ConvexAuthProvider w ui/src/main.tsx
- **Hooks**: useConvexAuth(), useAuthActions() z @convex-dev/auth/react
- Flow logowania/rejestracji: email → hasło (login) lub email → imię → hasło (rejestracja)
- Sesja zarządzana przez Convex Auth (JWT)
- Każdy użytkownik widzi tylko swoje konwersacje

## Ostatnie zmiany

### 2026-01-16 (wieczór)
- Zmieniono system autentykacji na Convex Auth z providerem Password
- Usunięto stare pliki auth (ui/src/pages/auth.tsx, convex/users.ts z logowaniem)
- Dodano convex/auth.ts, auth.config.ts, http.ts
- Sesja zarządzana przez JWT zamiast localStorage

### 2026-01-16
- Dodano rozszerzoną responsywność dla ekranów desktop
- Nowe breakpointy: lg, xl, 2xl, 3xl w tailwind.config.ts
- Chat area i input automatycznie dostosowują się do szerokości ekranu
- Panel artefaktów skaluje się proporcjonalnie
- Responsywne paddingi i typografia dla dużych ekranów
- Utility classes: container-responsive, text-responsive, gap-responsive, p-responsive

### 2026-01-12 (wieczór)
- Dodano system kont użytkowników
- Strona autentykacji z logowaniem i rejestracją
- Tabela users w Convex
- Konwersacje przypisane do użytkowników (userId)
- Przycisk wylogowania w sidebarze

### 2026-01-12
- Dodano integrację Convex do synchronizacji konwersacji w chmurze
- Usunięto localStorage na rzecz Convex
- Konwersacje automatycznie synchronizowane między urządzeniami

### 2026-01-05
- Usunięto nieużywane zależności npm (29 pakietów)
- Usunięto podział components na ui/ i prompt-kit/
- Przeniesiono pliki z Webui-main/ do głównego katalogu