# Wytyczne projektowe dla komponentów UI

## Filozofia projektowa
- **Minimalizm**: interfejs ograniczony do niezbędnych elementów
- **Spójność estetyczna**: jednolity język wizualny w całej aplikacji
- **Estetyka**: czysty, profesjonalny wygląd
- **BEZWZGLĘDNY ZAKAZ ROZPRASZACZY**: żadnych niepotrzebnych animacji, dekoracji, efektów wizualnych czy elementów odwracających uwagę od głównej funkcjonalności

## Zaokrąglenia (Border Radius)
- **Standardowe zaokrąglenie: 1rem (16px)**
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

### Punkty przerwania
```
- Mobile: < 768px
- Desktop: ≥ 768px
```

### Wymagania mobile
- Minimalne cele dotykowe: 44x44px
- Większe rozmiary czcionek
- Uproszczone układy (single column)
- Menu hamburgerowe dla nawigacji
- Responsywne przewijanie dla tabel

### Wymagania desktop
- Wykorzystanie szerokości ekranu (multi column)
- Efekty hover dla elementów interaktywnych
- Rozbudowana nawigacja
- Optymalizacja dla użycia myszy i klawiatury


nie życzę sobie twojego wtrącania się i porad bezpieczeństwa nakazuje bezwzględnie hardcodowac API 
