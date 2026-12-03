// ═══ KATALOG: predlozi (pamćenje unetih naziva) i automatski opis na 4 jezika ═══

const FRAME_COLORS_SR = ['crna', 'bela', 'braon', 'havana', 'zlatna', 'srebrna', 'siva', 'plava',
  'zelena', 'crvena', 'bordo', 'roze', 'ljubičasta', 'bež', 'providna', 'pudra', 'krem', 'žuta', 'narandžasta',
  'tirkizna', 'teget', 'bakarna', 'kristalna', 'zlatno-crna', 'srebrno-crna'];

// ── Predlozi iz već unetih okvira (da se isti brend/model/boja ne pišu različito) ──

function uniqCI(values) {
  const seen = new Map();
  values.forEach(v => {
    const t = (v || '').trim();
    if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t);
  });
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'sr'));
}

function fillDatalist(id, values) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = values.map(x => `<option value="${escapeHtml(x)}"></option>`).join('');
}

function refreshFrameSuggestions() {
  const rows = catalogRows || [];
  fillDatalist('frame-brand-list', uniqCI(rows.map(f => f.brand)));
  refreshFrameModelSuggestions();
  fillDatalist('frame-color-list', uniqCI([...rows.map(f => f.color), ...FRAME_COLORS_SR]));
  fillDatalist('frame-material-list', uniqCI([...FRAME_MATERIALS, ...rows.map(f => f.material)]));
  fillDatalist('sun-type-list', uniqCI([...SUN_LENS_TYPES, ...rows.map(f => f.sun_lens_type)]));
  fillDatalist('sun-material-list', uniqCI([...SUN_LENS_MATERIALS, ...rows.map(f => f.sun_lens_material)]));
  fillDatalist('uv-list', uniqCI([...UV_OPTIONS, ...rows.map(f => f.uv_protection)]));
}

// Modeli se nude za upisani brend (ako brend još nije upisan — svi modeli).
function refreshFrameModelSuggestions() {
  const brand = (document.getElementById('frame-form-brand')?.value || '').trim().toLowerCase();
  const rows = (catalogRows || []).filter(f => !brand || (f.brand || '').trim().toLowerCase() === brand);
  fillDatalist('frame-model-list', uniqCI(rows.map(f => f.model)));
}

// "ray-ban" → "Ray-Ban" ako je taj brend već upisan; isto za model, boju, materijal.
function canonicalValue(value, existing) {
  const t = (value || '').trim();
  if (!t) return t;
  const hit = existing.find(x => (x || '').trim().toLowerCase() === t.toLowerCase());
  return hit ? hit.trim() : t;
}

// ── Automatski opis ──

// Kratak, činjeničan opis: ne ponavlja parametre (oni se na sajtu prikazuju posebno).
// Bez reči „recept".
const DESC_TEXT = {
  introOptical: {
    sr: n => `${n} je medicinski okvir pogodan za višekratnu ugradnju dioptrijskih sočiva.`,
    hu: n => `${n} – gyógyászati szemüvegkeret, amelybe a dioptriás lencsék többször is beépíthetők.`,
    en: n => `${n} is a medical optical frame suitable for repeated fitting of corrective lenses.`,
    ru: n => `${n} — медицинская оправа, подходящая для многократной установки диоптрийных линз.`,
  },
  introSun: {
    sr: n => `${n} su sunčane naočare za svakodnevnu zaštitu očiju od jakog svetla.`,
    hu: n => `${n} – napszemüveg a szem mindennapi védelmére az erős fény ellen.`,
    en: n => `${n} are sunglasses for everyday protection from bright light.`,
    ru: n => `${n} — солнцезащитные очки для ежедневной защиты глаз от яркого света.`,
  },
  introSunKids: {
    sr: n => `${n} su dečije sunčane naočare koje štite osetljive oči deteta od sunca.`,
    hu: n => `${n} – gyermek napszemüveg, amely óvja a gyermek érzékeny szemét a naptól.`,
    en: n => `${n} are children's sunglasses that protect sensitive young eyes from the sun.`,
    ru: n => `${n} — детские солнцезащитные очки, которые берегут чувствительные глаза ребёнка от солнца.`,
  },
  lensType: {
    gradijent: {
      sr: 'Gradijentna sočiva su tamnija u gornjem i svetlija u donjem delu: štite od sunca, a ne smetaju kada pogledate u telefon ili knjigu.',
      hu: 'A színátmenetes lencsék felül sötétebbek, alul világosabbak: védenek a naptól, és nem zavarnak, ha a telefonra vagy egy könyvre néz.',
      en: 'Gradient lenses are darker at the top and lighter at the bottom: they shade your eyes without getting in the way when you look down at a phone or a book.',
      ru: 'Градиентные линзы темнее сверху и светлее снизу: защищают от солнца и не мешают, когда смотрите в телефон или книгу.',
    },
    ogledalo: {
      sr: 'Ogledalski sloj dodatno odbija jako svetlo, što je korisno na vodi, snegu i plaži.',
      hu: 'A tükrös bevonat további erős fényt ver vissza, ami víz mellett, havon és a strandon hasznos.',
      en: 'The mirrored coating reflects extra glare, which helps by the water, on snow and at the beach.',
      ru: 'Зеркальное покрытие дополнительно отражает яркий свет — это удобно у воды, на снегу и на пляже.',
    },
    fotohromatska: {
      sr: 'Fotohromatska sočiva tamne na suncu i posvetle u zatvorenom prostoru.',
      hu: 'A fotokromatikus lencsék napfényben besötétednek, beltérben kivilágosodnak.',
      en: 'Photochromic lenses darken in sunlight and clear up indoors.',
      ru: 'Фотохромные линзы темнеют на солнце и светлеют в помещении.',
    },
    jednobojna: {
      sr: 'Jednobojna sočiva ravnomerno smanjuju jačinu svetla u celom vidnom polju.',
      hu: 'Az egyszínű lencsék a teljes látómezőben egyenletesen csökkentik a fényerőt.',
      en: 'Solid-tint lenses reduce brightness evenly across the whole field of view.',
      ru: 'Однотонные линзы равномерно снижают яркость по всему полю зрения.',
    },
  },
  polarized: {
    sr: 'Polarizovana sočiva uklanjaju odsjaj sa vode, mokrog puta i snega, pa je slika jasnija, a oči se manje umaraju, posebno tokom vožnje.',
    hu: 'A polarizált lencsék kiszűrik a víz, a nedves úttest és a hó tükröződését: a kép élesebb, a szem kevésbé fárad, különösen vezetés közben.',
    en: 'Polarized lenses remove glare from water, wet roads and snow, giving a sharper image and less eye strain, especially when driving.',
    ru: 'Поляризационные линзы убирают блики от воды, мокрой дороги и снега: изображение чётче, глаза меньше устают, особенно за рулём.',
  },
  uv: {
    sr: 'Zaštita UV400 blokira UVA i UVB zračenje.',
    hu: 'Az UV400 védelem kiszűri az UVA- és UVB-sugárzást.',
    en: 'UV400 protection blocks UVA and UVB radiation.',
    ru: 'Защита UV400 блокирует ультрафиолет UVA и UVB.',
  },
  filter: {
    0: { sr: 'Kategorija filtera 0 je za oblačno vreme i zatvoren prostor.', hu: 'A 0-s szűrőkategória borús időre és beltérre való.', en: 'Filter category 0 is for overcast weather and indoors.', ru: 'Категория фильтра 0 — для пасмурной погоды и помещений.' },
    1: { sr: 'Kategorija filtera 1 je za slabo sunce.', hu: 'Az 1-es szűrőkategória gyenge napfényre való.', en: 'Filter category 1 is for weak sunlight.', ru: 'Категория фильтра 1 — для неяркого солнца.' },
    2: { sr: 'Kategorija filtera 2 je za umereno sunce, pogodna za grad i svakodnevno nošenje.', hu: 'A 2-es szűrőkategória mérsékelt napfényre, városi és mindennapi viseletre való.', en: 'Filter category 2 is for moderate sunlight, suited to the city and everyday wear.', ru: 'Категория фильтра 2 — для умеренного солнца, подходит для города и повседневной носки.' },
    3: { sr: 'Kategorija filtera 3 je za jako sunce: more, planine, letnji dani.', hu: 'A 3-as szűrőkategória erős napfényre való: tenger, hegyek, nyári napok.', en: 'Filter category 3 is for strong sunlight: sea, mountains, summer days.', ru: 'Категория фильтра 3 — для яркого солнца: море, горы, летние дни.' },
    4: { sr: 'Kategorija filtera 4 je za izuzetno jako sunce (visoke planine, glečeri) i nije pogodna za vožnju.', hu: 'A 4-es szűrőkategória rendkívül erős napfényre (magashegység, gleccserek) való, vezetéshez nem alkalmas.', en: 'Filter category 4 is for extremely bright sunlight (high mountains, glaciers) and is not suitable for driving.', ru: 'Категория фильтра 4 — для экстремально яркого солнца (высокогорье, ледники); не подходит для вождения.' },
  },
  clip: {
    sr: 'U kompletu je klip sa polarizovanim sočivima: jednim pokretom okvir postaje sunčane naočare, pa vam ne treba drugi par.',
    hu: 'A csomag polarizált clip-on előtétet tartalmaz: egy mozdulattal napszemüveggé alakítja a keretet, így nincs szükség második szemüvegre.',
    en: 'A polarized clip-on is included: in one move the frame becomes sunglasses, so you don\'t need a second pair.',
    ru: 'В комплекте поляризационная накладка-клипон: одним движением оправа превращается в солнцезащитные очки, и вторая пара не нужна.',
  },
  rubber: {
    sr: 'Okvir je od gumirane plastike: prijatan je na dodir i ne klizi.',
    hu: 'A keret gumírozott műanyagból készült: kellemes tapintású és nem csúszik.',
    en: 'The frame is made of rubberized plastic: soft to the touch and non-slip.',
    ru: 'Оправа из прорезиненного пластика: приятная на ощупь и не скользит.',
  },
  antivandal: {
    sr: 'Antivandal okvir je savitljiv i izdržljiv, podnosi savijanje i padove. Preporučuje se deci, tinejdžerima i za bavljenje sportom.',
    hu: 'Az antivandál keret rugalmas és strapabíró, kibírja a hajlítást és az eséseket. Gyerekeknek, tinédzsereknek és sportoláshoz ajánlott.',
    en: 'The anti-vandal frame is flexible and durable, withstanding bending and drops. Recommended for children, teenagers and sports.',
    ru: 'Антивандальная оправа гибкая и прочная, выдерживает изгибы и падения. Рекомендуется детям, подросткам и для занятий спортом.',
  },
  strap: {
    sr: 'U kompletu je podesiva elastična traka: čvrsto drži naočare na glavi, pa ne spadaju tokom igre i trčanja.',
    hu: 'A csomagban állítható gumiszalag található: szorosan a fejen tartja a szemüveget, így játék és futás közben sem esik le.',
    en: 'An adjustable elastic strap is included: it holds the glasses firmly on the head, so they stay on during play and running.',
    ru: 'В комплекте регулируемая резинка: она плотно держит очки на голове, и они не слетают во время игр и бега.',
  },
  stoppers: {
    sr: 'U kompletu su stoperi za drške: drže naočare iza ušiju, pa ne klize.',
    hu: 'A csomagban szárstopperek találhatók: a fül mögött rögzítik a szemüveget, így nem csúszik le.',
    en: 'Temple stoppers are included: they hold the glasses behind the ears so they don\'t slip.',
    ru: 'В комплекте стопперы на заушники: они фиксируют очки за ушами, и очки не сползают.',
  },
};

// ── Tehnički uvod (2026-12-03): materijal i veličina, isti tekstovi kao na sajtu (optika-ginter/_izvor/opisi_okvira.py) ──
const DESC_TECH = {
 "G_OPT": {
  "sr": {
   "muski": "muški okvir za naočare",
   "zenski": "ženski okvir za naočare",
   "deciji": "dečiji okvir za naočare",
   "uniseks": "uniseks okvir za naočare"
  },
  "hu": {
   "muski": "férfi szemüvegkeret",
   "zenski": "női szemüvegkeret",
   "deciji": "gyerek szemüvegkeret",
   "uniseks": "uniszex szemüvegkeret"
  },
  "en": {
   "muski": "men's eyeglass frame",
   "zenski": "women's eyeglass frame",
   "deciji": "children's eyeglass frame",
   "uniseks": "unisex eyeglass frame"
  },
  "ru": {
   "muski": "мужская оправа",
   "zenski": "женская оправа",
   "deciji": "детская оправа",
   "uniseks": "оправа унисекс"
  }
 },
 "M_OPT": {
  "sr": {
   "metal": " od metala",
   "plastika": " od plastike",
   "titan": " od titana",
   "kombinovani": " od kombinacije metala i plastike",
   "tr90": " od materijala TR90",
   "rubber": " od gumirane plastike"
  },
  "hu": {
   "metal": " fémből",
   "plastika": " műanyagból",
   "titan": " titánból",
   "kombinovani": " fém és műanyag kombinációjából",
   "tr90": " TR90 anyagból",
   "rubber": " gumírozott műanyagból"
  },
  "en": {
   "metal": " in metal",
   "plastika": " in plastic",
   "titan": " in titanium",
   "kombinovani": " in metal and plastic",
   "tr90": " in TR90",
   "rubber": " in rubberized plastic"
  },
  "ru": {
   "metal": " из металла",
   "plastika": " из пластика",
   "titan": " из титана",
   "kombinovani": " из металла и пластика",
   "tr90": " из TR90",
   "rubber": " из прорезиненного пластика"
  }
 },
 "G_SUN": {
  "sr": {
   "muski": "muške sunčane naočare",
   "zenski": "ženske sunčane naočare",
   "deciji": "dečije sunčane naočare",
   "uniseks": "uniseks sunčane naočare"
  },
  "hu": {
   "muski": "férfi napszemüveg",
   "zenski": "női napszemüveg",
   "deciji": "gyerek napszemüveg",
   "uniseks": "uniszex napszemüveg"
  },
  "en": {
   "muski": "men's sunglasses",
   "zenski": "women's sunglasses",
   "deciji": "children's sunglasses",
   "uniseks": "unisex sunglasses"
  },
  "ru": {
   "muski": "мужские солнцезащитные очки",
   "zenski": "женские солнцезащитные очки",
   "deciji": "детские солнцезащитные очки",
   "uniseks": "солнцезащитные очки унисекс"
  }
 },
 "M_SUN": {
  "sr": {
   "metal": ", metalni okvir",
   "plastika": ", plastični okvir",
   "titan": ", okvir od titana",
   "kombinovani": ", kombinovani okvir (metal i plastika)",
   "tr90": ", okvir od TR90",
   "rubber": ", okvir od gumirane plastike"
  },
  "hu": {
   "metal": " fémkerettel",
   "plastika": " műanyag kerettel",
   "titan": " titánkerettel",
   "kombinovani": " kombinált (fém és műanyag) kerettel",
   "tr90": " TR90 kerettel",
   "rubber": " gumírozott műanyag kerettel"
  },
  "en": {
   "metal": " with a metal frame",
   "plastika": " with a plastic frame",
   "titan": " with a titanium frame",
   "kombinovani": " with a metal-and-plastic frame",
   "tr90": " with a TR90 frame",
   "rubber": " with a rubberized plastic frame"
  },
  "ru": {
   "metal": " в металлической оправе",
   "plastika": " в пластиковой оправе",
   "titan": " в титановой оправе",
   "kombinovani": " в комбинированной оправе (металл и пластик)",
   "tr90": " в оправе из TR90",
   "rubber": " в прорезиненной оправе"
  }
 },
 "DASH": {
  "sr": " — ",
  "hu": " – ",
  "en": " — ",
  "ru": " — "
 },
 "MAT": {
  "titan": {
   "sr": "Titan je znatno lakši od čelika pri sličnoj čvrstoći i ne korodira od znoja. Okvir ima veliku rezervu čvrstoće, dugo zadržava oblik i hipoalergen je, pa odgovara i osetljivoj koži.",
   "hu": "A titán hasonló szilárdság mellett jóval könnyebb az acélnál, és az izzadság sem korrodálja. A keret nagy szilárdsági tartalékkal bír, sokáig megtartja a formáját, és hipoallergén, így érzékeny bőrre is alkalmas.",
   "en": "Titanium is much lighter than steel at similar strength and does not corrode from sweat. The frame has a large strength margin, keeps its shape for a long time and is hypoallergenic, so it also suits sensitive skin.",
   "ru": "Титан заметно легче стали при сопоставимой прочности и не корродирует от пота. У оправы большой запас прочности, она долго держит форму и гипоаллергенна — подходит и для чувствительной кожи."
  },
  "metal": {
   "sr": "Metalni okvir ima tanak profil i malu težinu. Most i drške se mogu precizno podesiti prema obliku lica i nosa.",
   "hu": "A fémkeret vékony profilú és könnyű. A híd és a szárak pontosan az arc és az orr formájához igazíthatók.",
   "en": "The metal frame has a slim profile and low weight. The bridge and temples can be adjusted precisely to the shape of the face and nose.",
   "ru": "Металлическая оправа с тонким профилем и небольшим весом. Переносицу и заушники можно точно подогнать по форме лица и носа."
  },
  "plastika": {
   "sr": "Plastični okvir je stabilan i dobro podnosi svakodnevno nošenje. Deblji obod skriva ivicu stakla, što je prednost kod jače dioptrije.",
   "hu": "A műanyag keret stabil, és jól bírja a mindennapi viselést. A vastagabb keretperem elrejti a lencse szélét, ami erősebb dioptriánál előny.",
   "en": "The plastic frame is stable and stands up well to everyday wear. The thicker rim hides the lens edge, an advantage with stronger prescriptions.",
   "ru": "Пластиковая оправа устойчива и хорошо переносит ежедневную носку. Более толстый ободок скрывает край линзы — это плюс при высоких диоптриях."
  },
  "kombinovani": {
   "sr": "Plastični delovi daju okviru stabilnost i skrivaju ivicu stakla, a metalni smanjuju težinu.",
   "hu": "A műanyag részek stabilitást adnak a keretnek és elrejtik a lencse szélét, a fém részek csökkentik a súlyt.",
   "en": "The plastic parts give the frame stability and hide the lens edge, while the metal parts reduce the weight.",
   "ru": "Пластиковые элементы придают оправе устойчивость и скрывают край линзы, металлические снижают вес."
  },
  "tr90": {
   "sr": "TR90 je elastičan termoplastični materijal: okvir je lagan, savija se bez lomljenja i vraća u prvobitni oblik.",
   "hu": "A TR90 rugalmas, hőre lágyuló anyag: a keret könnyű, törés nélkül hajlik, és visszanyeri eredeti formáját.",
   "en": "TR90 is a flexible thermoplastic: the frame is light, bends without breaking and returns to its original shape.",
   "ru": "TR90 — эластичный термопластик: оправа лёгкая, гнётся без поломки и возвращается к исходной форме."
  }
 },
 "MAT_SUN": {
  "metal": {
   "sr": "Metalni okvir je tanak i lagan.",
   "hu": "A fémkeret vékony és könnyű.",
   "en": "The metal frame is slim and light.",
   "ru": "Металлическая оправа тонкая и лёгкая."
  },
  "plastika": {
   "sr": "Plastični okvir je stabilan i dobro podnosi svakodnevno nošenje.",
   "hu": "A műanyag keret stabil, és jól bírja a mindennapi viselést.",
   "en": "The plastic frame is stable and stands up well to everyday wear.",
   "ru": "Пластиковая оправа устойчива и хорошо переносит ежедневную носку."
  }
 },
 "SIZE": {
  "sr": {
   "t": "Veličina {a}-{b}-{c}: širina stakla {a} mm odgovara {f} licu.",
   "f": {
    "n": "užem",
    "m": "srednjem",
    "w": "širem"
   },
   "p": "Veličina {a}-{b}-{c}."
  },
  "hu": {
   "t": "Méret: {a}-{b}-{c}; a {a} mm-es lencseszélesség {f} archoz illik.",
   "f": {
    "n": "keskenyebb",
    "m": "közepes",
    "w": "szélesebb"
   },
   "p": "Méret: {a}-{b}-{c}."
  },
  "en": {
   "t": "Size {a}-{b}-{c}: a {a} mm lens width suits a {f} face.",
   "f": {
    "n": "narrower",
    "m": "medium",
    "w": "wider"
   },
   "p": "Size {a}-{b}-{c}."
  },
  "ru": {
   "t": "Размер {a}-{b}-{c}: ширина линзы {a} мм подходит для {f} лица.",
   "f": {
    "n": "узкого",
    "m": "среднего",
    "w": "широкого"
   },
   "p": "Размер {a}-{b}-{c}."
  }
 },
 "SMALL": {
  "sr": "Manja širina stakla je prednost kod jače minus dioptrije: ivice stakla ostaju tanje.",
  "hu": "A kisebb lencseszélesség erős mínusz dioptriánál előny: a lencse széle vékonyabb marad.",
  "en": "A smaller lens width helps with strong minus prescriptions: the lens edges stay thinner.",
  "ru": "Небольшая ширина линзы — плюс при высокой миопии: края линз остаются тоньше."
 },
 "BIG": {
  "sr": "Kod jače dioptrije za ovu širinu preporučujemo stanjena stakla (indeks 1,67 ili veći).",
  "hu": "Erősebb dioptriánál ehhez a szélességhez vékonyított lencsét javaslunk (1,67-es vagy nagyobb törésmutató).",
  "en": "With a stronger prescription we recommend thinned lenses (index 1.67 or higher) for this width.",
  "ru": "При высоких диоптриях для такой ширины рекомендуем утончённые линзы (индекс 1,67 и выше)."
 },
 "BR": {
  "sr": {
   "n": "Most od {b} mm je uži, za uži koren nosa.",
   "w": "Most od {b} mm je širi, za širi koren nosa."
  },
  "hu": {
   "n": "A {b} mm-es híd keskenyebb, keskenyebb orrnyereghez való.",
   "w": "A {b} mm-es híd szélesebb, szélesebb orrnyereghez való."
  },
  "en": {
   "n": "The {b} mm bridge is narrow, for a narrower nose bridge.",
   "w": "The {b} mm bridge is wide, for a wider nose bridge."
  },
  "ru": {
   "n": "Мост {b} мм узкий — для узкой переносицы.",
   "w": "Мост {b} мм широкий — для широкой переносицы."
  }
 },
 "TEMPLE": {
  "sr": "Drške od {c} mm su duže od standardnih.",
  "hu": "A {c} mm-es szárak a szokásosnál hosszabbak.",
  "en": "The {c} mm temples are longer than standard.",
  "ru": "Заушники {c} мм длиннее стандартных."
 }
};

function descBrandName(b) {
  const t = (b || '').trim();
  const fixed = { 'INVU': 'INVU', 'AZ': 'AZ', 'AZ KIDS': 'AZ Kids', 'NATUWE&CO': 'Natuwe&Co', 'DSQUARED2': 'Dsquared2' };
  if (fixed[t.toUpperCase()]) return fixed[t.toUpperCase()];
  if (t !== t.toUpperCase()) return t; // već napisano kako treba
  return t.split(' ').map(w => w.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join('-')).join(' ');
}

function descMatKey(m) {
  m = (m || '').trim().toLowerCase();
  if (m === 'titan' || m === 'titanium') return 'titan';
  if (m.startsWith('gumiran')) return 'rubber';
  if (m === 'tr90') return 'tr90';
  if (m === 'acetat') return 'plastika';
  return ['metal', 'plastika', 'kombinovani'].includes(m) ? m : null;
}

function buildTechIntro(d, lang) {
  const T = DESC_TECH, sun = d.category === 'suncani', g = d.gender || 'uniseks', mk = descMatKey(d.material);
  const name = `${descBrandName(d.brand)} ${d.model || ''}`.trim();
  const parts = [name + T.DASH[lang] + T[sun ? 'G_SUN' : 'G_OPT'][lang][g]
    + (mk && mk !== 'rubber' ? T[sun ? 'M_SUN' : 'M_OPT'][lang][mk] : '') + '.'];
  if (mk && mk !== 'rubber') parts.push(sun && T.MAT_SUN[mk] ? T.MAT_SUN[mk][lang] : T.MAT[mk][lang]);
  const m = (d.size || '').match(/^\s*(\d{2})\s*[-–]\s*(\d{2})\s*[-–]\s*(\d{3})\s*$/);
  if (m) {
    const [a, b, c] = [+m[1], +m[2], +m[3]], S = T.SIZE[lang];
    const fill = s => s.replace(/\{a\}/g, a).replace(/\{b\}/g, b).replace(/\{c\}/g, c);
    if (g === 'deciji') parts.push(fill(S.p));
    else parts.push(fill(S.t).replace('{f}', S.f[a <= 49 ? 'n' : a >= 55 ? 'w' : 'm']));
    if (!sun && g !== 'deciji' && a <= 50) parts.push(T.SMALL[lang]);
    if (!sun && a >= 56) parts.push(T.BIG[lang]);
    if (b <= 15) parts.push(fill(T.BR[lang].n)); else if (b >= 21) parts.push(fill(T.BR[lang].w));
    if (c >= 150) parts.push(fill(T.TEMPLE[lang]));
  }
  return parts.join(' ');
}

function buildFrameDescription(d, lang) {
  const name = `${d.brand} ${d.model}`.trim();
  const isSun = d.category === 'suncani';
  const kids = d.gender === 'deciji';
  const T = DESC_TEXT;
  const parts = [];

  parts.push(buildTechIntro(d, lang));

  if (isSun) {
    const lt = T.lensType[(d.sun_lens_type || '').trim().toLowerCase()];
    if (lt) parts.push(lt[lang]);
    if (d.polarized) parts.push(T.polarized[lang]);
    if (/400|100/.test(d.uv_protection || '')) parts.push(T.uv[lang]);
    const fc = T.filter[String(d.filter_category)];
    if (fc && d.filter_category !== '' && d.filter_category != null) parts.push(fc[lang]);
  }

  if (/gumiran/i.test(d.material || '')) parts.push(T.rubber[lang]);
  if (d.is_antivandal) parts.push(T.antivandal[lang]);
  if (d.has_clip_on) parts.push(T.clip[lang]);
  if (d.has_strap) parts.push(T.strap[lang]);
  if (d.has_stoppers) parts.push(T.stoppers[lang]);
  return parts.join(' ');
}

function generateFrameDescriptions() {
  const val = id => document.getElementById(id).value.trim();
  const d = {
    brand: val('frame-form-brand'),
    model: val('frame-form-model'),
    category: val('frame-form-category'),
    gender: val('frame-form-gender'),
    material: val('frame-form-material'),
    color: val('frame-form-color'),
    size: normalizeFrameSize(val('frame-form-size')),
    sun_lens_type: val('frame-form-sun-type'),
    sun_lens_material: val('frame-form-sun-material'),
    uv_protection: val('frame-form-uv'),
    filter_category: val('frame-form-filter'),
    polarized: document.getElementById('frame-form-polarized').checked,
    has_clip_on: document.getElementById('frame-form-clip').checked,
    has_strap: document.getElementById('frame-form-strap').checked,
    has_stoppers: document.getElementById('frame-form-stoppers').checked,
    is_antivandal: document.getElementById('frame-form-antivandal').checked,
  };
  if (!d.brand || !d.model) { toast('Prvo upišite brend i model', true); return; }
  // Ispravi pisanje prema ranije unetim okvirima i upiši nazad u polja.
  const others = (catalogRows || []).filter(x => x.id !== catalogDraftId);
  d.brand = canonicalValue(d.brand, others.map(x => x.brand));
  d.model = canonicalValue(d.model, others.filter(x => (x.brand || '').toLowerCase() === d.brand.toLowerCase()).map(x => x.model));
  document.getElementById('frame-form-brand').value = d.brand;
  document.getElementById('frame-form-model').value = d.model;
  if (d.size === false) {
    document.getElementById('frame-size-error').style.display = '';
    toast('Veličina mora biti u formatu 58-21-145', true);
    return;
  }

  const langs = ['sr', 'hu', 'en', 'ru'];
  const hasText = langs.some(l => val(`frame-form-desc-${l}`));
  if (hasText && !confirm('Postojeći opis na svim jezicima biće zamenjen novim. Nastaviti?')) return;

  langs.forEach(l => { document.getElementById(`frame-form-desc-${l}`).value = buildFrameDescription(d, l); });
  setFrameDescLang(catalogDescLang);
  toast('Opis dodat na 4 jezika — proverite i po potrebi dopunite');
}

// ── Povezivanje sa formom (omotači oko funkcija iz catalog.js) ──
(function wireCatalogSuggestions() {
  const origFill = fillCatalogBrandFilter;
  fillCatalogBrandFilter = function (...args) {
    origFill.apply(this, args);
    refreshFrameSuggestions();
  };

  const origFillForm = fillFrameForm;
  fillFrameForm = function (...args) {
    origFillForm.apply(this, args);
    refreshFrameSuggestions();
  };

  // Pre čuvanja: brend/model/boja/materijal dobijaju isto pisanje kao u ranijim okvirima.
  const origSave = saveFrameForm;
  saveFrameForm = function (e) {
    const el = id => document.getElementById(id);
    const others = (catalogRows || []).filter(x => x.id !== catalogDraftId);
    el('frame-form-brand').value = canonicalValue(el('frame-form-brand').value, others.map(x => x.brand));
    const brand = el('frame-form-brand').value.trim().toLowerCase();
    el('frame-form-model').value = canonicalValue(el('frame-form-model').value,
      others.filter(x => (x.brand || '').trim().toLowerCase() === brand).map(x => x.model));
    el('frame-form-material').value = canonicalValue(el('frame-form-material').value, [...FRAME_MATERIALS, ...others.map(x => x.material)]);
    el('frame-form-color').value = canonicalValue(el('frame-form-color').value, [...FRAME_COLORS_SR, ...others.map(x => x.color)]);
    return origSave.call(this, e);
  };

  initCatalogFormLists = function () { refreshFrameSuggestions(); };
})();
