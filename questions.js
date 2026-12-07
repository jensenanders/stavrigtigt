// Spørgsmål til Stav Rigtigt. s = sætning, a = rigtigt svar, o = valgmuligheder, e = forklaring.
const QUESTIONS = [
 {
  "s": "Han kaster bolden. I går ___ han bolden.",
  "a": "kastede",
  "o": [
   "kastede",
   "kastet",
   "kaste",
   "kastte"
  ],
  "e": "Datid af verber på -e ender på -ede: kastede."
 },
 {
  "s": "Hun har ___ en kage.",
  "a": "bagt",
  "o": [
   "bagt",
   "bagede",
   "baget",
   "bager"
  ],
  "e": "'At bage' har tillægsformen 'bagt' i moderne dansk (også 'bagt' som nutidsperfektum)."
 },
 {
  "s": "I går ___ vi i skoven.",
  "a": "legede",
  "o": [
   "legede",
   "legte",
   "lege",
   "leget"
  ],
  "e": "At lege → legede. Datid ender på -ede."
 },
 {
  "s": "Drengen ___ hurtigt. (nutid af at løbe)",
  "a": "løber",
  "o": [
   "løber",
   "løb",
   "løbet",
   "løbende"
  ],
  "e": "Nutid ender på -er: løber."
 },
 {
  "s": "Vi har ___ til festen. (at glæde sig)",
  "a": "glædet",
  "o": [
   "glædet",
   "glædede",
   "glæder",
   "glæde"
  ],
  "e": "Tillægsform: har glædet. Verber på -e får -et."
 },
 {
  "s": "Der står tre ___ i haven. (træ)",
  "a": "træer",
  "o": [
   "træer",
   "træere",
   "træerne",
   "træ'er"
  ],
  "e": "Flertal af 'træ' er 'træer'."
 },
 {
  "s": "Jeg ser to ___ . (hund, ubestemt flertal)",
  "a": "hunde",
  "o": [
   "hunde",
   "hundene",
   "hundre",
   "hundder"
  ],
  "e": "Ubestemt flertal: hunde. Bestemt flertal: hundene."
 },
 {
  "s": "___ (bil, bestemt flertal) står uden for huset.",
  "a": "Bilerne",
  "o": [
   "Bilerne",
   "Bilene"
  ],
  "e": "Bil → biler → bilerne."
 },
 {
  "s": "Han er en meget ___ mand. (sjov)",
  "a": "sjov",
  "o": [
   "sjov",
   "sjovt",
   "sjove",
   "sjovere"
  ],
  "e": "Fælleskøn ental har ingen endelse: en sjov mand."
 },
 {
  "s": "Det er et ___ hus. (stort)",
  "a": "stort",
  "o": [
   "stort",
   "stor",
   "store",
   "størst"
  ],
  "e": "Intetkøn kræver -t: et stort hus."
 },
 {
  "s": "De ___ huse er dyre. (stor)",
  "a": "store",
  "o": [
   "store",
   "stort",
   "stor",
   "størst"
  ],
  "e": "Flertal og bestemt form får -e: de store huse."
 },
 {
  "s": "Hun er den ___ i klassen. (hurtig, højeste grad)",
  "a": "hurtigste",
  "o": [
   "hurtigste",
   "hurtigere",
   "hurtigt",
   "hurtige"
  ],
  "e": "Højeste grad: -ste."
 },
 {
  "s": "Hun løber ___ end mig. (hurtig, mellemste grad)",
  "a": "hurtigere",
  "o": [
   "hurtigere",
   "hurtigste",
   "hurtigt",
   "hurtig"
  ],
  "e": "Mellemste grad: -ere."
 },
 {
  "s": "Han taler ___ . (høj, måde)",
  "a": "højt",
  "o": [
   "højt",
   "høj",
   "høje",
   "højere"
  ],
  "e": "Biord dannes ofte med -t: højt."
 },
 {
  "s": "Det er ___ at lære. (let)",
  "a": "let",
  "o": [
   "let",
   "lete",
   "letet",
   "lette"
  ],
  "e": "'let' har ingen endelse i fælleskøn."
 },
 {
  "s": "Jeg har ___ hjemme. (at bo)",
  "a": "boet",
  "o": [
   "boet",
   "bodde",
   "boede",
   "bor"
  ],
  "e": "Tillægsform: har boet."
 },
 {
  "s": "I sidste uge ___ jeg i Odense. (at bo)",
  "a": "boede",
  "o": [
   "boede",
   "boet",
   "bor",
   "bode"
  ],
  "e": "Datid: boede."
 },
 {
  "s": "Hun har ___ en bog. (at læse)",
  "a": "læst",
  "o": [
   "læst",
   "læset",
   "læste",
   "læsede"
  ],
  "e": "Tillægsform: læst."
 },
 {
  "s": "Han ___ aviser hver dag. (at læse, nutid)",
  "a": "læser",
  "o": [
   "læser",
   "læst",
   "læste",
   "læse"
  ],
  "e": "Nutid: læser."
 },
 {
  "s": "Vi ___ en film i går. (at se)",
  "a": "så",
  "o": [
   "så",
   "sete",
   "sede",
   "set"
  ],
  "e": "Datid af se er 'så'."
 },
 {
  "s": "Jeg har ___ hende før. (at se)",
  "a": "set",
  "o": [
   "set",
   "så",
   "sedt",
   "seet"
  ],
  "e": "Tillægsform: set."
 },
 {
  "s": "Den ___ bil er rød. (ny)",
  "a": "nye",
  "o": [
   "nye",
   "nyt",
   "nyer",
   "nyes"
  ],
  "e": "Bestemt form: den nye bil."
 },
 {
  "s": "Barnet ___ i haven. (at lege, nutid)",
  "a": "leger",
  "o": [
   "leger",
   "legede",
   "leget",
   "lege"
  ],
  "e": "Nutid: leger."
 },
 {
  "s": "Vi ___ rundt i hele landet. (at rejse, datid)",
  "a": "rejste",
  "o": [
   "rejste",
   "rejsede",
   "rejset",
   "rejser"
  ],
  "e": "Svage verber på -e med hård stamme får -te: rejste."
 },
 {
  "s": "Han ___ efter bolden. (at række, datid)",
  "a": "rakte",
  "o": [
   "rakte",
   "rækede",
   "rækkede",
   "rækket"
  ],
  "e": "Datid: rakte (uregelmæssig)."
 },
 {
  "s": "Jeg ___ dig en gave. (at give, datid)",
  "a": "gav",
  "o": [
   "gav",
   "gave",
   "givede",
   "givet"
  ],
  "e": "Datid af give er 'gav'."
 },
 {
  "s": "De har ___ mig en gave. (at give)",
  "a": "givet",
  "o": [
   "givet",
   "gav",
   "givde",
   "given"
  ],
  "e": "Tillægsform: givet."
 },
 {
  "s": "Hvor mange ___ har du? (barn, ubestemt flertal)",
  "a": "børn",
  "o": [
   "børn",
   "børner",
   "børne",
   "børnen"
  ],
  "e": "Flertal af 'barn' er 'børn'."
 },
 {
  "s": "___ (barn, bestemt flertal) leger udenfor.",
  "a": "Børnene",
  "o": [
   "Børnene",
   "Børnerne",
   "Børnen",
   "Børnne"
  ],
  "e": "Børn → børnene."
 },
 {
  "s": "En ___ dag. (dejlig)",
  "a": "dejlig",
  "o": [
   "dejlig",
   "dejligt",
   "dejlige",
   "dejligst"
  ],
  "e": "Fælleskøn ental: ingen endelse."
 },
 {
  "s": "Et ___ vejr. (dejlig)",
  "a": "dejligt",
  "o": [
   "dejligt",
   "dejlig",
   "dejlige",
   "dejligst"
  ],
  "e": "Intetkøn ental: -t."
 },
 {
  "s": "Hun var meget ___ . (træt)",
  "a": "træt",
  "o": [
   "træt",
   "trætt",
   "træte",
   "trætte"
  ],
  "e": "'træt' er allerede stammen og får ingen endelse i fælleskøn."
 },
 {
  "s": "De er ___ . (træt, flertal)",
  "a": "trætte",
  "o": [
   "trætte",
   "træte",
   "trætet",
   "trætt"
  ],
  "e": "Flertal: trætte (dobbelt t bevares)."
 },
 {
  "s": "Jeg har ___ en tur. (at gå)",
  "a": "gået",
  "o": [
   "gået",
   "gik",
   "gåt",
   "gåede"
  ],
  "e": "Tillægsform: gået."
 },
 {
  "s": "Vi ___ en tur i går. (at gå)",
  "a": "gik",
  "o": [
   "gik",
   "gåede",
   "gået",
   "gå"
  ],
  "e": "Datid: gik."
 },
 {
  "s": "Han ___ sin lektie. (at lave, datid)",
  "a": "lavede",
  "o": [
   "lavede",
   "lavet",
   "lavte",
   "lave"
  ],
  "e": "Datid: lavede."
 },
 {
  "s": "Opgaven er ___ . (at lave)",
  "a": "lavet",
  "o": [
   "lavet",
   "lavede",
   "lavt",
   "laver"
  ],
  "e": "Tillægsform: lavet."
 },
 {
  "s": "Det ___ sjovt at spille fodbold. (at være, nutid)",
  "a": "er",
  "o": [
   "er",
   "var",
   "været",
   "ær"
  ],
  "e": "Nutid af være er 'er'."
 },
 {
  "s": "Jeg har ___ i Thailand. (at være)",
  "a": "været",
  "o": [
   "været",
   "var",
   "vær",
   "vært"
  ],
  "e": "Tillægsform: været."
 }
];
