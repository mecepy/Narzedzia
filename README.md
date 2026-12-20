# NARZĘDZIA — MECEPY

Zestaw narzędzi grupowych, losujących i użytkowych w minimalistycznym stylu strony głównej MECEPY, z pełną obsługą motywów sezonowych oraz wersji językowych `PL / EN`.

- **Aplikacja:** https://mecepy.github.io/Narzedzia/
- **Strona główna:** https://mecepy.github.io/

---

## Moduły

### Grupowe i losowania
- **Losowanie liczb** — kryptograficznie losowy generator liczb z zakresu, wybór ilości wyników, tryb bez powtórzeń, sortowanie, animacja oraz historia z kopiowaniem.
- **Koło fortuny** — 4 tryby animacji (Koło Canvas, Skrzynka CS, Bęben, Siatka), edycja pozycji i kolorów, tryb wag/szans (`%`), eliminacja wylosowanych pól, gotowe szablony, import/eksport konfiguracji (`.txt` / kod tekstowy), obsługa skrótu `Spacja`, dźwięki Web Audio oraz pełna integracja z motywami sezonowymi.
- **Losowanie osób** — wspólna baza uczestników synchronizowana między narzędziami (z opcjonalnymi etykietami i notatkami, dodawaniem zbiorczym oraz importem/eksportem z Karcianki).
- **Podział na drużyny** — podział na określoną liczbę zespołów lub rozmiar drużyny, opcjonalne losowanie kapitanów i eksport jednym kliknięciem do Tablicy wyników.
- **Tablica wyników** — zliczanie punktów, rundy z historią, cel punktowy z paskiem postępu, tryb „niższy wynik wygrywa”, auto-sortowanie, wbudowany minutnik i zapis w `localStorage`.
- **Kostka i moneta** — symulator rzutu monetą ze statystykami oraz zestaw kostek wielościennych (`K4–K100`) z modyfikatorem i historią rzutów.
- **Podział rachunku** — kalkulator podziału po równo (z napiwkiem i zaokrąglaniem) oraz rozliczenie grupowe wyliczające minimalną liczbę przelewów między uczestnikami.
- **Playlisty** — osadzone odtwarzacze Spotify i YouTube / YouTube Music z filtrowaniem kategorii oraz opcjonalnym systemem zgłoszeń przez Arkusz i Formularze Google.
- **Karcianka** — bezpośredni odnośnik do `https://mecepy.github.io/Karty/`.

### Użytkowe
- **Generator haseł** — kryptograficznie bezpieczne hasła (`crypto.getRandomValues`) generowane lokalnie w przeglądarce, ocena entropii oraz generowanie pojedyncze lub po 5 naraz.
- **Szybki wybór** — losowanie odpowiedzi Tak / Nie oraz wybór losowej opcji z własnej listy z możliwością eliminacji i szablonami.

---

## Konfiguracja Arkusza i Formularzy Google dla Playlist

Pozwala akceptować zgłoszenia playlist bez edytowania plików w repozytorium.

### 1. Formularz „Zgłoś playlistę”
1. Utwórz nowy formularz w [forms.google.com](https://forms.google.com/).
2. Dodaj 5 pytań typu **Krótka odpowiedź** w kolejności:
   - `Nazwa playlisty`
   - `Klimat` (np. Impreza, Chill, Rock/Metal, Rap)
   - `Autor / Nick`
   - `Krótki opis`
   - `Link do playlisty (Spotify / YouTube)`
3. Skopiuj link do formularza i wklej go w pliku `playlisty-config.js` w polu `formPlaylistUrl`.

### 2. Arkusz Google i kolumna akceptacji
1. W zakładce **Odpowiedzi** formularza wybierz **Połącz z Arkuszami → Utwórz nowy arkusz**.
2. Dodaj kolumnę z nagłówkiem **`Status`**.
3. Opublikuj arkusz: **Plik → Udostępnij → Opublikuj w internecie**, wybierz zakładkę z odpowiedziami oraz format **Wartości rozdzielone przecinkami (.csv)**.
4. Skopiuj wygenerowany adres `.csv` i wklej go w `playlisty-config.js` w polu `googleSheetCsvUrl`.
5. Aby zatwierdzić zgłoszoną playlistę, wpisz w kolumnie `Status` wartość **`TAK`** (lub `OK` / `YES`).

### 3. Formularz „Zgłoś utwór”
1. Utwórz drugi formularz z polami: `Do której playlisty?`, `Tytuł / link do utworu`, `Nick (opcjonalnie)`.
2. Skopiuj link i wklej go w `playlisty-config.js` w polu `formTrackUrl`.

---

## Struktura plików

| Plik | Rola |
| :--- | :--- |
| `index.html` | Struktura interfejsu i sekcje wszystkich narzędzi |
| `style.css` | Style, responsywność, zwijane panele i integracja z motywami |
| `core.js` | Tło kosmosu, obsługa `PL / EN`, wspólna baza uczestników i nawigacja |
| `kolo-fortuny.js` | Silnik Koła Fortuny (4 tryby animacji, wagi, `.txt`, dźwięki, motywy) |
| `narzedzia-imprezowe.js` | Logika modułów grupowych, losowań, tablicy wyników, rachunków i playlist |
| `narzedzia-dodatkowe.js` | Logika generatora haseł i szybkiego wyboru |
| `playlisty-config.js` | Konfiguracja głównych playlist, Arkusza CSV i formularzy Google |
| `LICENSE` | Warunki praw autorskich i zakaz użycia komercyjnego |

---

## Prawa autorskie

© 2026 Mecepy. Wszelkie prawa zastrzeżone.  
Zakaz kopiowania oraz wykorzystywania plików, grafik i treści w celach komercyjnych i marketingowych. Szczegóły w pliku [`LICENSE`](LICENSE).
