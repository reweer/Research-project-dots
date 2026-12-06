# Reward colour study (wersja 2): kropki → Dobble z nagrodą → kropki → ślepota z nieuwagi

```
colour_set_study/
├── PROTOCOL.md            ← pytanie, hipotezy, schemat, zmienne, liczebność, analiza, słabe punkty
├── experiment/            ← eksperyment w przeglądarce (czysty HTML/JS, bez bibliotek)
│   ├── index.html
│   ├── config.js          ← WSZYSTKIE parametry (kolory, kropki, punkty, liczba prób, czasy)
│   ├── texts.js           ← teksty dla badanych (PL i EN)
│   ├── stimuli.js         ← rysowanie kropek, kart Dobble i zadania z kwadratami
│   ├── experiment.js      ← przebieg badania i zapis danych
│   └── style.css
├── analysis/
│   ├── analysis.py        ← pełna analiza (wykluczenia, kontrola manipulacji, H1, H1b, odporność, ślepota, wykres)
│   ├── simulate.py        ← sztuczne dane w tym samym formacie (do testów)
│   └── power.py           ← liczebność (analitycznie i symulacją)
└── screenshots/           ← jak wyglądają zadania + przykładowy wykres z symulacji
```

> **Teraz ustawiona jest KRÓTKA WERSJA POGLĄDOWA** (5 prób kropek przed, 5 po, 30 rund Dobble, około 5–6 min).
> Do prawdziwego badania w `config.js` ustaw: `TRIALS_PER_PHASE: null`, `N_PRACTICE: 6` (kropki), `N_TRIALS: 80`, `N_PRACTICE: 4`, `BREAK_AFTER: 40` (Dobble).

## Przebieg

1. **Kropki (przed):** czerwone i niebieskie kropki przez 0,5 s, pytanie „których było WIĘCEJ / MNIEJ”, strzałki ← →, bez informacji zwrotnej. Strona koloru jest stała dla danej osoby (np. czerwony zawsze ←), losowana między osobami (`SIDE_MODE` w `config.js`).
2. **Dobble z punktami:** punkty = podstawa × szybkość. W grupie *reward* kolor nagrody daje podstawę 10, inne 2. W grupie *control* 10 pkt pojawia się losowo.
3. **Kropki (po):** to samo co w kroku 1.
4. **Kwadraty:** liczenie odbić, w 3. próbie niespodziewany kształt w kolorze nagrody albo drugim.
5. **Pytania** (m.in. „czy któryś kolor dawał więcej punktów?”).

## 1. Uruchomienie u siebie (test)

```bash
cd experiment
python3 -m http.server 8000
# potem w przeglądarce: http://localhost:8000
```

| Adres | Co robi |
|---|---|
| `?debug=1` | krótka wersja: kilka prób, krótkie animacje |
| `?debug=1&auto=1` | eksperyment sam się „wypełnia”, do sprawdzenia zapisu danych |
| `?show=1` | pełna wersja z żółtą etykietą warunku i podsumowaniem (z punktami) na końcu |
| `?pilot=1` | **pilotaż kolorów:** bez Dobble, tylko kropki i kwadraty |
| `?group=reward&value=red&ib=value` | wymuszenie warunku (`group` = reward/control, `value` = red/blue, `ib` = value/other/absent) |
| `?redside=left` / `right` | wymuszenie strony czerwonego koloru w kropkach |
| `?lang=en` | wersja angielska |

Sesje z `debug=1` albo `auto=1` są automatycznie pomijane w analizie.

## 2. Zapis danych online (DataPipe + OSF, za darmo)

1. Załóż projekt na **osf.io**.
2. Wejdź na **pipe.jspsych.org**, połącz z OSF i utwórz eksperyment powiązany z projektem. Włącz *Enable data collection*.
3. Skopiuj **Experiment ID** do `config.js` → `DATAPIPE_ID`.
4. Bez ID badany dostaje przycisk „pobierz plik z danymi”.

## 3. Publikacja (GitHub Pages)

Wgraj nowe pliki z folderu `experiment` w miejsce starych (te same nazwy plików). Link się nie zmienia.

**Prolific:** link z dopiskiem `?PROLIFIC_PID={{%PROLIFIC_PID%}}&STUDY_ID={{%STUDY_ID%}}&SESSION_ID={{%SESSION_ID%}}`, a w `config.js` wpisz `COMPLETION_URL`.

## 4. Analiza

```bash
pip install pandas numpy scipy matplotlib tabulate
python analysis/analysis.py <folder_z_plikami_csv> --out results
```

Wynik: `results/results.md`, `results/dots_results.png`, `results/participants_indices.csv`.

Test na sztucznych danych:

```bash
python analysis/simulate.py --n 60 --shift 1.0 --out sim_data     # efekt: kolor nagrody „zyskuje” 1 kropkę
python analysis/simulate.py --n 60 --shift 0 --bias 0.15 --out sim_bias   # tylko nawyk klikania
python analysis/analysis.py sim_data --out sim_results
python analysis/power.py
```

## 5. Co sprawdzono

- Eksperyment przechodzi od początku do końca w obu grupach, dla obu kolorów nagrody, z każdym warunkiem kształtu, w pilotażu i po angielsku, bez błędów.
- Pełna wersja: 2 × 70 prób kropek, 80 prób Dobble (32 w kolorze nagrody, 32 w drugim, 16 w innych), 3 próby kwadratów.
- Wszystkie kropki zawsze się mieszczą (liczba narysowanych = zaplanowanych), nie nachodzą na siebie.
- Analiza na symulowanych danych wykrywa przesunięcie o 1 kropkę (H1) i odróżnia je od samego nawyku klikania (H1b).
- Kształty w Dobble są rozróżnialne także po obróceniu („L” zastąpione kroplą).

## 6. Przed startem: do zrobienia

- [ ] Pilotaż P1 (`?pilot=1`): czy kolory są oceniane jednakowo i czy trudność kropek jest dobra
- [ ] Pilotaż P2: czas, czy ludzie odkrywają regułę punktów
- [ ] Kontakt e-mail w debriefingu (`texts.js`)
- [ ] Zgoda komisji etycznej, prerejestracja na OSF
- [ ] `DATAPIPE_ID` w `config.js`
