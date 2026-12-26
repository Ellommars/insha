/* Words, lists and the invented sample student. Edit this file to change what the site says. */
const DIM = [
  ['hook', 'Opening', 15, 'Are we inside a real moment within two sentences?'],
  ['voice', 'Voice and detail', 25, 'Does it sound like you, with names, places and things?'],
  ['agency', 'Growth and choices', 30, 'What did you decide, do and learn?'],
  ['structure', 'Shape and flow', 15, 'Does each part lead to the next, and does the end land?'],
  ['value', 'What it adds', 15, 'Does it show something your grades and activities do not?']
];
const PROMPTS = ['Background, identity, interest or talent', 'A challenge, setback or failure', 'A belief or idea you questioned', 'Something done for you that made you grateful', 'An event that sparked growth', 'A topic that makes you lose track of time', 'A topic of your choice'];
const LEVELS = ['School', 'State/Regional', 'National', 'International'];
const KINDS = ['Academic', 'Art', 'Athletics', 'Career oriented', 'Community service', 'Computer/Technology', 'Cultural', 'Dance', 'Debate/Speech', 'Environmental', 'Family responsibilities', 'Foreign exchange', 'Internship', 'Journalism/Publication', 'Language', 'Music', 'Religious', 'Research', 'Robotics', 'School spirit', 'Science/Math', 'Social justice', 'Student government', 'Theater', 'Work (paid)', 'Other'];
const ROUNDS = ['Regular Decision', 'Early Action', 'Early Decision', 'Early Decision II', 'Rolling'];
const CURRICULA = ['', '8-4-4', 'CBC', 'IGCSE/A-Level', 'IB', 'Baccalauréat', 'US', 'Other'];
const CTX = [
  ['chal', 'Challenges and circumstances', 250, 'Things outside your control that affected your record: family duties, illness, missing teachers, power or internet. State the fact, the effect, and what you did.'],
  ['add', 'Additional information', 300, 'Facts that fit nowhere else, such as your grading scale or an activity that needs more room. It is not a second essay.'],
  ['prog', 'Education progression', 250, 'Only if you took a gap year, changed school or changed curriculum. Say what changed, why, and what you did with the time. Confirm this limit in the portal.']
];
const TODO = [['essay', 'Essay pasted in'], ['supp', 'Supplements done'], ['recs', 'Recommendations sent'], ['trans', 'Transcript sent'], ['tests', 'Test scores, if needed'], ['aid', 'Financial aid forms'], ['fee', 'Fee paid or waiver granted']];
const IDEAS = ['What did you fix, make or grow with your own hands? What broke first?', 'Whose voice do you still hear? What exactly did they say?', 'When did you change your mind about something? What did it cost you?', 'What do you do at home that no teacher knows about?', 'What could you explain for an hour without notes? Where did it start?', 'Name a small object you would never throw away. How did it reach you?', 'When did you say no, or walk away? What happened next?', 'What do younger children in your area come to you for?'];
const VERBBANK = [['Led', 'Chaired, Captained, Directed, Coordinated, Headed'], ['Made', 'Built, Designed, Wrote, Coded, Composed'], ['Taught', 'Tutored, Coached, Trained, Mentored, Translated'], ['Grew', 'Raised, Doubled, Recruited, Expanded, Launched'], ['Cared', 'Cooked, Budgeted, Nursed, Farmed, Supported']];
const EXAMPLES = [
  { t: 'An opening line', a: 'From a young age, I have always been passionate about helping others in my community.', b: 'The clinic closed at four, so at five the queue moved to our kitchen.', n: 'The second line has a place, a time and a problem. We want the next sentence.' },
  { t: 'An activity, 150 characters', a: 'Helped at the school library and was responsible for books.', b: 'Catalogued 1,400 donated books by hand; opened library 2 evenings a week; trained 6 Form 2 students to run it after me.', n: 'It starts with a verb, gives the scale, and shows that something lasted.' },
  { t: 'Family work', a: 'I help my family at home.', b: 'Run the house 14 hrs/wk while my mother works nights: cook for 5, fetch water, check 2 brothers’ homework.', n: 'Family duties are real activities. Count them the same way you would count a club.' },
  { t: 'An honor a reader abroad will not know', a: 'Top student in mocks', b: 'Ranked 1st of 214 in county joint mock exams, Form 4', n: '“Of 214” tells the reader how hard it was. Without it, they have to guess.' },
  { t: 'Explaining a grade', a: 'My grades dropped because of many problems that were not my fault.', b: 'Our only chemistry teacher left in Term 1 and was not replaced until Term 3. My grade fell from A- to C+. I joined a neighbouring school’s Saturday class and finished with a B+.', n: 'Fact, effect, action. No apology is needed.' },
  { t: 'A roommate note', a: 'I am a hardworking and friendly individual who respects others.', b: 'Fair warning: I narrate my cooking like a football match, and the beans always lose.', n: 'This kind of prompt wants a person, not a reference letter.' }
];
const INTERVIEW = [
  ['Tell me about yourself.', 'Two or three things you care about, not your report card. End on something they can ask about.'],
  ['What do you do when nobody has asked you to do anything?', 'Real curiosity. Small and specific beats grand.'],
  ['Tell me about a time something went wrong.', 'What you did next. Spend most of your answer there.'],
  ['Why do you want to study this subject?', 'The moment it caught you, and one question in it you still cannot answer.'],
  ['What would your younger brother or sister say about you?', 'Honesty and some humour. A fault is welcome.'],
  ['Who taught you something important outside school?', 'A person we can picture, and what you do differently because of them.'],
  ['What is your town like, and what would you change?', 'You notice things around you. One change, and why you chose it.'],
  ['Why this university?', 'A course, a lab, a club or a way of teaching. If it would fit another university, dig further.'],
  ['What have you changed your mind about?', 'What you used to think, what happened, and what you think now.'],
  ['What will you do if you find classes harder than you expected?', 'Who you would ask, and an example of asking for help before.'],
  ['Teach me something in one minute.', 'Clear steps and an example. Any topic works, even cooking ugali.'],
  ['Is there anything you would like me to know?', 'Something your application does not show. Have this one ready.']
];
const GLOSSARY = [
  ['Common App', 'One online form that you fill in once and send to many universities.'],
  ['Supplement', 'An extra short essay that one university asks for on top of the main one.'],
  ['Early Decision', 'You apply early and promise to attend if you get in. Only use it for a clear first choice.'],
  ['Early Action', 'You apply early and hear early, without a promise. Some universities add limits, so read their rules.'],
  ['Regular Decision', 'The normal round, with most deadlines around the start of January.'],
  ['Fee waiver', 'Permission to apply without paying, for students whose families cannot afford the fee.'],
  ['CSS Profile', 'A form some universities use to work out how much financial aid you need.'],
  ['Need-blind', 'The university does not look at whether you can pay when it decides. Many are not need-blind for international students, so check each one.'],
  ['Transcript', 'Your official school record. For KCSE candidates this usually means term reports as well as the final slip.']
];
const SCHOOLING = [
  ['8-4-4', 'Eight years of primary, four of secondary and four of university. It ends in the KCSE, graded A down to E, which decides university entry in Kenya.'],
  ['CBC', 'Two years of pre-primary, six of primary, three of junior school, three of senior school, then university. It leans on projects and continuous assessment.'],
  ['IGCSE and A-Level', 'British-style subject exams. A-Levels go deep into about three or four subjects in the last two years.'],
  ['Gap year', 'KCSE candidates sit exams in November, so many apply the year after. Say what you did with the time and it becomes a strength.']
];
const FAQ = [
  ['Will it write my essay?', 'No. It marks, questions and explains. If the words are not yours, the essay cannot do its job.'],
  ['What happens to the PDF I upload?', 'It is opened inside your own browser and is never sent anywhere. EssayWing keeps only the essay, activities, honors, context and college answers. It ignores your address, birthday, family and passport details, and the file itself is not saved.'],
  ['Who can see what I write?', 'In this preview your work stays in this browser, on this device. Nobody else can see it unless you send a reading link or a backup file.'],
  ['Does a good mark mean I will get in?', 'No. Admission depends on many things that no tool can see. The marks only tell you what to work on.'],
  ['Is it only for Kenyan students?', 'It is built with Kenyan and other African students in mind, because their schools need the most explaining. Anyone using the Common App can use it.'],
  ['Is this part of Common App?', 'No. It is independent. You write here, then paste into the official portal.']
];
const localDay = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const SAMPLE_ESSAY = `The radio had been dead for a year when my uncle slid it across the stall and said, “Yours now.” Around us Kibuye market was closing. Someone was hosing fish scales off the concrete. I was thirteen and I owned one screwdriver.

I have always been passionate about technology. That night I opened the back and found a city: silver roads, striped towers, a copper coil like a sleeping snake. I touched nothing. I drew it, because I was afraid I would never get it back the way it was.

On the ninth evening I found the fault, one cracked joint thinner than a hair. My uncle lent me his iron. The solder ran, the speaker coughed, and a man began reading the football results. My grandmother laughed so hard she had to sit down.

People started leaving things at our door. A torch. A kettle. A neighbour’s hearing aid, which I gave back, because I did not know enough and it mattered too much. That was the first time I understood that skill includes knowing where yours ends.

So I went to find the edge of it. I borrowed a physics book two forms ahead of mine. I started a repair table at school on Fridays, with one rule: whoever brings a broken thing must hold the screwdriver. By the end of the year eleven of us could read a circuit, and the lab had four working power supplies it had written off.

The hearing aid came back last August. I had spent my gap year learning from a technician at the county hospital, and this time I opened it. It took two hours. When she put it in, my neighbour did not say anything. She turned her head towards the road, where a boda was passing, and kept it there until the sound was gone.

I still have that first screwdriver, and I still draw everything before I touch it. The drawings are how I remember that each closed box was built by a person, and can be understood by another one.`;
const SAMPLE = () => ({
  dreams: ['princeton', 'dartmouth', 'stanford'],
  letter: { teacher: 'Mrs Atieno', subject: 'Physics, Form 3 and 4', moments: 'The week the lab lost power and I brought the repaired supplies back.', proud: 'My physics grade fell to B- when we had no teacher. I ran a 6 a.m. study group until it returned to A.', by: localDay(8) },
  profile: { name: 'Achieng', school: 'Sample High School', country: 'Kenya', curr: '8-4-4', major: 'Electrical engineering', gap: true },
  essay: {
    prompt: 5, text: SAMPLE_ESSAY, ideas: {}, versions: [{ at: 'First draft', text: SAMPLE_ESSAY.replace('I still have that first screwdriver, and I still draw', 'In conclusion, I have learned a lot and I will always draw').replace('It took two hours. ', '') }],
    notes: [{ from: 'Mr Otieno', at: 'Sample note', all: 'The hearing aid is the heart of this. Give it more room and trim the Friday table.', text: SAMPLE_ESSAY, items: [{ i: 4, n: 'You already prove this in the next line. Cut it.' }, { i: 15, n: 'Best sentence here. Do not touch it.' }] }],
    review: {
      scores: { hook: [5, 'I was thirteen and I owned one screwdriver.', 'Leave it alone. It sets the scene and the stakes in one line.'], voice: [4, 'I have always been passionate about technology.', 'This line could belong to anyone. Cut it, since the drawing that follows already proves it.'], agency: [5, 'whoever brings a broken thing must hold the screwdriver', 'Strong. You changed what other people could do, not only yourself.'], structure: [4, 'People started leaving things at our door.', 'The jump from the radio to school is quick. One sentence on how much time passed would help.'], value: [4, 'skill includes knowing where yours ends', 'Your activities list repeats the four power supplies. Keep them in one place.'] },
      fixes: [['Paragraph 2, first sentence', 'A stock phrase in the middle of vivid writing.', 'Delete it and read the paragraph aloud. Does it lose anything?'], ['Paragraph 5', 'The Friday table arrives finished.', 'What nearly stopped it? Add one obstacle and what you did about it.'], ['Paragraph 6', 'The hospital year is one clause.', 'Name one thing the technician taught you that a book could not.']]
    }
  },
  activities: [
    { id: 's1', kind: 'Computer/Technology', role: 'Founder', org: 'Friday Repair Table, Kisumu', desc: 'Taught 11 students to read circuits; restored 4 written-off lab power supplies; repaired 60+ household devices free for neighbours.', grades: '11, 12', hrs: '5', wks: '36' },
    { id: 's2', kind: 'Career oriented', role: 'Biomedical workshop trainee', org: 'County hospital equipment workshop', desc: 'Shadowed 2 technicians; logged 85 repairs; built fault checklist now used for infusion pumps.', grades: 'PG', hrs: '20', wks: '30' },
    { id: 's3', kind: 'Family responsibilities', role: 'Caregiver', org: 'Home', desc: 'Helped my grandmother with cooking and attended clinic visits.', grades: '9, 10, 11, 12', hrs: '14', wks: '52' }],
  honors: [{ id: 'h1', title: 'Best Physics Student, Form 4', level: 'School', grades: '12' }, { id: 'h2', title: 'Science and Engineering Fair, 2nd place, Physics', level: 'National', grades: '11' }],
  context: { chal: 'Our school had no physics teacher for two terms of Form 3. Six of us taught ourselves from a borrowed book and met at 6 a.m. to check answers. My physics grade fell to B- that year and returned to A in KCSE.', add: '', prog: 'I finished KCSE in November and took a gap year to train in a county hospital equipment workshop, three days a week, while preparing for the SAT.' },
  schools: [
    { id: 'c1', name: 'Sample University', round: 'Regular Decision', date: localDay(12), done: { recs: true, trans: true, fee: true }, prompts: [{ id: 'p1', q: 'Write a note to your future roommate.', limit: 250, text: 'Hello! Before anything else: if your charger dies, wake me up. I keep a screwdriver under my pillow, which is less worrying than it sounds. I repair things at night because the house is quiet and nobody asks if I am nearly finished.' }] },
    { id: 'c2', name: 'Example College', round: 'Regular Decision', date: localDay(21), done: { recs: true }, prompts: [{ id: 'p2', q: 'Why this college?', limit: 150, text: '' }] }]
});
