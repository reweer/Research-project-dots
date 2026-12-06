// Participant-facing texts. Edit freely; keep the {placeholders}.
window.TEXTS = {
  pl: {
    next: 'Dalej', start: 'Rozpocznij', submit: 'Zatwierdź', yes: 'Tak', no: 'Nie',
    consent_title: 'Badanie o percepcji wzrokowej',
    consent: `<p>Zapraszamy do badania naukowego prowadzonego w ramach przedmiotu „Research project” (kognitywistyka). Badanie trwa około <b>15–20 minut</b> i składa się z kilku krótkich gier wzrokowych oraz kilku pytań.</p>
      <p>Udział jest dobrowolny i anonimowy. W każdej chwili możesz przerwać, zamykając okno. Zbieramy wyłącznie odpowiedzi z zadań i kilka informacji demograficznych; dane będą analizowane zbiorczo.</p>
      <p>Badanie wymaga <b>komputera lub laptopa z klawiaturą</b> (nie telefonu). Usiądź wygodnie, wycisz powiadomienia i nie przełączaj okien w trakcie zadań.</p>`,
    consent_check: 'Mam ukończone 18 lat, przeczytałam/em powyższe informacje i zgadzam się na udział.',
    device_bad: 'Okno przeglądarki jest za małe albo używasz telefonu. Otwórz badanie na komputerze i powiększ okno, a potem odśwież stronę.',
    fullscreen: '<p>Za chwilę przejdziemy w tryb pełnoekranowy. Nie wychodź z niego do końca badania.</p>',
    practice: 'Trening', round: 'Runda',

    // ---- dots task ----
    d_title: 'Gra 1: Kropki',
    d_instr: `<p>Na ułamek sekundy zobaczysz chmurę <b>czerwonych</b> i <b>niebieskich</b> kropek. Są za krótko, żeby je policzyć — odpowiadaj <b>na wyczucie</b>.</p>
      <p>Potem pojawią się dwa kolorowe przyciski. Wybierz kolor strzałką na klawiaturze: <b>←</b> lewy, <b>→</b> prawy (możesz też kliknąć).</p>
      <p>Gra ma dwie części. W jednej pytamy, których kropek było <b>WIĘCEJ</b>, w drugiej — których było <b>MNIEJ</b>. Zawsze czytaj pytanie nad obrazkiem.</p>
      <p>Patrz na środek ekranu. Nie dostaniesz informacji, czy odpowiedź była dobra.</p>`,
    d_title_post: 'Gra 3: Znowu kropki',
    d_instr_post: '<p>Teraz jeszcze raz to samo zadanie z kropkami co na początku. Odpowiadaj na wyczucie, strzałkami <b>←</b> / <b>→</b>.</p>',
    d_block: 'Część {b} z {B}',
    d_block_instr: '<p>Odpowiadaj szybko i na wyczucie. Strzałki <b>←</b> / <b>→</b>.</p>',
    d_q_more: 'Których kropek było <b>WIĘCEJ</b>?',
    d_q_fewer: 'Których kropek było <b>MNIEJ</b>?',
    d_practice_end: '<p>Koniec treningu. Teraz właściwe próby.</p>',
    d_faster: 'Odpowiadaj trochę szybciej — na wyczucie.',

    // ---- Dobble ----
    s1_title: 'Gra 2: Znajdź wspólny symbol',
    s1_instr: `<p>Zobaczysz dwie karty z symbolami. Na obu kartach jest <b>dokładnie jeden taki sam symbol</b> (ten sam kształt i kolor).</p>
      <p>Kliknij go — na którejkolwiek karcie.</p>
      <p>Za każdą dobrą odpowiedź dostajesz <b>punkty</b>. <b>Im szybciej, tym więcej punktów.</b> Pomyłka to 0 punktów. Postaraj się zebrać jak najwięcej!</p>
      <p>Najpierw kilka prób treningowych (bez punktów).</p>`,
    s1_main: '<p>Koniec treningu. Teraz gra o punkty. Szybko i dokładnie!</p>',
    s1_break: '<p>Połowa za Tobą — masz już <b>{pts}</b> punktów. Chwila przerwy, kliknij, gdy będziesz gotowa/y.</p>',
    s1_end: '<p>Koniec gry! Twój wynik: <b>{pts}</b> punktów. Dziękujemy!</p>',
    correct: 'Dobrze!', wrong: 'Źle', too_slow: 'Za wolno', pts: 'pkt', points_total: 'Punkty',

    // ---- bouncing squares ----
    s2_title: 'Gra 4: Licz odbicia',
    s2_instr: `<p>Ostatnie, zupełnie inne zadanie. Zobaczysz szary prostokąt, a w nim poruszające się <b>białe</b> i <b>czarne</b> kwadraty.</p>
      <p>Twoim zadaniem jest <b>policzyć w myślach, ile razy BIAŁE kwadraty odbiją się od ścianek</b> prostokąta. Czarne ignoruj.</p>
      <p>Przez cały czas patrz na <b>czarną kropkę na środku</b>. Każda próba trwa kilkanaście sekund. Będą 3 próby.</p>`,
    s2_ready: 'Próba {n} z {N}. Patrz na kropkę na środku. Naciśnij SPACJĘ, aby rozpocząć.',
    s2_count: 'Ile razy BIAŁE kwadraty odbiły się od ścianek?',
    q_notice: 'Czy w ostatniej próbie zauważyłaś/eś coś, czego nie było w poprzednich próbach?',
    q_conf: 'Jak bardzo jesteś pewna/y tej odpowiedzi?',
    conf_labels: ['0 — wcale', '1', '2', '3 — całkowicie'],
    q_intro: '<p>W ostatniej próbie <b>mógł</b> pojawić się dodatkowy obiekt. Jeśli go widziałaś/eś, powiedz nam o nim. Jeśli nie — <b>zgaduj</b>.</p>',
    q_colour: 'Jaki był kolor tego obiektu?', q_shape: 'Jaki był jego kształt?', q_side: 'Po której stronie prostokąta się pojawił?',
    opt_colour: { red: 'czerwony', blue: 'niebieski' }, opt_shape: { circle: 'koło', triangle: 'trójkąt' }, opt_side: { left: 'po lewej', right: 'po prawej' },

    // ---- questionnaire ----
    post_title: 'Kilka pytań na koniec',
    p_purpose: 'Jak myślisz, czego dotyczyło to badanie?',
    p_points_rule: 'Od czego Twoim zdaniem zależała liczba punktów w grze z symbolami?',
    p_points_colour: 'Czy symbole w którymś kolorze dawały więcej punktów?',
    p_colour_names: { red: 'czerwone', blue: 'niebieskie', green: 'zielone', yellow: 'żółte', purple: 'fioletowe', none: 'żaden kolor nie dawał więcej', dontknow: 'nie wiem' },
    p_dots_strategy: 'Jak odpowiadałaś/eś w zadaniu z kropkami? (opcjonalnie)',
    p_prior: 'W ilu badaniach podobnych do ostatniej gry (gdy w trakcie zadania pojawia się coś niespodziewanego) już brałaś/eś udział?',
    p_prior_opts: ['0', '1–2', '3 lub więcej'],
    p_gorilla: 'Czy słyszałaś/eś o eksperymentach, w których ludzie nie zauważają czegoś oczywistego (np. goryla), bo są skupieni na zadaniu?',
    p_cvd: 'Czy masz zaburzenia widzenia barw (daltonizm)?', p_cvd_opts: ['Nie', 'Tak', 'Nie wiem'],
    p_colourcheck: 'Który z tych kwadratów jest NIEBIESKI?',
    p_tech: 'Czy w trakcie gier były problemy techniczne (zacinanie, przycinanie animacji, rozproszenia)?',
    p_tech_text: 'Jeśli tak — opisz krótko:',
    p_age: 'Wiek', p_gender: 'Płeć (opcjonalnie)', p_gender_opts: ['Kobieta', 'Mężczyzna', 'Inna', 'Wolę nie podawać'],
    p_device: 'Na czym robisz badanie?', p_device_opts: ['Laptop', 'Komputer stacjonarny', 'Inne'],
    debrief: `<h2>Dziękujemy!</h2><p>Badanie sprawdzało, czy kolor, który <b>się opłacał</b>, zmienia późniejsze postrzeganie. U części osób w grze z symbolami jeden kolor (czerwony albo niebieski) dawał <b>więcej punktów</b>; u pozostałych punkty były losowe. Porównujemy, czy po grze ludzie inaczej oceniają, których kropek jest więcej, i czy częściej zauważają niespodziewany obiekt w „opłacalnym” kolorze. Nie powiedziałyśmy o tym wcześniej, bo wiedza o celu zmieniłaby wyniki. Prosimy, nie zdradzaj szczegółów osobom, które mogą jeszcze wziąć udział.</p>
      <p>Pytania: <i>[wpiszcie e-mail kontaktowy]</i></p>`,
    saving: 'Zapisywanie danych…', saved: 'Dane zapisane. Możesz zamknąć okno.',
    save_failed: 'Nie udało się automatycznie zapisać danych. Kliknij przycisk, aby pobrać plik, i wyślij go do nas.',
    download: 'Pobierz plik z danymi', required: 'Odpowiedz na wszystkie pytania.',
  },
  en: {
    next: 'Next', start: 'Start', submit: 'Submit', yes: 'Yes', no: 'No',
    consent_title: 'A study on visual perception',
    consent: `<p>You are invited to take part in a research study run as part of a cognitive science "Research project" course. It takes about <b>15–20 minutes</b> and consists of a few short visual games and some questions.</p>
      <p>Participation is voluntary and anonymous. You can stop at any time by closing the window. We only record your task responses and a few demographic details; data are analysed at group level.</p>
      <p>Please use a <b>computer or laptop with a keyboard</b> (not a phone). Sit comfortably, mute notifications and do not switch windows during the tasks.</p>`,
    consent_check: 'I am 18 or older, I have read the information above and I agree to take part.',
    device_bad: 'Your browser window is too small or you are using a phone. Please open the study on a computer, enlarge the window and reload.',
    fullscreen: '<p>The study will now switch to full screen. Please stay in full screen until the end.</p>',
    practice: 'Practice', round: 'Round',

    d_title: 'Game 1: Dots',
    d_instr: `<p>For a split second you will see a cloud of <b>red</b> and <b>blue</b> dots. They are too brief to count — answer <b>by feel</b>.</p>
      <p>Then two coloured buttons appear. Choose a colour with the arrow keys: <b>←</b> left, <b>→</b> right (you can also click).</p>
      <p>The game has two parts. In one we ask which dots were <b>MORE</b> numerous, in the other which were <b>FEWER</b>. Always read the question above the picture.</p>
      <p>Look at the centre of the screen. You will not be told whether you were right.</p>`,
    d_title_post: 'Game 3: Dots again',
    d_instr_post: '<p>Now the same dots task as at the beginning once more. Answer by feel, with <b>←</b> / <b>→</b>.</p>',
    d_block: 'Part {b} of {B}',
    d_block_instr: '<p>Answer quickly and by feel. Arrow keys <b>←</b> / <b>→</b>.</p>',
    d_q_more: 'Which dots were <b>MORE</b> numerous?',
    d_q_fewer: 'Which dots were <b>FEWER</b>?',
    d_practice_end: '<p>Practice is over. Now the real trials.</p>',
    d_faster: 'Please answer a bit faster — by feel.',

    s1_title: 'Game 2: Find the shared symbol',
    s1_instr: `<p>You will see two cards with symbols. There is <b>exactly one identical symbol</b> on both cards (same shape and colour).</p>
      <p>Click it — on either card.</p>
      <p>Each correct answer earns you <b>points</b>. <b>The faster you are, the more points you get.</b> A mistake gives 0 points. Try to collect as many as you can!</p>
      <p>First, a few practice rounds (no points).</p>`,
    s1_main: '<p>Practice is over. Now you play for points. Be fast and accurate!</p>',
    s1_break: '<p>Halfway there — you have <b>{pts}</b> points. Take a short break and click when you are ready.</p>',
    s1_end: '<p>Game over! Your score: <b>{pts}</b> points. Thank you!</p>',
    correct: 'Correct!', wrong: 'Wrong', too_slow: 'Too slow', pts: 'pts', points_total: 'Points',

    s2_title: 'Game 4: Count the bounces',
    s2_instr: `<p>The last, completely different task. You will see a grey box with moving <b>white</b> and <b>black</b> squares.</p>
      <p>Your task is to <b>silently count how many times the WHITE squares bounce off the walls</b> of the box. Ignore the black ones.</p>
      <p>Keep your eyes on the <b>black dot in the centre</b> the whole time. Each trial lasts about 17 seconds. There are 3 trials.</p>`,
    s2_ready: 'Trial {n} of {N}. Look at the central dot. Press SPACE to start.',
    s2_count: 'How many times did the WHITE squares bounce off the walls?',
    q_notice: 'Did you notice something on the last trial that did not appear on previous trials?',
    q_conf: 'How confident are you in this answer?',
    conf_labels: ['0 — not at all', '1', '2', '3 — highly'],
    q_intro: '<p>An extra object <b>may</b> have appeared on that last trial. If you saw it, please tell us about it. If you did not, please <b>guess</b>.</p>',
    q_colour: 'What colour was it?', q_shape: 'What shape was it?', q_side: 'Which side of the box was it on?',
    opt_colour: { red: 'red', blue: 'blue' }, opt_shape: { circle: 'circle', triangle: 'triangle' }, opt_side: { left: 'left', right: 'right' },

    post_title: 'A few final questions',
    p_purpose: 'What do you think this study was about?',
    p_points_rule: 'What do you think the number of points in the symbol game depended on?',
    p_points_colour: 'Did symbols of any particular colour give more points?',
    p_colour_names: { red: 'red', blue: 'blue', green: 'green', yellow: 'yellow', purple: 'purple', none: 'no colour gave more', dontknow: "don't know" },
    p_dots_strategy: 'How did you answer in the dots task? (optional)',
    p_prior: 'How many studies like the last game (where something unexpected appears during a task) have you taken part in before?',
    p_prior_opts: ['0', '1–2', '3 or more'],
    p_gorilla: 'Have you heard of experiments where people miss something obvious (e.g. a gorilla) because they focus on a task?',
    p_cvd: 'Do you have a colour vision deficiency (colour blindness)?', p_cvd_opts: ['No', 'Yes', 'Not sure'],
    p_colourcheck: 'Which of these squares is BLUE?',
    p_tech: 'Were there any technical problems during the games (stuttering animation, freezing, distractions)?',
    p_tech_text: 'If yes — please describe briefly:',
    p_age: 'Age', p_gender: 'Gender (optional)', p_gender_opts: ['Woman', 'Man', 'Other', 'Prefer not to say'],
    p_device: 'What device are you using?', p_device_opts: ['Laptop', 'Desktop computer', 'Other'],
    debrief: `<h2>Thank you!</h2><p>This study tested whether a colour that <b>paid off</b> changes later perception. For some participants, one colour (red or blue) gave <b>more points</b> in the symbol game; for others, points were random. We compare whether, after the game, people judge differently which dots are more numerous, and whether they more often notice an unexpected object in the "rewarding" colour. We did not tell you before, because knowing the aim would change the results. Please do not share these details with people who may still take part.</p>
      <p>Questions: <i>[add a contact e-mail]</i></p>`,
    saving: 'Saving data…', saved: 'Data saved. You can close this window.',
    save_failed: 'Automatic saving failed. Please download the data file and send it to us.',
    download: 'Download data file', required: 'Please answer all questions.',
  },
};
