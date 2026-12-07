# NARZĘDZIA — MECEPY

Zestaw narzędzi imprezowych, grupowych i codziennych utrzymany w spójnym, minimalistycznym stylu strony głównej MECEPY.

👉 **Strona na żywo:** https://mecepy.github.io/Narzedzia/  
👉 **Strona główna:** https://mecepy.github.io/

---

## Zawarte narzędzia

### Imprezowe i grupowe
- **Losowanie liczb** — własny zakres, ilość losowań, brak powtórzeń, sortowanie, suwak animacji (z animacją / bez animacji) oraz kopiowanie czystego tekstu.
- **Losowanie osób i nicków** — wspólna baza osób z opcjonalnymi rolami/notatkami, masowym dodawaniem oraz importem/eksportem z Karcianki (`localStorage`).
- **Podział na drużyny** — podział na liczbę drużyn lub maksymalny rozmiar zespołu, losowanie kapitanów, eksport jednym kliknięciem do Tablicy wyników.
- **Tablica wyników** — rundy z historią, cel punktowy z paskiem postępu, tryb „mniej = lepiej”, auto-sortowanie, wbudowany stoper rundy i zapis w przeglądarce.
- **Rzut kostką i monetą** — moneta ze statystyką serii oraz kostki `K4–K100` z modyfikatorem.
- **Podział rachunku** — szybki podział po równo (z napiwkiem i zaokrąglaniem) oraz tryb szczegółowy wyliczający minimalną liczbę przelewów „kto komu ile oddaje”.
- **Playlisty imprezowe** — ciemne, osadzone odtwarzacze Spotify i YouTube / YouTube Music z akceptacją nowych zgłoszeń przez Arkusz Google.
- **Karcianka** — bezpośredni skrót do `https://mecepy.github.io/Karty/`.

### Dodatkowe
- **Generator haseł** — kryptograficznie losowe hasła (`crypto.getRandomValues`), ocena entropii, generowanie 1 lub 5 naraz.
- **Szybki decydent** — szybkie „Tak / Nie” oraz losowanie z własnej listy z gotowymi presetami.

---

## Jak podpiąć Arkusz Google i Formularze dla Playlist (Opcja B)

Dzięki temu akceptujesz playlisty znajomych nawet z telefonu, bez ruszania kodu na GitHubie.

### Krok 1: Stwórz Formularz Google „Zaproponuj playlistę”
1. Wejdź na [forms.google.com](https://forms.google.com/) i utwórz nowy formularz.
2. Dodaj 5 prostych pytań typu **Krótka odpowiedź** w tej kolejności:
   - `Nazwa playlisty`
   - `Klimat` (np. Impreza, Chill, Rock/Metal, Rap)
   - `Autor / Nick`
   - `Krótki opis`
   - `Link do playlisty (Spotify / YouTube)`
3. Kliknij **Wyślij → ikona spinacza (Link)**, skopiuj link i wklej go w pliku `playlisty-config.js` w polu `formPlaylistUrl`.

### Krok 2: Podłącz Arkusz Google i dodaj kolumnę akceptacji
1. W tym formularzu przejdź do zakładki **Odpowiedzi** i kliknij **Połącz z Arkuszami → Utwórz nowy arkusz**.
2. W otwartym Arkuszu Google w **kolumnie A** (lub nowej kolumnie obok, np. **G**) wpisz nagłówek **`Status`**.
3. Aby strona mogła czytać arkusz: kliknij **Plik → Udostępnij → Opublikuj w internecie**.
4. Wybierz zakładkę z odpowiedziami, a w drugim polu zmień format na **Wartości rozdzielone przecinkami (.csv)** i kliknij **Opublikuj**.
5. Skopiuj wygenerowany link `.csv` i wklej go w pliku `playlisty-config.js` w polu `googleSheetCsvUrl`.

### Jak zatwierdzasz nowe playlisty
Gdy ktoś wyśle formularz, w Twoim Arkuszu pojawi się nowy wiersz. Dopóki w kolumnie **`Status`** nic nie wpiszesz, playlista jest ukryta. Gdy sprawdzisz link i wpiszesz w kolumnie `Status` słowo **`TAK`**, odtwarzacz pojawi się automatycznie na stronie.

### Krok 3: Drugi formularz „Zaproponuj utwór do playlisty”
1. Stwórz drugi prosty Formularz Google z polami:
   - `Do której playlisty?` (lista wyboru z nazwami Twoich głównych playlist)
   - `Tytuł / link do utworu`
   - `Twój nick (opcjonalnie)`
2. Skopiuj link formularza i wklej go w `playlisty-config.js` w polu `formTrackUrl`.

---

## Struktura plików

| Plik | Rola |
| :--- | :--- |
| `index.html` | Interfejs aplikacji i struktura wszystkich narzędzi |
| `style.css` | Wspólne style, responsywność i animacje |
| `playlisty-config.js` | Konfiguracja Arkusza Google, formularzy i głównych playlist |
| `core.js` | Tło kosmosu, tłumaczenia `PL / EN`, baza osób i nawigacja |
| `narzedzia-imprezowe.js` | Logika narzędzi imprezowych i grupowych |
| `narzedzia-dodatkowe.js` | Logika generatora haseł i szybkiego decydenta |
| `LICENSE` | Warunki praw autorskich i zakaz użycia komercyjnego |

---

## Prawa autorskie

© 2026 Mecepy. Wszelkie prawa zastrzeżone.  
Zakaz kopiowania oraz wykorzystywania plików, grafik i treści w celach komercyjnych i marketingowych. Szczegóły w pliku [`LICENSE`](LICENSE).
