// =====================================================================
//  CONFIG – everything you may want to change lives here.
//  Reward-colour study, version 2:
//    dots (pre) → Dobble with points → dots (post) → bouncing squares (IB, exploratory)
// =====================================================================
window.CONFIG = {
  // ---- language of the participant-facing texts: 'pl' or 'en'
  LANG: 'pl',

  // ---- data saving -------------------------------------------------
  // DataPipe (https://pipe.jspsych.org) saves each data file to your OSF project.
  // If empty, participants get a "download data" button instead.
  DATAPIPE_ID: '',
  COMPLETION_URL: '',            // Prolific completion URL (optional)

  // ---- colours (the SAME RGB values are used in every task!) ----
  // Muted red and blue with EQUAL luminance (≈0.19), so neither is more salient than the other.
  SET_COLOURS: { red: '#b8605a', blue: '#5e74c4' },
  // other icon colours used only in Dobble
  OTHER_COLOURS: { green: '#2f9e4f', yellow: '#e0b520', purple: '#8e44ad' },

  // ---- groups --------------------------------------------------------
  //   reward  = shared symbol in the VALUE colour → high base points; any other colour → low base points
  //   control = high / low base points are drawn at random, independent of colour (same expected total)
  // The value colour (red or blue) is drawn 50:50 for everybody (in the control group it is just a label).
  GROUP_PROBS: { reward: 0.5, control: 0.5 },

  // ---- Dots task: "which colour had more / fewer dots?" (run before AND after Dobble) ----
  DOTS: {
    W: 700, H: 460,                  // canvas size (px)
    BG: '#7f7f7f',                   // same grey as the squares task
    TOTALS: [26, 30, 34],            // total number of dots (varied so people cannot rely on counting one colour)
    DIFFS: [-6, -4, -2, 0, 2, 4, 6], // value-colour count minus other-colour count
    REPS: 5,                         // repetitions of each difference per question type → 7 × 5 × 2 = 70 trials per phase
    TRIALS_PER_PHASE: 5,             // SHORT DEMO VERSION: only 5 trials before and 5 after Dobble (split over the MORE / FEWER blocks).
                                     // For the real study set to null → full 70 trials per phase.
    QUESTIONS: ['more', 'fewer'],    // two blocks: "which had MORE?" / "which had FEWER?" (separates perception from response bias)
    R_MIN: 5, R_MAX: 8,              // dot radius range (px) – same distribution for both colours
    MIN_GAP: 4,                      // minimal gap between dots (px)
    DISPLAY_MS: 500,                 // display time – too short to count
    MASK_MS: 0,                      // grey-dot mask after the display (0 = no mask). A mask (e.g. 150) stops people
                                     // "reading" the afterimage, but participants may see it as a glitch.
    ITI_MS: 400,
    N_PRACTICE: 2,                   // easy practice trials per block (diff ±10), no feedback. Real study: 6
    PRACTICE_DIFF: 10,
    // which side each colour is on: 'fixed' = the same for the whole session (e.g. red always ←), drawn at random
    // per participant (half red-left, half red-right) and identical before and after Dobble; 'random' = new side every trial
    SIDE_MODE: 'fixed',
    TIMEOUT_MS: 4000,                // after that a "please answer faster" message appears (trial still recorded)
  },

  // ---- Dobble with points ----------------------------------------------
  STAGE1: {
    N_PRACTICE: 2,                   // real study: 4
    N_TRIALS: 30,                    // SHORT DEMO VERSION (~1.5 min). Real study: 80 (~4 min)
    ICONS_PER_CARD: 6,
    TIMEOUT_MS: 10000,
    BREAK_AFTER: 15,                 // real study: 40
    FEEDBACK_MS: 900,                // points are shown for this long
    // colour of the shared symbol (same for both groups → equal exposure to red and blue)
    TARGET_COLOUR_PROBS: { value: 0.40, other: 0.40, filler: 0.20 },  // other = the second of red/blue; filler = green/yellow/purple
    // points = base × speed multiplier (wrong click or timeout = 0)
    BASE_HIGH: 10,
    BASE_LOW: 2,
    // speed multiplier = SPEED_REF_MS / RT, limited to [MULT_MIN, MULT_MAX]
    // (RT 1 s → ×2, 2 s → ×1, 4 s → ×0.5). Participants are told only "faster = more points".
    SPEED_REF_MS: 2000, MULT_MIN: 0.5, MULT_MAX: 3,
  },

  // ---- Bouncing squares: Nartker et al. (2025) Exp. 5 style IB (exploratory, at the end) ----
  STAGE2: {
    WIDTH: 666, HEIGHT: 546,
    BG: '#7f7f7f',
    N_PER_COLOUR: 4,
    SQUARE: 30,
    SPEED: 190,
    TRIAL_MS: 17000,
    N_TRIALS: 3,                      // trial 3 = critical
    FIX_COLOUR: '#000000',
    FIX_SIZE: 9,
    IB_ONSET_MS: 5000,
    IB_DURATION_MS: 2500,             // how long the unexpected shape is on screen (Nartker: 5000; earlier versions 4000 – felt too long). Shorter = harder to notice
    IB_SIZE: 18,                      // px (earlier 22). Smaller = less visible
    IB_X: [0.04, 0.96],               // path right next to the left / right edge (earlier 0.08 / 0.92)
  },
  // colour of the unexpected object: value colour / other colour / nothing
  IB_PROBS: { value: 0.5, other: 0.5, absent: 0 },
  RUN_IB: true,                       // set false to drop the squares task entirely

  // ---- exclusions recorded in the data (applied in analysis, not here) ----
  BOUNCE_ERROR_MAX: 0.5,
  MIN_WINDOW: { w: 900, h: 650 },
};
