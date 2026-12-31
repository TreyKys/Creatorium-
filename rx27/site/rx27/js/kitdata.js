// Survival kit content.
// LASU dates: 2026/2027 calendar approved by Senate, as published on 29 Sept 2026 (myschool.ng, myschoolgist.com).
export const CAL = [
  { d: '2027-01-01', t: 'New Year’s Day', k: 'holiday' },
  { d: '2027-01-11', e: '2027-01-15', t: 'Last week of lectures. Late registration (₦10,000 penalty)', k: 'school' },
  { d: '2027-01-18', e: '2027-01-22', t: 'Revision week', k: 'school' },
  { d: '2027-01-25', e: '2027-02-12', t: 'First semester exams', k: 'exam' },
  { d: '2027-03-10', t: 'Eid al-Fitr (expected, by moon sighting)', k: 'holiday' },
  { d: '2027-03-15', e: '2027-03-19', t: 'Semester break', k: 'school' },
  { d: '2027-03-22', t: 'Second semester lectures begin', k: 'school' },
  { d: '2027-03-26', t: 'Good Friday', k: 'holiday' },
  { d: '2027-03-29', t: 'Easter Monday', k: 'holiday' },
  { d: '2027-04-07', t: 'World Health Day', k: 'pharm' },
  { d: '2027-04-25', t: 'World Malaria Day', k: 'pharm' },
  { d: '2027-05-01', t: 'Workers’ Day', k: 'holiday' },
  { d: '2027-05-17', t: 'Eid al-Adha (expected, by moon sighting)', k: 'holiday' },
  { d: '2027-05-28', t: 'Second semester lectures end', k: 'school' },
  { d: '2027-05-31', e: '2027-06-04', t: 'Revision week', k: 'school' },
  { d: '2027-06-07', e: '2027-06-25', t: 'Second semester exams', k: 'exam' },
  { d: '2027-06-12', t: 'Democracy Day', k: 'holiday' },
  { d: '2027-07-26', e: '2027-07-30', t: 'End of session break', k: 'school' },
  { d: '2027-09-12', e: '2027-09-15', t: 'FIP World Congress of Pharmacy, Kuala Lumpur', k: 'pharm' },
  { d: '2027-09-17', t: 'World Patient Safety Day', k: 'pharm' },
  { d: '2027-09-25', t: 'World Pharmacists Day', k: 'pharm' },
  { d: '2027-10-01', t: 'Independence Day', k: 'holiday' },
  { d: '2027-10-10', t: 'World Mental Health Day', k: 'pharm' },
  { d: '2027-11-18', e: '2027-11-24', t: 'World AMR Awareness Week', k: 'pharm' },
  { d: '2027-12-01', t: 'World AIDS Day', k: 'pharm' },
  { d: '2027-12-25', t: 'Christmas Day', k: 'holiday' },
];
export const CAL_KINDS = { exam: 'Exams', school: 'School', pharm: 'Pharmacy days', holiday: 'Holidays' };

export const CODES = [
  ['ac', 'before food', 'ante cibum'], ['pc', 'after food', 'post cibum'], ['OD', 'once daily', 'omni die'], ['BD', 'twice daily', 'bis die'],
  ['TDS', 'three times daily', 'ter die sumendum'], ['QDS', 'four times daily', 'quater die sumendum'], ['PRN', 'when required', 'pro re nata'],
  ['nocte', 'at night', 'nocte'], ['mane', 'in the morning', 'mane'], ['stat', 'immediately', 'statim'], ['q8h', 'every 8 hours', 'quaque 8 hora'],
  ['PO', 'by mouth', 'per os'], ['PR', 'rectally', 'per rectum'], ['SL', 'under the tongue', 'sublingual'], ['gtt', 'drops', 'guttae'], ['ung', 'ointment', 'unguentum'],
  ['5/7', 'for 5 days', 'fraction over 7'], ['2/52', 'for 2 weeks', 'fraction over 52'], ['3/12', 'for 3 months', 'fraction over 12'],
];

export const PEARLS = [
  ['Artemether–lumefantrine', 'Take it with fatty food or milk, or it won’t absorb well. Six doses over 3 days: now, 8 hours later, then morning and night. Vomited within an hour? Repeat the dose.'],
  ['ORS and zinc', 'Mix one sachet in the exact volume of clean water on the label. Throw away what is left after 24 hours. Zinc continues for 10 to 14 days, even after the stooling stops.'],
  ['Metronidazole', 'No alcohol during treatment or for at least 48 hours after. Warn about the metallic taste before they notice it.'],
  ['Ciprofloxacin', 'Keep it away from milk, antacids, iron and zinc: 2 hours before or 6 hours after. Tendon pain means stop and see someone.'],
  ['Doxycycline', 'Swallow with a full glass of water and stay upright for 30 minutes. Protect skin from the sun.'],
  ['Ferrous sulphate', 'Best on an empty stomach, but take with food if it upsets them. Black stool is expected. Keep tea and antacids 2 hours away.'],
  ['Paracetamol', 'Adults: no more than 4 g in 24 hours. Ask what cold and flu remedies they are also taking, because it is hiding in most of them.'],
  ['NSAIDs', 'Take with or after food. Ask about ulcers, asthma, kidney problems, blood pressure medicines and pregnancy before handing it over.'],
  ['ACE inhibitors', 'A dry cough is common and worth reporting. Swelling of the lips or face is an emergency. Not in pregnancy.'],
  ['Metformin', 'Take with or just after meals. Stomach upset usually settles within weeks, so don’t stop without talking to someone.'],
  ['Steroid inhaler', 'Rinse, gargle and spit after every use to prevent oral thrush. It prevents attacks; it does not stop one. Watch them use it.'],
  ['Levothyroxine', 'Empty stomach, water only, 30 to 60 minutes before breakfast. Keep iron and calcium 4 hours away.'],
  ['Insulin', 'Unopened: in the fridge, never the freezer. In use: room temperature, usually up to 28 days. Rotate injection sites.'],
];

export const REPORT = `TITLE
Experiment no. / date / group

AIM
To [determine / prepare / identify] ...

PRINCIPLE
3 to 5 sentences: what reaction or property this relies on, and the equation.

MATERIALS
Apparatus: ...
Reagents (with strengths): ...

PROCEDURE
Past tense, passive voice. "10 mL of ... was pipetted into ..."

RESULTS
Table 1: [title goes above a table]
Figure 1: [title goes below a graph; label axes with units]

CALCULATIONS
Formula, substitution, answer with units.

DISCUSSION
1. What did I get?
2. What should I have got (BP / textbook value)?
3. Why is it different?
4. What does it mean for a real medicine or patient?

PRECAUTIONS AND SOURCES OF ERROR
The ones that affected YOUR result.

CONCLUSION
One or two sentences that answer the aim.

REFERENCES
`;
export const REPORT_PLAN = [
  ['Before the lab', 'Write the title, aim, principle, materials and procedure.', '40 min'],
  ['In the lab', 'Record raw values with units. Photograph your bench and your readings.', 'as you go'],
  ['Same night', 'Table, graph, calculations. Then the four discussion questions.', '60 min'],
  ['Next day', 'Conclusion, references, read it once out loud. Submit.', '20 min'],
];
