// Rx27 content. Everything a student reads that isn't page chrome lives here.
export const URL_SHORT = 'neurodevlabs.cloud/rx27';

// Palettes are named after things that change colour in the lab.
export const PALETTES = {
  phenol:  { name: 'Phenolphthalein', bg: '#FF2F7D', ink: '#23000F', soft: '#FFF3E4', c: ['#FFD60A', '#FF7A1A', '#2A38FF', '#B9F8D3'] },
  methylene:{ name: 'Methylene blue', bg: '#2036FF', ink: '#FFF6E3', soft: '#FFF6E3', c: ['#FF5C35', '#FFC2E2', '#C6FF3D', '#58D6FF'], dark: '#070B3D' },
  picric:  { name: 'Picric acid', bg: '#FFD60A', ink: '#1C1300', soft: '#FFFBEA', c: ['#FF2F7D', '#00A24F', '#2036FF', '#FF7A1A'] },
  chloro:  { name: 'Chlorophyll', bg: '#00854A', ink: '#FFF8DF', soft: '#FFF8DF', c: ['#D7FF3E', '#FF8FC7', '#FFB000', '#0A2E1C'], dark: '#04251A' },
  iodine:  { name: 'Iodine', bg: '#FF6A13', ink: '#2B0A00', soft: '#FFF1DC', c: ['#FFE04A', '#5B0F2E', '#FF9FD0', '#19C3C0'] },
  copper:  { name: 'Copper sulphate', bg: '#12C4D6', ink: '#001F3A', soft: '#F2FFFB', c: ['#FF4F6D', '#FFF04D', '#1B2BD6', '#FFFFFF'] },
};

export const LEVELS = ['100L', '200L', '300L', '400L', '500L', '600L', 'Alumni'];

export const MILESTONES = [
  { id: 'lab',     label: 'Survived a brutal lab',        lines: ['SURVIVED', 'THAT', 'ONE LAB'],       sub: 'It spilled. It smoked. I still wrote the report.', art: 'flask' },
  { id: 'posting', label: 'Cleared a posting',            lines: ['CLEARED', 'MY', 'POSTING'],          sub: 'Ward rounds, logbook, signature. All of it.',      art: 'capsule' },
  { id: 'dispensing', label: 'Cleared dispensing practical', lines: ['CLEARED', 'DISPENSING', 'PRACTICAL'], sub: 'Shake well before use. I was already shaking.', art: 'capsule' },
  { id: 'script',  label: 'First prescription dispensed', lines: ['MY FIRST', 'SCRIPT', 'DISPENSED'],   sub: 'Right drug. Right dose. Shaking hands.',           art: 'capsule' },
  { id: 'exams',   label: 'Still standing after exams',   lines: ['STILL', 'STANDING'],                 sub: 'After those exams, that is a distinction.',        art: 'arch' },
  { id: 'resit',   label: 'Cleared a carryover',          lines: ['CLEARED', 'THE', 'CARRYOVER'],       sub: 'We do not say that course code out loud.',         art: 'arch' },
  { id: 'reports', label: 'Submitted every lab report',   lines: ['EVERY', 'REPORT', 'SUBMITTED'],      sub: '11:59pm is still the same day.',                   art: 'pages' },
  { id: 'chem',    label: 'Passed Pharm Chem',            lines: ['PASSED', 'PHARM', 'CHEM'],           sub: 'Benzene ring by benzene ring.',                    art: 'hex' },
  { id: 'group',   label: 'Carried the group work',       lines: ['CARRIED', 'THE', 'GROUP'],           sub: 'Eight names on the cover. One person awake.',      art: 'pages' },
  { id: 'fresh',   label: 'Finished 100 level',           lines: ['100 LEVEL', 'DONE &', 'DUSTED'],     sub: 'They said it gets easier. They lied. I stayed.',   art: 'hex' },
  { id: 'custom',  label: 'Write my own',                 lines: null, sub: 'And nobody can take it off my transcript.', art: 'arch' },
];

export const NUMBERS = [
  { id: 'reports', label: 'Lab reports written', short: 'LAB REPORTS', picks: [0, 10, 25, 50, 100], max: 400 },
  { id: 'pdfs',    label: 'PDFs downloaded',     short: 'PDFs DOWNLOADED', picks: [0, 50, 200, 500, 1000], max: 9999 },
  { id: 'eights',  label: '8am lectures made',   short: '8AMs MADE', picks: [0, 20, 50, 100, 150], max: 400 },
  { id: 'groups',  label: 'Group works carried', short: 'GROUPS CARRIED', picks: [0, 2, 5, 10, 20], max: 99 },
];

export const STRUGGLES = [
  { id: 'reports', label: 'Lab reports',        card: 'LAB REPORTS' },
  { id: 'pdfs',    label: 'A million PDFs',     card: 'A MILLION PDFs' },
  { id: 'manuals', label: 'Reading lab manuals',card: 'LAB MANUALS' },
  { id: 'group',   label: 'Group work ghosts',  card: 'GROUP WORK GHOSTS' },
  { id: 'eights',  label: '8am to 5pm days',    card: '8AM TO 5PM DAYS' },
  { id: 'tests',   label: 'Three tests, one day', card: 'TESTS ON TESTS' },
  { id: 'chem',    label: 'Pharm Chem',         card: 'PHARM CHEM' },
  { id: 'hostel',  label: 'Hostel life',        card: 'HOSTEL LIFE' },
  { id: 'light',   label: 'No light, no water', card: 'NO LIGHT, NO WATER' },
  { id: 'sapa',    label: 'Sapa',               card: 'SAPA' },
  { id: 'traffic', label: 'Lagos traffic',      card: 'LAGOS TRAFFIC' },
  { id: 'sleep',   label: 'No sleep',           card: 'NO SLEEP' },
];

export const QUIZ = [
  { q: 'Exams are weeks away. You are…', a: [
    ['On my second read', { xr: 2 }], ['Drawing a timetable I will ignore', { susp: 2 }],
    ['Hosting the tutorial', { eff: 2 }], ['Sorry, what exam?', { iv: 2 }] ] },
  { q: 'Group work just dropped in the chat.', a: [
    ['I do my part early', { xr: 1, sub: 1 }], ['I need three reminders', { susp: 2 }],
    ['I turn it into a hangout', { eff: 2 }], ['I will do all of it at 3am', { iv: 1, ent: 1 }] ] },
  { q: 'The practical is going badly.', a: [
    ['Back to the manual, calmly', { xr: 1, ent: 1 }], ['Cry small, then continue', { ent: 2 }],
    ['Laugh. Tell everyone', { eff: 1, susp: 1 }], ['Skip to the result I expected', { sub: 2, iv: 1 }] ] },
];

export const FORMS = {
  xr:   { lines: ['EXTENDED', 'RELEASE'],  line: 'Steady plasma levels all semester. No peaks, no panic.', caution: 'May make coursemates feel guilty.', art: 'xr' },
  susp: { lines: ['ORAL', 'SUSPENSION'],   line: 'Settles at the bottom. Unstoppable once shaken.',        caution: 'Shake well before use.', art: 'bottle' },
  eff:  { lines: ['EFFER-', 'VESCENT'],    line: 'Drop me in any room and watch it fizz.',                 caution: 'Do not store near quiet people.', art: 'fizz' },
  iv:   { lines: ['IV', 'BOLUS'],          line: 'Whole syllabus, one night, 100% bioavailability.',       caution: 'Very short half-life after the exam.', art: 'drip' },
  ent:  { lines: ['ENTERIC', 'COATED'],    line: 'This school is acidic. I came through intact.',          caution: 'Do not crush. Seriously, do not try.', art: 'coat' },
  sub:  { lines: ['SUB-', 'LINGUAL'],      line: 'No first-pass metabolism. Straight to the point.',       caution: 'Acts fast. Think before you gist.', art: 'tongue' },
};

// Rx: each complaint maps to a "drug", a dose, directions, and a real study tip.
export const REMEDIES = {
  reports: { drug: 'SAME-DAY REPORTS', dose: '1 STAT',  sig: 'One, immediately after every practical',
    tip: 'Write the aim, principle and method before you enter the lab. After it, only results and discussion are left, so finish them that night while you still remember what happened.' },
  pdfs:    { drug: 'ACTIVE RECALL',    dose: '25 MIN TDS', sig: 'Three times daily, PDF closed',
    tip: 'Read one section, close the PDF, write what you remember, then reopen and mark yourself. Testing yourself beats rereading, and it shows you which PDFs you can skip.' },
  manuals: { drug: 'PRE-LAB READING',  dose: '20 MIN NOCTE', sig: 'The night before each practical',
    tip: 'Read only the aim, principle and procedure. Redraw the procedure as five boxes with arrows. Take the boxes into the lab, not the anxiety.' },
  group:   { drug: 'BOUNDARIES',       dose: '100 MG BD', sig: 'Twice daily, with your full chest',
    tip: 'First message in the group: who does what, and a deadline two days before the real one. Names go on the cover only beside the part they wrote.' },
  eights:  { drug: 'EARLY NIGHTS',     dose: '7 HRS NOCTE', sig: 'At night, phone in another corner',
    tip: 'Pack the lab coat, manual and pen before you sleep. An 8am is won the night before, not at 6:45.' },
  tests:   { drug: 'SPACED REVISION',  dose: '30 MIN OD', sig: 'Once daily. Do not double up',
    tip: 'See each topic again after 1 day, 3 days and 7 days. When three tests land on one day, you are revising, not meeting the topic for the first time.' },
  chem:    { drug: 'DRAW STRUCTURES',  dose: '5 OD', sig: 'Five structures daily, from memory',
    tip: 'Draw five a day from memory and circle the functional groups. Ask what each group does to solubility and binding. SAR starts to read like a story.' },
  hostel:  { drug: 'PEACE & QUIET',    dose: '2 HRS PRN', sig: 'When required, away from the bunk',
    tip: 'Choose one reading spot that is not your bed, and claim it before exam season fills it up. Your bed should only mean sleep.' },
  light:   { drug: 'OFFLINE NOTES',    dose: '1 PACK OD', sig: 'Top up whenever there is light',
    tip: 'Keep this week’s notes offline on your phone and charge everything the moment light comes. The Rx27 survival kit works without data too.' },
  sapa:    { drug: 'ANTI-SAPA',        dose: '1 AMP STAT', sig: 'The day the allowance lands',
    tip: 'Split the money into four weekly amounts the day it enters. Food and transport first. If fees are the problem, tell your level adviser early, before the deadline.' },
  traffic: { drug: 'AUDIO NOTES',      dose: '1 HR OD', sig: 'In transit, through the earpiece',
    tip: 'Record yourself explaining one topic in five minutes. Play it back in traffic. If you can’t explain it, you have found tonight’s reading.' },
  sleep:   { drug: 'SLEEP',            dose: '7 HRS PRN', sig: 'When required. It is required',
    tip: 'Sleep is when today’s reading gets filed. One all-nighter costs you the next day too, so stop adding new topics the night before a paper.' },
};
export const BASE_RX = [
  { drug: 'CONSISTENCY',     dose: '500 MG BD', sig: 'Twice daily, even when nobody is looking', tip: 'Two focused 45-minute blocks a day beat one heroic Saturday. Put them beside something you already do, like after lunch and after dinner.' },
  { drug: 'ZERO CARRYOVERS', dose: '1 COURSE',  sig: 'Complete the full course', tip: 'Find your two riskiest courses this week. They get your best hour each day until exams, before the ones you enjoy.' },
  { drug: 'WATER',           dose: '2 L OD',    sig: 'Daily, in divided doses', tip: 'Carry a bottle into every lecture. Half of that 2pm headache is thirst.' },
  { drug: 'SOFT LIFE',       dose: '1 CAP PRN', sig: 'Weekends. Do not feel guilty', tip: 'Book one evening off a week and protect it like a practical. Rest you planned feels better than rest you stole.' },
  { drug: 'JOY',             dose: 'AD LIB',    sig: 'As much as you like', tip: 'Keep one thing in your week that has no grade attached: football, choir, a series, your people.' },
  { drug: 'PAST QUESTIONS',  dose: '10 OD',     sig: 'Ten daily, under exam timing', tip: 'Start past questions before you feel ready. They tell you how your lecturers ask, which the slides never do.' },
];
export const SIGS = { STAT: 'at once', TDS: '3× a day', BD: '2× a day', OD: 'once a day', NOCTE: 'at night', PRN: 'when needed', 'AD LIB': 'freely' };

export const POLL = { q: 'What are we leaving in 2026?', options: [
  ['eights', '8am lectures'], ['reports', 'Practical reports'], ['stains', 'Lab coat stains'], ['ghosts', 'Group work ghosts'] ] };

export const GOAL_KINDS = { academic: 'Academic', health: 'Health', personal: 'Personal' };
