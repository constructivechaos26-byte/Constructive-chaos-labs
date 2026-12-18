window.CCL = window.CCL || {};

window.CCL.CONFIG = {
  vendorName: 'CONSTRUCTIVE CHAOS LABS LLC',
  vendorAddress: 'INSERT ARKANSAS REGISTERED AGENT ADDRESS',
  vendorEin: 'INSERT EIN',
  vendorEmail: 'billing@constructivechaoslabs.com',
  verifyWorkerUrl: '',
  stripeSingleUrl: '',
  stripeAllUrl: '',
  stripeCoopUrl: '',
};

window.CCL.WINGS = {
  science: {
    id: 'science', label: 'Science', icon: '🧪', color: '#FF6B00',
    ring: 'border-[#FF6B00] shadow-[0_0_24px_rgba(255,107,0,0.35)]',
    text: 'text-chaos-orange', bg: 'bg-orange-950/25',
    game: 'Element Drop: Chaos Merge!', tag: 'Physics Drop & Merge',
  },
  tech: {
    id: 'tech', label: 'Technology', icon: '⚡', color: '#A855F7',
    ring: 'border-purple-400 shadow-[0_0_24px_rgba(168,85,247,0.35)]',
    text: 'text-purple-300', bg: 'bg-purple-950/25',
    game: 'Wire & Logic: Path Draw!', tag: 'Touch-Draw Circuit Arcade',
  },
  eng: {
    id: 'eng', label: 'Engineering', icon: '⚙️', color: '#00E5FF',
    ring: 'border-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.35)]',
    text: 'text-chaos-cyan', bg: 'bg-cyan-950/25',
    game: 'Crash Bridge: Test Drive!', tag: 'Truss Load & Stress Lab',
  },
  math: {
    id: 'math', label: 'Mathematics', icon: '📐', color: '#10B981',
    ring: 'border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.35)]',
    text: 'text-emerald-300', bg: 'bg-emerald-950/25',
    game: 'Chaos Slingshot!', tag: 'Angle & Momentum Physics',
  },
};

window.CCL.PROJECTS = {
  science: {
    id: 'p_sci', free: true, title: 'Baking-Soda & Citric Foam Volcano',
    zone: '💧 Sink / Deep Baking Pan', time: '20 mins', tier: 'All Ages',
    sup: 'Empty plastic water bottle, deep baking pan, 2 tbsp baking soda, 1 tbsp dish soap, 1/2 cup vinegar (or 1 tbsp citric acid in 1/2 cup warm water), food dye',
    saf: 'No 3% peroxide needed; wear safety glasses; if using citric acid powder, keep away from eyes and rinse immediately with water if splashed.',
    pre: 'Does a narrow bottle neck shoot foam higher than a wide open jar?',
    steps: [
      'Stand the empty plastic bottle upright inside a deep baking pan or sink.',
      'Add 2 tbsp baking soda, 1 good squirt of dish soap, and 5 drops food dye into the bottle and swirl.',
      'Pour 1/2 cup vinegar (or dissolved citric acid) quickly into the bottle and step back!',
      'Rinse and repeat the 3 Challenges below to compare bottle shapes & temperatures.',
    ],
    trials: ['Run baseline dish-soap eruption & measure height', 'Compare narrow bottle neck vs. wide jar opening', 'Test cold vs. warm vinegar reaction speed'],
    sci: 'Acid and base react to release CO2 gas; dish soap traps the escaping gas into dense rising foam.',
  },
  tech: {
    id: 'p_tech', free: false, title: 'Plastic-Comb Static Electroscope',
    zone: '🪵 Kitchen Table', time: '20 mins', tier: 'All Ages',
    sup: 'Clear plastic cup, foil strip (1/2"×3") folded over a bent paperclip hook poked through a cardboard lid, plastic comb or PVC ruler, wool sock/towel',
    saf: '100% fire-free static charge (zero balloons, zero batteries or bare foil terminals).',
    pre: 'Why do the two foil leaves fly apart without the comb ever touching them?',
    steps: [
      'Poke a bent paperclip hook down through a cardboard circle lid and hang a folded 1/2"×3" foil strip over the bottom hook so two foil "leaves" dangle side-by-side.',
      'Set the lid on top of the clear plastic cup so the foil leaves hang still inside out of any breeze.',
      'Rub the plastic comb briskly against dry hair or a wool towel for 15 seconds.',
      'Hold the charged comb 1 inch above the paperclip top without touching—watch both foil leaves snap apart!',
    ],
    trials: ['Charge comb on hair/wool to split foil leaves', 'Compare wool vs. cotton vs. nylon static charge', 'Tap paperclip with one finger to ground & reset'],
    sci: 'Friction strips electrons onto the plastic comb; matching charges travel down the hook and repel both leaves.',
  },
  eng: {
    id: 'p_eng', free: false, title: 'Load-Until-It-Snaps Truss Bridge',
    zone: '🪵 Floor Over Towel (Max 4" Drop)', time: '35 mins', tier: 'Builder / All Ages',
    sup: '50 wooden craft sticks, masking tape, 2 sturdy flat books (1.5"–4" thick) placed 8" apart on floor, string + small cup/bucket, coins or soup cans, safety glasses',
    saf: 'MANDATORY safety glasses; keep bridge on floor over a folded towel (max 4" drop, protect hardwood with towel from tape); trash broken sticks immediately.',
    pre: 'Where will a flat bridge bend or snap before you reinforce it with triangles?',
    steps: [
      'Lay a folded towel on the floor and place 2 flat books (under 4" tall) 8 inches apart.',
      'Tape 6–8 craft sticks together into a flat beam across the 8-inch gap and hang the cup from the center.',
      'Put on safety glasses and add coins or small cans gently until the flat beam collapses—record weight.',
      'Build repeating triangle trusses along both sides of a new deck and test how much MORE weight it holds!',
    ],
    trials: ['Snap flat-deck baseline & record weight', 'Add triangle side trusses to double capacity', 'Beat your record using 25% fewer craft sticks'],
    sci: 'Triangles lock angles rigidly under load, splitting compression across the top and tension along the bottom.',
  },
  math: {
    id: 'p_math', free: false, title: 'Spoon Siege Catapult & Scatter Grid',
    zone: '💥 Yard / Living Room Floor', time: '30 mins', tier: 'All Ages',
    sup: '8 craft sticks, 4 rubber bands, 1 plastic spoon, 5 mini marshmallows or soft pom-poms, masking-tape bullseye on floor, ruler',
    saf: 'Soft marshmallows or pom-poms ONLY; never aim toward faces or pets.',
    pre: 'Which pullback notch clusters shots closest to the bullseye average?',
    steps: [
      'Stack 6 craft sticks flat together and wrap a rubber band tightly around each end.',
      'Slide 1 loose craft stick between the bottom stick and top 5 sticks, then rubber-band it with a plastic spoon at the front tip.',
      'Tape an "X" bullseye on the floor 5 feet away.',
      'Press the spoon halfway (Notch 1) and fire 5 shots—measure distance from X in inches, then fire 5 full shots (Notch 2) and calculate the average!',
    ],
    trials: ['Fire 5 shots at Notch 1 & record distances', 'Fire 5 shots at Notch 2 & calculate mean distance', 'Adjust launch aim to hit the bullseye 3× in a row'],
    sci: 'Launch angle and elastic tension control parabolic distance; averages filter out random hand wobble.',
  },
};

window.CCL.STANDARDS = [
  ['Grade Scope & Hours', 'Self-Paced K–12+ Curriculum (~20–30 Lab Hours across S, T, E, M).'],
  ['AR K–12 PS1 & PS3', 'Chemical reactions, electrostatic charge, and kinetic/potential energy transfer.'],
  ['AR K–12 ETS1', 'Engineering design loop: structural constraints, stress testing, and iteration.'],
  ['AR Computer Science', 'Circuit routing, conditional logic gates, and debugging pathways.'],
  ['AR K–12 Math', 'Parabolic launch angles, averages, scatter distance, and flow-rate scaling.'],
];

window.CCL.QUIZZES = {
  science: [
    { q: 'What gas expands inside dish soap during a baking-soda + vinegar volcano?', opts: ['Helium', 'Carbon Dioxide (CO2)', 'Nitrogen'], ans: 1, exp: 'Acid + baking soda creates CO2 gas bubbles trapped by soap.' },
    { q: 'Why does cornstarch Oobleck feel hard when slapped fast?', opts: ['It freezes instantly', 'Sudden impact locks starch grains together', 'It absorbs air'], ans: 1, exp: 'Shear-thickening fluids stiffen under rapid force and flow when relaxed.' },
    { q: 'Why does a 2L stomp rocket launch higher when you stomp faster?', opts: ['Air pressure spikes rapidly inside the tube', 'Gravity turns off', 'Paper gets lighter'], ans: 0, exp: 'Faster compression creates higher air pressure and thrust.' },
  ],
  tech: [
    { q: 'Why do foil leaves inside an electroscope push apart?', opts: ['Opposite charges attract', 'Matching electric charges repel each other', 'Static cools the air'], ans: 1, exp: 'Like charges repel, pushing both thin foil leaves away from each other.' },
    { q: 'What happens if a live wire hits a Short Fault before reaching the CPU?', opts: ['Current bypasses the CPU dangerously', 'Voltage doubles safely', 'Signals speed up'], ans: 0, exp: 'Short circuits create a zero-resistance path that overloads wires.' },
    { q: 'In a Cardboard Binary Sorter, what computer logic does a size slot mimic?', opts: ['Random guessing', 'IF / ELSE conditional branching', 'Infinite loops'], ans: 1, exp: 'IF small -> drop down; ELSE -> continue rolling forward.' },
  ],
  eng: [
    { q: 'Why do triangle trusses hold far more weight than squares?', opts: ['Triangles use thicker wood', 'Triangles lock angles rigidly without folding sideways', 'Squares weigh more'], ans: 1, exp: 'A triangle cannot change angles without changing side lengths.' },
    { q: 'Where is water pressure highest behind a flood dam?', opts: ['At the top surface', 'Near the bottom seam', 'Outside the pan'], ans: 1, exp: 'Hydrostatic pressure (P = ρgh) rises directly with depth.' },
    { q: 'Why do crumple cages and parachutes help protect an egg drop?', opts: ['They delete gravity', 'They slow speed and stretch impact time to cut peak force', 'They harden the shell'], ans: 1, exp: 'Longer stopping time reduces peak impact force on the egg.' },
  ],
  math: [
    { q: 'Which launch angle generally gives maximum distance on flat ground?', opts: ['15 degrees', '45 degrees', '85 degrees'], ans: 1, exp: '45° balances horizontal speed and vertical hang time.' },
    { q: 'If you double a drain hole’s diameter, how much bigger does the opening area get?', opts: ['2× bigger', '4× bigger', 'Half as big'], ans: 1, exp: 'Circle area grows with radius squared (2² = 4× flow area!).' },
    { q: 'Why do engineers average 5 catapult shots instead of measuring just 1?', opts: ['To filter out random wobble and find true center', 'To make numbers bigger', 'To skip measuring'], ans: 0, exp: 'Means/averages smooth out random trial-to-trial variation.' },
  ],
};