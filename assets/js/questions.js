// Question bank. Playful only: no secrets, no contact details, no locations.
// `seeds` are the bland, over-polite answers the twin starts from. They are
// deliberately generic so an untrained twin is easy to spot, and so the
// fool rate has somewhere to climb.

export const QUESTIONS = [
  {
    id: 'q_sunday',
    tag: 'habits',
    en: { q: 'What does a perfect Sunday look like for you?',
      seeds: ['I would really enjoy a calm morning with a good coffee and then a nice walk somewhere green.',
              'A perfect Sunday for me is relaxing at home, catching up on some reading and seeing friends later.'] },
    nl: { q: 'Hoe ziet een perfecte zondag er voor jou uit?',
      seeds: ['Ik geniet echt van een rustige ochtend met een goede koffie en daarna een fijne wandeling in het groen.',
              'Een perfecte zondag is voor mij thuis ontspannen, wat lezen en later vrienden zien.'] }
  },
  {
    id: 'q_pineapple',
    tag: 'opinions',
    en: { q: 'Pineapple on pizza: defend your position.',
      seeds: ['I think it is a matter of personal taste and both sides have a fair point.',
              'Honestly I believe people should eat whatever makes them happy, there is no wrong answer.'] },
    nl: { q: 'Ananas op pizza: verdedig je standpunt.',
      seeds: ['Ik denk dat het een kwestie van smaak is en dat beide kampen een punt hebben.',
              'Eerlijk gezegd vind ik dat iedereen moet eten waar die blij van wordt.'] }
  },
  {
    id: 'q_angry',
    tag: 'opinions',
    en: { q: 'What small thing makes you unreasonably angry?',
      seeds: ['I get a little frustrated when people are late without letting me know in advance.',
              'It bothers me slightly when someone talks loudly on the phone in public transport.'] },
    nl: { q: 'Welk klein ding maakt je onredelijk boos?',
      seeds: ['Ik word een beetje gefrustreerd als mensen te laat komen zonder iets te laten weten.',
              'Het stoort me lichtjes als iemand luid telefoneert op de trein.'] }
  },
  {
    id: 'q_advice',
    tag: 'voice',
    en: { q: 'A friend texts you at 2am: "I just quit my job." What do you reply?',
      seeds: ['That sounds like a big decision. How are you feeling about it right now?',
              'Wow, that is huge news. I am here for you, do you want to talk about it tomorrow?'] },
    nl: { q: 'Een vriend stuurt om 2u: "Ik heb net ontslag genomen." Wat antwoord je?',
      seeds: ['Dat klinkt als een grote beslissing. Hoe voel je je daar nu bij?',
              'Wauw, dat is groot nieuws. Ik ben er voor je, wil je er morgen over praten?'] }
  },
  {
    id: 'q_talent',
    tag: 'stories',
    en: { q: 'What are you weirdly good at?',
      seeds: ['I am quite good at remembering small details that other people tend to forget.',
              'I would say I am surprisingly good at packing a suitcase efficiently.'] },
    nl: { q: 'Waar ben je raar genoeg heel goed in?',
      seeds: ['Ik ben best goed in het onthouden van kleine details die anderen vergeten.',
              'Ik ben verrassend goed in een koffer efficiënt inpakken.'] }
  },
  {
    id: 'q_lie',
    tag: 'humour',
    en: { q: 'What is the most harmless lie you tell regularly?',
      seeds: ['I sometimes say I am on my way when I am still getting ready at home.',
              'I occasionally say that I loved a film when I actually fell asleep during it.'] },
    nl: { q: 'Wat is de meest onschuldige leugen die je regelmatig vertelt?',
      seeds: ['Ik zeg soms dat ik onderweg ben terwijl ik me nog aan het klaarmaken ben.',
              'Ik zeg af en toe dat ik een film geweldig vond terwijl ik erbij in slaap viel.'] }
  },
  {
    id: 'q_restaurant',
    tag: 'habits',
    en: { q: 'You get to pick where everyone eats tonight. Go.',
      seeds: ['I would suggest somewhere with a varied menu so everyone can find something they like.',
              'Maybe a nice Italian place, that usually works well for a group.'] },
    nl: { q: 'Jij mag kiezen waar iedereen vanavond eet. Zeg het maar.',
      seeds: ['Ik zou iets voorstellen met een gevarieerde kaart zodat iedereen iets vindt.',
              'Misschien een leuke Italiaan, dat werkt meestal goed voor een groep.'] }
  },
  {
    id: 'q_compliment',
    tag: 'voice',
    en: { q: 'Someone compliments you in front of a group. What do you actually say?',
      seeds: ['Thank you so much, that is really kind of you to say.',
              'Oh that is very nice of you, thank you, I appreciate it.'] },
    nl: { q: 'Iemand geeft je een compliment voor een hele groep. Wat zeg je echt?',
      seeds: ['Dankjewel, dat is echt lief van je om te zeggen.',
              'Oh wat vriendelijk van je, dankjewel, ik waardeer het.'] }
  },
  {
    id: 'q_group',
    tag: 'humour',
    en: { q: 'Describe your role in the group chat in one line.',
      seeds: ['I am usually the one who tries to keep the plans organised.',
              'I would say I am the person who reacts to everything but rarely starts a topic.'] },
    nl: { q: 'Beschrijf je rol in de groepschat in één lijn.',
      seeds: ['Ik ben meestal degene die de plannen probeert te organiseren.',
              'Ik ben de persoon die op alles reageert maar zelden iets start.'] }
  },
  {
    id: 'q_overrated',
    tag: 'opinions',
    en: { q: 'Name something everyone loves that you find overrated.',
      seeds: ['I find festivals a bit overrated, although I understand why people enjoy them.',
              'I think brunch is slightly overrated, it is mostly a very expensive breakfast.'] },
    nl: { q: 'Noem iets dat iedereen geweldig vindt maar jij overschat.',
      seeds: ['Ik vind festivals wat overschat, al snap ik waarom mensen ervan houden.',
              'Ik denk dat brunch lichtjes overschat is, het is vooral een duur ontbijt.'] }
  },
  {
    id: 'q_panic',
    tag: 'stories',
    en: { q: 'What is your most useless skill under pressure?',
      seeds: ['Under pressure I tend to start cleaning things that do not need cleaning.',
              'I usually become very calm on the outside while planning nothing on the inside.'] },
    nl: { q: 'Wat is je meest nutteloze vaardigheid onder druk?',
      seeds: ['Onder druk begin ik dingen op te ruimen die niet opgeruimd hoeven te worden.',
              'Ik word van buiten heel rustig terwijl ik van binnen niets plan.'] }
  },
  {
    id: 'q_latenight',
    tag: 'habits',
    en: { q: 'It is 3am and you are still awake. What are you doing?',
      seeds: ['I am probably scrolling on my phone even though I know I should sleep.',
              'Most likely I am watching one more episode of something I have already seen.'] },
    nl: { q: 'Het is 3u en je bent nog wakker. Wat doe je?',
      seeds: ['Waarschijnlijk scroll ik op mijn telefoon terwijl ik weet dat ik moet slapen.',
              'Ik kijk vast nog een aflevering van iets dat ik al gezien heb.'] }
  }
];

export const BY_ID = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));

// Why-tags friends pick after they spot the AI. These are the lesson signals.
export const TELLS = [
  { id: 'polite',   en: 'too polite',          nl: 'te beleefd' },
  { id: 'long',     en: 'too long',            nl: 'te lang' },
  { id: 'emoji',    en: 'wrong emoji use',     nl: 'verkeerd emojigebruik' },
  { id: 'formal',   en: 'too formal',          nl: 'te formeel' },
  { id: 'generic',  en: 'says nothing real',   nl: 'zegt niets echts' },
  { id: 'nothumour',en: 'not funny like them', nl: 'niet grappig zoals zij' },
  { id: 'tone',     en: 'wrong tone',          nl: 'verkeerde toon' },
  { id: 'detail',   en: 'no small details',    nl: 'geen kleine details' }
];
