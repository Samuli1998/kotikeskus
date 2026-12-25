// Kotikeskus › Oma › Makrot: ruokapäiväkirja, viivakoodin/QR-koodin luku, tavoitelaskuri ja liikuntalaskuri.
// Klassinen skripti ennen index.html:n pääskriptiä: täällä vain määritellään (mk-alkuiset nimet), ja sovelluksen apurit
// (el, fill, $, state, commit, withUndo …) luetaan vasta kutsuttaessa.
// Tiedot: state.spaces.oma.macro = { goal, body, addEx, foods: [omat ja skannatut], rec: { reseptiId: arvot }, days: { pvm: { e, x } | { t } } }
// eli käyttäjän omassa dokumentissa, jota perheen muut jäsenet eivät näe.

// ---------- Perusruoat: [nimi, kcal, proteiini, hiilihydraatit, rasva / 100 g, { painot grammoina }, tunnistus reseptin aineksesta] ----------
// Pyöristettyjä keskiarvoja; pakkauksen arvot (skannaus) ovat tarkemmat. Järjestys ratkaisee tunnistuksen: tarkin ensin.
const MK_FOODS = [
  ['Soijarouhe, kuiva', 340, 50, 20, 2, { dl: 40 }, /soijarouh|soijasuikal|soijapala|soijakuutio|tvp/],
  ['Silkkitofu', 55, 6, 2, 3, { pkt: 300, kpl: 300 }, /silkkitofu|pehme\S* tofu/],
  ['Savutofu', 175, 18, 2, 11, { pkt: 200, kpl: 200 }, /savutofu/],
  ['Tofu, kiinteä', 140, 14, 2, 8, { pkt: 270, kpl: 270 }, /tofu/],
  ['Tempeh', 190, 19, 8, 11, { pkt: 200, kpl: 200 }, /tempe/],
  ['Seitan', 150, 25, 7, 2, { pkt: 250, kpl: 250 }, /seitan/],
  ['Nyhtökaura', 180, 30, 8, 4, { pkt: 240 }, /nyhtökaura/],
  ['Härkis', 200, 17, 10, 10, { pkt: 250 }, /härkis|härkäpapu(rouh|valmist)/],
  ['Edamame, kuorittu', 120, 11, 9, 5, { dl: 65 }, /edamame/],
  ['Punaiset linssit, kuiva', 345, 24, 56, 2, { dl: 85 }, /lins/],
  ['Kikherneet, keitetty', 140, 7, 20, 2.5, { dl: 65, tlk: 230, prk: 230, pkt: 230 }, /kikhern/],
  ['Pavut, keitetty', 120, 8, 17, 0.5, { dl: 70, tlk: 240, prk: 240, pkt: 230 }, /kidneypa|mustapap|\bmust\S+ pap|valkoi\S+ pap|\bpapuj|\bpavut/],
  ['Vihreät pavut', 30, 2, 5, 0.2, { dl: 50 }, /vihre\S+ pa[pv]u|haricot/],
  ['Herneet', 80, 5, 12, 0.5, { dl: 60 }, /hern/],
  ['Hummus', 250, 7, 13, 18, { dl: 100 }, /hummus/],
  ['Maapähkinävoi', 610, 25, 14, 50, { dl: 105 }, /maapähkinävoi/],
  ['Tahini', 620, 20, 13, 55, { dl: 100 }, /tahini|seesami(tahn|past)/],
  ['Maapähkinät', 590, 26, 14, 49, { dl: 60 }, /maapähkin/],
  ['Mantelit', 600, 21, 9, 52, { dl: 60 }, /mantel/],
  ['Cashewpähkinät', 580, 18, 27, 46, { dl: 60 }, /cashew/],
  ['Saksanpähkinät', 670, 15, 7, 65, { dl: 45 }, /pähkin/],
  ['Siemenet', 590, 22, 12, 49, { dl: 60 }, /sieme/],
  ['Kookosmaito', 180, 2, 3, 18, { dl: 100, tlk: 400, prk: 400 }, /kookos(maito|kerma)/],
  ['Kaurajuoma', 45, 1, 7, 1.5, { dl: 100, lasi: 200 }, /kaura(juom|maito)/],
  ['Soijajuoma', 40, 3.3, 2, 2, { dl: 100, lasi: 200 }, /soija(juom|maito)|kasvimaito/],
  ['Kaurakerma', 140, 1, 6, 12, { dl: 100, prk: 200 }, /kaura(kerma|valmist|fraiche)|ruoanlaittokerma|kasvikerma|vispi|kerma/],
  ['Soijajogurtti', 55, 4, 3, 2.5, { dl: 100, prk: 400 }, /jogur|soijagurt|kauragurt/],
  ['Majoneesi, vegaaninen', 600, 0.5, 4, 65, { dl: 95 }, /majonee/],
  ['Vegaaninen juusto', 290, 1, 20, 23, { dl: 40, viipale: 10 }, /juusto(?!kumin)|mozzarell|parmesaan/],
  ['Ravintohiiva', 350, 48, 25, 5, { dl: 20 }, /ravintohiiva|oluthiiva/],
  ['Proteiinijauhe, kasvi', 380, 75, 6, 6, { dl: 40, annos: 30 }, /proteiinijauh/],
  ['Riisinuudeli, kuiva', 360, 6, 82, 0.6, { pkt: 250 }, /riisinuudel/],
  ['Riisi, kuiva', 350, 7, 78, 1, { dl: 85 }, /riisi(?!viini|etik|pap)/],
  ['Riisi, keitetty', 130, 2.5, 28, 0.3, { dl: 70 }],
  ['Vehnänuudeli, kuiva', 355, 12, 71, 2, { pkt: 250, kpl: 80 }, /nuudel/],
  ['Pasta, kuiva', 355, 12, 71, 1.8, { dl: 35, pkt: 400 }, /pasta\b|pastaa|makaron|spaget|lasagnelev|penne|tagliat/],
  ['Pasta, keitetty', 155, 5.5, 30, 0.9, { dl: 60 }],
  ['Kvinoa, kuiva', 370, 14, 62, 6, { dl: 75 }, /kvinoa|quinoa/],
  ['Kuskus, kuiva', 360, 12, 72, 1.5, { dl: 75 }, /kuskus|bulgur/],
  ['Kaurahiutaleet', 370, 13, 58, 7, { dl: 35 }, /kaurahiutal/],
  ['Vehnäjauho', 345, 11, 70, 1.8, { dl: 65 }, /(?<!korppu)jauho/],
  ['Korppujauho', 370, 11, 73, 4, { dl: 55 }, /korppujauh|panko/],
  ['Maissitärkkelys', 350, 0, 86, 0, { dl: 60 }, /tärkkelys|maizena/],
  ['Ruisleipä', 220, 8, 39, 1.5, { kpl: 35, viipale: 35 }, /ruisleip/],
  ['Täysjyväleipä', 250, 9, 41, 4, { kpl: 35, viipale: 35 }, /leip|toast|patonk/],
  ['Sämpylä', 270, 9, 48, 4, { kpl: 65 }, /sämpyl|bagel/],
  ['Tortilla', 300, 8, 50, 7, { kpl: 60 }, /tortill/],
  ['Lehtitaikina', 380, 5, 35, 24, { pkt: 500 }, /taikina/],
  ['Peruna', 77, 2, 16, 0.1, { kpl: 90 }, /perun/],
  ['Bataatti', 86, 1.6, 18, 0.1, { kpl: 250 }, /bataat/],
  ['Porkkana', 38, 0.6, 7, 0.2, { kpl: 80 }, /porkkan/],
  ['Valkosipuli', 140, 6, 28, 0.5, { kpl: 4 }, /valkosipul/],
  ['Kevätsipuli', 30, 1.8, 5, 0.2, { kpl: 15 }, /kevätsipul/],
  ['Sipuli', 37, 1.1, 7, 0.1, { kpl: 90 }, /sipul/],
  ['Tomaattimurska', 28, 1.3, 4.5, 0.2, { dl: 100, tlk: 400, prk: 400 }, /tomaattimursk|passata|tomaattisos/],
  ['Tomaattipyree', 95, 4.5, 17, 0.5, { dl: 105, prk: 140 }, /tomaattipyre/],
  ['Tomaatti', 21, 0.8, 3.5, 0.3, { kpl: 90 }, /tomaat/],
  ['Kurkku', 12, 0.7, 1.7, 0.1, { kpl: 330 }, /kurk(ku|un|kua)\b/],
  ['Paprika', 30, 1, 5, 0.3, { kpl: 150 }, /paprika(?!jauh)/],
  ['Parsakaali', 35, 3.5, 3, 0.4, { kpl: 300 }, /parsakaal/],
  ['Kukkakaali', 25, 2, 3, 0.2, { kpl: 600 }, /kukkakaal/],
  ['Kaali', 27, 1.3, 4.5, 0.2, { kpl: 900 }, /kaal|pak choi/],
  ['Pinaatti', 23, 2.8, 1, 0.5, { dl: 15, pkt: 150 }, /pinaat/],
  ['Kesäkurpitsa', 17, 1.2, 2, 0.3, { kpl: 250 }, /kesäkurpits/],
  ['Sienet', 25, 2.5, 1.5, 0.4, { dl: 30, kpl: 15, rs: 200 }, /sien|kantarel|herkkusien|siitake/],
  ['Salaatti', 15, 1.2, 1.5, 0.2, { kpl: 120, pkt: 100, dl: 10 }, /salaat|rucola/],
  ['Maissi', 90, 3, 17, 1.2, { dl: 65, tlk: 250, prk: 250 }, /maissi/],
  ['Avokado', 190, 2, 2, 19, { kpl: 140 }, /avokad/],
  ['Kimchi', 20, 1.5, 2, 0.4, { dl: 60 }, /kimchi|hapankaal/],
  ['Banaani', 90, 1.1, 20, 0.3, { kpl: 120 }, /banaan/],
  ['Omena', 48, 0.3, 10.5, 0.2, { kpl: 150 }, /(^|\s)omen/],
  ['Päärynä', 50, 0.4, 11, 0.2, { kpl: 160 }, /pääryn/],
  ['Appelsiini', 47, 0.9, 9, 0.2, { kpl: 160 }, /appelsiin/],
  ['Marjat', 45, 0.8, 8, 0.6, { dl: 55, pkt: 200 }, /mustik|vadelm|mansik|marja/],
  ['Taateli', 290, 2.3, 68, 0.3, { kpl: 8 }, /taatel|rusin/],
  ['Kookoshiutaleet', 650, 6, 7, 64, { dl: 30 }, /kookoshiutal|kookoslastu/],
  ['Oliivit', 145, 1, 1, 15, { dl: 60, prk: 150 }, /oliivi(?!öljy)/],
  ['Öljy', 884, 0, 0, 100, { dl: 92 }, /öljy/, 1],
  ['Margariini', 540, 0.2, 0.5, 60, { dl: 95 }, /margariin|kasvirasva|(^|\s)voita?\b/],
  ['Sokeri', 400, 0, 100, 0, { dl: 85 }, /sokeri/],
  ['Siirappi', 300, 0, 75, 0, { dl: 135 }, /siirap|hunaj|agave/],
  ['Tumma suklaa', 560, 8, 38, 40, { pala: 10, kpl: 10 }, /suklaa/],
  ['Soijakastike', 60, 8, 6, 0, { dl: 115 }, /soijakastik|tamari|soijaa\b/],
  ['Miso', 190, 12, 25, 6, { dl: 110 }, /miso/],
  ['Chilitahna', 130, 5, 18, 3, { dl: 110 }, /gochujang|doubanjiang|chilitahn|curry\s?-?\s?tahn|harissa/, 1],
  ['Ketsuppi', 100, 1.2, 23, 0.2, { dl: 110 }, /ketsup|bbq|sriracha/],
  ['Pesto', 400, 4, 6, 40, { dl: 100, prk: 135 }, /pesto/, 1],
  ['Maissilastut', 490, 7, 60, 24, { pkt: 200, dl: 15 }, /maissilastu|nacho|tortillalastu/, 1],
  ['Aurinkokuivattu tomaatti', 210, 5, 20, 12, { kpl: 8, dl: 60 }, /aurinkokuiv/, 1],
  ['Suolakurkku', 20, 0.6, 3.5, 0.2, { kpl: 60 }, /suolakurk|maustekurk/, 1],
  ['Juurekset', 45, 1.2, 9, 0.2, { kpl: 120 }, /juuripersilj|juures|juureks|lanttu|palsternak|selleri|punajuur|juurikas/, 1],
  ['Vihannessekoitus', 40, 2, 6, 0.3, { ps: 300, pkt: 300 }, /wok\S*sekoit|vihannessekoit|wokkivihann/, 1],
  ['Kahvi', 2, 0.2, 0.3, 0, { dl: 100, kuppi: 200 }],
  ['Olut', 42, 0.4, 3, 0, { dl: 100, tlk: 330 }, /olut/],
  ['Viini', 80, 0.1, 2, 0, { dl: 100, lasi: 120 }, /viini(?!etik)/],
  ['Kananmuna', 145, 12.5, 0.5, 10.5, { kpl: 58 }, /\bmun(a|aa|ia|at)?\b|kananmun/],
  ['Lohi', 200, 20, 0, 13, {}, /\bloh/],
  ['Kana, fileesuikale', 110, 23, 0, 2, {}, /kana|broiler/],
  ['Jauheliha, nauta', 200, 19, 0, 14, {}, /jauheliha|nauta/],
  ['Rahka, maito', 60, 11, 4, 0.2, { dl: 100, prk: 250 }, /rahka/],
  ['Maito, kevyt', 45, 3.3, 4.8, 1.5, { dl: 100, lasi: 200 }, /maito/],
];
// Nämä eivät muuta annoksen makroja käytännössä: ei lasketa eikä ilmoiteta puuttuviksi
const MK_IGNORE = /suola|pippur|vettä|\bvesi|liemi|lient|kuutio|mauste|kumina|kurkuma|korianter|kaneli|basilik|oregano|timjami|rosmarii|persilj|tilli|minttu|ruohosip|yrtti|yrtte|inkivääri|galang|chili|etikka|sitruun|lime|sinap|sooda|leivinjauh|hiiva|vanilj|laakerin|paprikajauh|garam|curry\w*|kardemum\w*|neilik\w*|jauhe|tähtianis|muskot|sumak|gochugaru|tamarin|ruukku|koristel/;

// ---------- Liikunta: [ryhmä, nimi, MET]. Arvot: Compendium of Physical Activities (pyöristetty) ----------
const MK_SPORT = [
  ['Kävely, rauhallinen', 3], ['Kävely, reipas', 4.3], ['Koiran ulkoilutus', 3], ['Juoksu, hölkkä 8 km/h', 8.3], ['Juoksu 10 km/h', 9.8], ['Juoksu 12 km/h', 11.5],
  ['Kuntosali, kevyt', 3.5], ['Kuntosali, raskas', 6], ['Kotijumppa', 3.8], ['Kiertoharjoittelu, HIIT', 8], ['Jooga, venyttely', 2.5], ['Pilates', 3],
  ['Pyöräily, rauhallinen', 5.8], ['Pyöräily, reipas', 8], ['Kuntopyörä', 6.8], ['Crosstrainer', 5], ['Soutulaite', 7], ['Uinti, rauhallinen', 5.8], ['Uinti, reipas', 9.8],
  ['Hiihto', 9], ['Luistelu', 7], ['Vaellus', 6], ['Portaiden nousu', 4], ['Salibandy', 8], ['Jalkapallo', 7], ['Koripallo', 6.5], ['Sulkapallo', 5.5], ['Tennis', 7.3], ['Padel', 6], ['Tanssi', 5],
  ['Pihatyöt', 3.8], ['Siivous', 3.3], ['Lumityöt', 5.3],
];
const MK_MEALS = [['aamu', 'Aamupala'], ['lounas', 'Lounas'], ['iltar', 'Päivällinen'], ['vali', 'Välipala']];
const MK_ACT = [['1.35', 'Istumatyö'], ['1.5', 'Seison ja kävelen'], ['1.7', 'Fyysinen työ']];
const MK_AIM = [['-15', 'Laihdutus'], ['0', 'Ylläpito'], ['10', 'Kasvatus']];
const MK_KEEP = 120;   // päivää yksityiskohtia; vanhemmista jää päivän summa (dokumentin koko pysyy pienenä)

// ---------- laskenta ----------
const mkR = (v, d = 0) => { const k = 10 ** d; return Math.round((Number(v) || 0) * k) / k; };
const mkF = (v, d = 0) => mkR(v, d).toLocaleString('fi-FI', { maximumFractionDigits: d });
// Käyttäjän luku: "12,5" → 12.5; tyhjä, negatiivinen tai teksti → null
const mkNum = (t) => { const s = String(t ?? '').replace(/\s/g, '').replace(',', '.'); return /^\d+(\.\d+)?$|^\.\d+$/.test(s) ? Number(s) : null; };
const mkSum = (l) => l.reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
// Rivin arvot: b = arvot / 100 g tai / annos
const mkCalc = (b, q, u) => { const m = u === 'annos' ? q : q / 100; return { k: b.k * m, p: b.p * m, c: b.c * m, f: b.f * m }; };
const mkTot = (e) => mkCalc(e.b, e.q, e.u);
// Kulutus liikunnasta ilman lepokulutusta (MET − 1), koska päivän tavoite sisältää jo levon
const mkBurn = (met, kg, min) => Math.max(0, met - 1) * kg * (min / 60);
// Tavoite: Mifflin–St Jeor × arjen aktiivisuus ± tavoite; ei koskaan alle perusaineenvaihdunnan
function mkGoalCalc({ w, h, a, s, act, aim, pk }) {
  const bmr = 10 * w + 6.25 * h - 5 * a + (s === 'm' ? 5 : s === 'n' ? -161 : -78);
  const k = Math.max(bmr, bmr * Number(act) * (1 + Number(aim) / 100)), p = w * pk, f = (k * 0.3) / 9;
  return { bmr: mkR(bmr), k: Math.round(k / 10) * 10, p: mkR(p), f: mkR(f), c: Math.max(0, mkR((k - p * 4 - f * 9) / 4)) };
}
// EAN/UPC-tarkistusnumero
function mkGtinOk(d) {
  if (!/^(\d{8}|\d{12,14})$/.test(d)) return false;
  const a = d.split('').map(Number), chk = a.pop();
  return (10 - (a.reverse().reduce((s, x, i) => s + x * (i % 2 ? 1 : 3), 0) % 10)) % 10 === chk;
}
// Koodin sisällöstä tuotetunnus: viivakoodi, GS1-QR (https://…/01/0641…) tai GS1-merkkijono (01)0641…; muuten null
function mkGtin(text) {
  const t = String(text || '').trim();
  const c = [/^\d+$/.test(t) ? t : null, (t.match(/\/(?:01|gtin)\/(\d{8,14})(?=[/?#]|$)/i) || [])[1], (t.match(/^(?:\]\w\d)?\x1d?\(?01\)?(\d{14})/) || [])[1], (t.match(/[?&](?:gtin|ean)=(\d{8,14})\b/i) || [])[1]].find((x) => x && mkGtinOk(x));
  if (!c) return null;
  if (c.length === 14 && c[0] === '0') return c.slice(1);
  return c.length === 12 ? '0' + c : c;
}
const mkLocalCode = (c) => c.length === 13 && c[0] === '2';   // kaupan oma vaakatarra (irtomyynti): ei tuotetietoja
// Reseptin annoksen arvio aineksista. Palauttaa arvot / annos ja ainekset, joita ei voitu laskea.
const MK_UNIT = { g: 1, kg: 1000, ml: 0.01, cl: 0.1, dl: 1, l: 10, rkl: 0.15, tl: 0.05 };
function mkIngGrams(i, w) {
  const u = (i.unit || '').replace(/^viipaletta$/, 'viipale').replace(/^annosta$/, 'annos'), q = Number(i.qty);
  if (!q) return null;
  if (u === 'g' || u === 'kg') return q * MK_UNIT[u];
  if (MK_UNIT[u]) return q * MK_UNIT[u] * (w.dl || 100);
  const par = String(i.name).match(/(\d+(?:[.,]\d+)?)\s*(g|kg|dl|ml)\b/i);   // "1 pkt tofua (270 g)", "1 prk kaurakermaa (2,5 dl)"
  if (par) { const v = q * Number(par[1].replace(',', '.')), pu = par[2].toLowerCase(); return v * MK_UNIT[pu] * (pu === 'dl' || pu === 'ml' ? w.dl || 100 : 1); }
  const g = u ? w[u] || (u === 'tlk' ? w.prk : 0) : w.kpl;
  return g ? q * g : null;
}
// Tunnistus ilman sulkeita ja ensimmäisestä vaihtoehdosta ("öljyä tai voita (2 rkl)" → öljy); kypsä riisi tai nuudeli on noin 2,6 × kuivapaino
const mkPlain = (name) => String(name).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
function mkFindFood(name) {
  const n = mkPlain(name).toLowerCase(), hit = (t) => MK_FOODS.find((f) => f[7] && f[6].test(t)) || MK_FOODS.find((f) => f[6] && f[6].test(t));
  const f = hit(n.split(/\s(?:tai|ja\/tai)\s/)[0]) || hit(n);
  return f && / kuiva$|, kuiva$/.test(f[0]) && /riisi|nuudel|pasta/i.test(f[0]) && /kypsä|keitet|valmi/.test(n) ? [f[0], ...f.slice(1, 5).map((v) => v / 2.6), { ...f[5], dl: 70 }] : f;
}
function mkRecipe(r) {
  const own = (mkData().rec || {})[r.id];
  if (own) return { b: own, own: true, miss: [] };
  const miss = [], parts = [];
  (r.ingredients || []).forEach((i) => {
    const f = mkFindFood(i.name), g = f ? mkIngGrams(i, f[5]) : null;
    if (g != null) parts.push(mkCalc({ k: f[1], p: f[2], c: f[3], f: f[4] }, g, 'g'));
    else if (!MK_IGNORE.test(mkPlain(i.name).toLowerCase()) && mkPlain(i.name)) miss.push(mkPlain(i.name));
  });
  const s = mkSum(parts), n = Number(r.servings) || 1;
  return { b: { k: mkR(s.k / n), p: mkR(s.p / n, 1), c: mkR(s.c / n, 1), f: mkR(s.f / n, 1) }, own: false, miss };
}

// ---------- tiedot ----------
const mkData = () => state.spaces.oma.macro || {};                 // lukeminen ei muuta dokumenttia
const mkEdit = () => { const m = (state.spaces.oma.macro ||= {}); m.days ||= {}; m.foods ||= []; return m; };
const mkDay = (d) => { const x = (mkData().days || {})[d] || {}; return { e: x.e || [], x: x.x || [], t: x.t || null }; };
const mkDayEdit = (d) => { const o = (mkEdit().days[d] ||= {}); if (o.t && !o.e) { o.e = []; o.x = []; } o.e ||= []; o.x ||= []; return o; };
function mkDayTotals(d) {
  const { e, x, t } = mkDay(d), s = mkSum([...e.map(mkTot), ...(t ? [t] : [])]);
  return { ...s, ex: x.reduce((a, y) => a + y.k, 0) + (t ? t.x || 0 : 0), min: x.reduce((a, y) => a + (y.min || 0), 0) + (t ? t.min || 0 : 0), any: !!(e.length || x.length || t) };
}
function mkPrune() {
  const days = mkEdit().days, lim = addDays(today(), -MK_KEEP);
  Object.keys(days).forEach((d) => {
    const o = days[d];
    if (!(o.e || []).length && !(o.x || []).length && !o.t) { delete days[d]; return; }
    if (d >= lim || !o.e) return;
    const s = mkDayTotals(d); days[d] = { t: { k: mkR(s.k), p: mkR(s.p), c: mkR(s.c), f: mkR(s.f), x: mkR(s.ex), min: mkR(s.min) } };
  });
}
const mkBudget = (d) => { const g = mkData().goal; return g ? g.k + (mkData().addEx === false ? 0 : mkDayTotals(d).ex) : 0; };
const mkMealNow = () => { const h = new Date().getHours(); return h < 10 ? 'aamu' : h < 14 ? 'lounas' : h >= 16 && h < 20 ? 'iltar' : 'vali'; };
const mkDate = () => ui.macDay || today();
// Oma ruoka talteen (sama koodi tai nimi korvataan), viimeksi käytetty ensin
function mkRemember(fd) {
  const m = mkEdit(), same = (x) => (fd.code ? x.code === fd.code : !x.code && x.n.toLowerCase() === fd.n.toLowerCase());
  const old = m.foods.find(same);
  m.foods = [{ id: old ? old.id : uid().slice(0, 8), n: fd.n, b: fd.b, u: fd.u, ...(fd.code ? { code: fd.code } : {}), ...(fd.sg ? { sg: fd.sg, ...(fd.sn ? { sn: fd.sn } : {}) } : {}) }, ...m.foods.filter((x) => !same(x))].slice(0, 300);
}

// ---------- ikkunat ----------
let mkCam = null;   // auki oleva kamera; suljetaan aina, kun ikkuna sulkeutuu tai sisältö vaihtuu
function mkStop() { const c = mkCam; mkCam = null; if (c) { c.off = true; clearTimeout(c.t); if (c.stream) c.stream.getTracks().forEach((t) => t.stop()); } }
function mkDlg(...kids) {
  mkStop();
  fill($('xBody'), ...kids);
  if (!$('xDlg').open) { openXForm(); $('xDlg').addEventListener('close', mkStop, { once: true }); }
  $('xDlg').dataset.form = '1'; $('xDlg').scrollTop = 0;
}
const mkClose = () => $('xDlg').close();
const mkBtn = (txt, onclick, cls = '') => el('button', { type: 'button', class: `btn ${cls}`.trim(), onclick }, txt);
const mkIn = (label, value, attrs = {}) => el('input', { type: 'text', inputmode: 'decimal', maxlength: 7, value: value == null ? '' : String(value).replace('.', ','), 'aria-label': label, ...attrs });
const mkChips = (label, opts, cur, onpick) => {
  const box = el('div', { class: 'cs', role: 'group', 'aria-label': label });
  const draw = () => box.replaceChildren(...opts.map(([k, n]) => el('button', { type: 'button', class: 'cs-chip', 'aria-pressed': String(k === cur), onclick: () => { cur = k; draw(); onpick(k); } }, n)));
  draw(); return box;
};
const mkLine = (v) => `${mkF(v.k)} kcal · P ${mkF(v.p)} g · H ${mkF(v.c)} g · R ${mkF(v.f)} g`;

// Ruoan valinta: haku omista, resepteistä ja perusruoista
function openMkFood(meal) {
  const q = el('input', { type: 'text', id: 'mkSearch', maxlength: 60, placeholder: 'Hae ruokaa, esim. tofu', 'aria-label': 'Hae ruokaa' });
  const list = el('div', { class: 'mk-list' });
  const row = (n, sub, go) => el('button', { type: 'button', class: 'mealbtn', onclick: go }, n, el('small', {}, sub));
  const per = (f) => `${mkF(f.b.k)} kcal ja ${mkF(f.b.p)} g proteiinia / ${f.u === 'annos' ? 'annos' : '100 g'}`;
  const draw = () => {
    const t = q.value.trim().toLowerCase(), hit = (n) => !t || n.toLowerCase().includes(t);
    const own = (mkData().foods || []).filter((f) => hit(f.n)).slice(0, t ? 20 : 8);
    const rec = (state.spaces.perhe.recipes || []).filter((r) => r.folder !== 'Vinkit' && (r.ingredients || []).length && hit(r.name)).sort((a, b) => a.name.localeCompare(b.name, 'fi')).slice(0, t ? 12 : 5);
    const base = MK_FOODS.filter((f) => hit(f[0])).slice(0, t ? 20 : 8);
    fill(list,
      own.length ? [el('div', { class: 'kicker' }, t ? 'Omat ruoat' : 'Viimeksi käytetyt'), own.map((f) => row(f.n, per(f), () => openMkPortion(f, { meal })))].flat() : null,
      rec.length ? [el('div', { class: 'kicker' }, 'Reseptikansiosta'), rec.map((r) => { const m = mkRecipe(r); return row(r.name, `${m.own ? '' : 'arvio '}${mkF(m.b.k)} kcal ja ${mkF(m.b.p)} g proteiinia / annos`, () => openMkRecipe(r, meal)); })].flat() : null,
      base.length ? [el('div', { class: 'kicker' }, 'Perusruoat'), base.map((f) => { const fd = mkBase(f); return row(fd.n, per(fd), () => openMkPortion(fd, { meal })); })].flat() : null,
      !own.length && !rec.length && !base.length ? el('div', { class: 'empty' }, `Ei osumia haulla "${q.value.trim()}". Skannaa tuote tai lisää se itse.`) : null);
  };
  q.addEventListener('input', draw); draw();
  mkDlg(el('h2', {}, 'Lisää ruoka'), q,
    el('div', { class: 'mk-two' }, mkBtn(withIco('camera', 'Skannaa'), () => openMkScan(meal)), mkBtn('+ Oma ruoka', () => openMkOwn({ n: q.value.trim() }, { meal }))),
    list, el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose)));
}
const mkBase = (f) => { const [w] = Object.entries(f[5]).filter(([k]) => ['kpl', 'viipale', 'lasi', 'kuppi', 'annos', 'pala'].includes(k)); return { n: f[0], b: { k: f[1], p: f[2], c: f[3], f: f[4] }, u: 'g', base: true, ...(w ? { sg: w[1], sn: w[0] } : {}) }; };
function openMkRecipe(r, meal) {
  const m = mkRecipe(r);
  openMkPortion({ n: r.name, b: m.b, u: 'annos', rid: r.id }, { meal, note: m.own ? 'Itse tarkistamasi arvot.' : m.miss.length ? `Arvio aineksista. Laskematta jäi: ${m.miss.slice(0, 6).join(', ')}${m.miss.length > 6 ? ` ja ${m.miss.length - 6} muuta` : ''}. Voit korjata arvot itse.` : 'Arvio reseptin aineksista. Voit korjata arvot itse.' });
}
// Määrä ja ateria; o.edit = muokattava rivi
function openMkPortion(fd, o = {}) {
  const day = o.day || mkDate(), ed = o.edit;
  let meal = ed ? ed.m : o.meal || mkMealNow();
  const one = fd.u === 'annos', start = ed ? ed.q : one ? 1 : fd.sg || 100;
  const inp = mkIn(one ? 'Annoksia' : 'Määrä grammoina', start, { id: 'mkQty' });
  const out = el('div', { class: 'mk-out', 'aria-live': 'polite' });
  const draw = () => { const v = mkCalc(fd.b, mkNum(inp.value) || 0, fd.u); fill(out, el('b', {}, `${mkF(v.k)} kcal`), el('span', {}, `proteiini ${mkF(v.p)} g · hiilihydraatit ${mkF(v.c)} g · rasva ${mkF(v.f)} g`)); };
  const set = (v) => { inp.value = String(mkR(v, 1)).replace('.', ','); if (inp._clearErr) inp._clearErr(); draw(); };
  const quick = one ? [[0.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']] : [...(fd.sg ? [[fd.sg, `1 ${fd.sn || 'annos'} (${mkF(fd.sg)} g)`], [fd.sg * 2, `2 (${mkF(fd.sg * 2)} g)`]] : []), [50, '50 g'], [100, '100 g'], [200, '200 g']];
  inp.addEventListener('input', draw); draw();
  const save = () => {
    const q = mkNum(inp.value);
    if (!q) return showErr(inp, 'Anna määrä numerona.');
    if (q > (one ? 20 : 5000)) return showErr(inp, 'Määrä on epätavallisen suuri. Tarkista luku.');
    const v = { n: fd.n, m: meal, q, u: fd.u, b: fd.b, ...(fd.rid ? { rid: fd.rid } : {}), ...(fd.code ? { code: fd.code } : {}) };
    mkClose();
    if (ed) { const cur = mkDayEdit(day).e.find((x) => x.id === ed.id); if (cur) Object.assign(cur, v); commit(); return; }
    withUndo(`${fd.n}: ${mkF(mkTot(v).k)} kcal`, () => { mkDayEdit(day).e.push({ id: uid().slice(0, 8), ...v }); if (!fd.rid) mkRemember(fd); mkPrune(); commit(); }, 'oma');
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
  mkDlg(el('h2', {}, fd.n), o.note ? el('p', { class: 'sub', style: 'margin:0' }, o.note) : null,
    el('label', { class: 'field' }, one ? 'Annoksia' : 'Määrä (g)', inp),
    el('div', { class: 'rep-chips' }, quick.map(([v, n]) => el('button', { type: 'button', class: 'cs-chip', onclick: () => set(v) }, n))),
    out, mkChips('Ateria', MK_MEALS, meal, (k) => { meal = k; }),
    el('button', { type: 'button', class: 'more-btn', onclick: () => openMkOwn({ ...fd, base: false }, { ...o, meal, day }) }, 'Korjaa ravintoarvoja'),
    el('div', { class: 'actions' },
      ed ? mkBtn('Poista', () => { mkClose(); withUndo(`Poistettu: ${ed.n}`, () => { const x = mkDayEdit(day); x.e = x.e.filter((y) => y.id !== ed.id); mkPrune(); commit(); }, 'oma'); }, 'danger') : null,
      mkBtn('Peruuta', mkClose), mkBtn(ed ? 'Tallenna' : 'Lisää', save, 'primary')));
}
// Oma ruoka tai arvojen korjaus; valmistuttuaan jatkuu määrän valintaan
function openMkOwn(fd = {}, o = {}) {
  const b = fd.b || {}, one = fd.u === 'annos';
  let u = one ? 'annos' : 'g';
  const n = el('input', { type: 'text', maxlength: 60, value: fd.n || '', placeholder: 'esim. Proteiinivanukas', 'aria-label': 'Nimi', disabled: !!fd.rid });
  const I = { k: mkIn('Energia kcal', b.k), p: mkIn('Proteiini g', b.p), c: mkIn('Hiilihydraatit g', b.c), f: mkIn('Rasva g', b.f) };
  const sg = mkIn('Yhden annoksen paino g', fd.sg);
  const unit = el('div', { class: 'kicker' }), sgF = el('label', { class: 'field' }, 'Yhden annoksen paino (g, valinnainen)', sg);
  const drawU = () => { unit.textContent = u === 'annos' ? 'Arvot yhdessä annoksessa' : 'Arvot 100 grammassa'; sgF.hidden = u === 'annos'; };
  drawU();
  const warn = el('p', { class: 'msg', role: 'status', hidden: true });
  let warned = false;
  const next = () => {
    if (!n.value.trim()) return showErr(n, 'Anna nimi.');
    const v = {};
    for (const [k, f] of Object.entries(I)) { v[k] = mkNum(f.value); if (v[k] == null) return showErr(f, 'Anna luku, esim. 12,5.'); }
    if (u === 'g' && (v.p + v.c + v.f > 101 || v.k > 902)) return showErr(I.k, 'Sadassa grammassa ei voi olla näin paljon. Tarkista luvut.');
    const est = v.p * 4 + v.c * 4 + v.f * 9;
    if (!warned && Math.abs(est - v.k) > Math.max(40, v.k * 0.3)) { warned = true; warn.hidden = false; warn.textContent = `Makroista laskettuna energiaa olisi noin ${mkF(est)} kcal. Tarkista luvut tai jatka painamalla uudelleen.`; return; }
    const out = { ...fd, n: n.value.trim(), b: v, u, sg: u === 'g' ? mkNum(sg.value) || undefined : undefined };
    if (out.sg !== fd.sg) delete out.sn;
    if (fd.rid) { const m = mkEdit(); (m.rec ||= {})[fd.rid] = v; save(); }
    openMkPortion(out, { ...o, note: '' });
  };
  mkDlg(el('h2', {}, fd.rid || fd.b ? 'Korjaa ravintoarvoja' : 'Oma ruoka'), o.note ? el('p', { class: 'sub', style: 'margin:0' }, o.note) : null,
    el('label', { class: 'field' }, 'Nimi', n), fd.rid || o.edit ? null : mkChips('Arvot ilmoitettu', [['g', '100 grammaa kohti'], ['annos', 'Annosta kohti']], u, (k) => { u = k; drawU(); }), unit,
    el('div', { class: 'mk-four' }, el('label', { class: 'field' }, 'Energia (kcal)', I.k), el('label', { class: 'field' }, 'Proteiini (g)', I.p), el('label', { class: 'field' }, 'Hiilihydraatit (g)', I.c), el('label', { class: 'field' }, 'Rasva (g)', I.f)),
    sgF, warn, el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose), mkBtn('Jatka', next, 'primary')));
}

// ---------- viivakoodi ja QR ----------
let mkZx = null;
// Lukija: selaimen oma, jos se osaa EAN- ja QR-koodit (Android), muuten zxing-wasm (MIT, kansio zxing/, ladataan vasta tarvittaessa)
async function mkReader() {
  try { const ok = 'BarcodeDetector' in window ? await BarcodeDetector.getSupportedFormats() : [];
    if (['ean_13', 'ean_8', 'qr_code'].every((f) => ok.includes(f))) { const d = new BarcodeDetector({ formats: ok.filter((f) => ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code', 'data_matrix'].includes(f)) }); return async (src) => (await d.detect(src)).map((x) => x.rawValue); } } catch {}
  mkZx ||= (async () => {
    if (!window.ZXingWASM) await new Promise((ok, no) => document.head.append(el('script', { src: 'zxing/zxing-reader.js', onload: ok, onerror: () => no(new Error('zxing')) })));
    const r = await fetch('zxing/zxing_reader.wasm'); if (!r.ok) throw new Error('wasm');
    await ZXingWASM.prepareZXingModule({ overrides: { wasmBinary: await r.arrayBuffer() }, fireImmediately: true });
  })();
  try { await mkZx; } catch (e) { mkZx = null; throw e; }
  const cv = document.createElement('canvas');
  return async (src) => {
    const w = src.videoWidth || src.width, h = src.videoHeight || src.height; if (!w) return [];
    const k = Math.min(1, 1600 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, cv.width, cv.height);
    return (await ZXingWASM.readBarcodes(x.getImageData(0, 0, cv.width, cv.height), { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'QRCode', 'DataMatrix'], tryHarder: true, maxNumberOfSymbols: 4 })).filter((c) => c.isValid !== false).map((c) => c.text);
  };
}
function openMkScan(meal) {
  const o = { meal, day: mkDate() };
  const v = el('video', { class: 'mk-video', playsinline: true, muted: true, 'aria-label': 'Kameran kuva' }); v.muted = true;
  const box = el('div', { class: 'mk-cam' }, v, el('span', { class: 'mk-aim', 'aria-hidden': 'true' })), msg = el('p', { class: 'msg', role: 'status', style: 'margin:0' }, 'Avataan kameraa…');
  const code = el('input', { type: 'text', inputmode: 'numeric', maxlength: 14, placeholder: 'esim. 6408430000135', 'aria-label': 'Viivakoodin numerot' });
  const file = el('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, 'aria-label': 'Kuva koodista' });
  const found = (texts) => {
    if (!texts.length) return false;
    const g = texts.map(mkGtin).find(Boolean);
    if (g) { if (navigator.vibrate) navigator.vibrate(60); mkLookup(g, o); return true; }
    msg.textContent = 'Tässä QR-koodissa ei ole tuotetunnusta, vaan esimerkiksi verkkosivun osoite. Skannaa pakkauksen viivakoodi.';
    return false;
  };
  file.addEventListener('change', async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    msg.textContent = 'Luetaan kuvaa…';
    try { const bmp = await createImageBitmap(f), t = await (await mkReader())(bmp); if (!found(t) && !t.length) msg.textContent = 'Kuvasta ei löytynyt koodia. Ota kuva lähempää ja hyvässä valossa, tai kirjoita numerot.'; }
    catch { msg.textContent = 'Kuvan lukeminen ei onnistunut. Kirjoita viivakoodin numerot.'; }
  });
  const byHand = () => { const g = mkGtin(code.value.replace(/\s/g, '')); if (!g) return showErr(code, 'Tarkista numerot: koodissa on 8 tai 13 numeroa.'); mkLookup(g, o); };
  code.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); byHand(); } });
  mkDlg(el('h2', {}, 'Skannaa tuote'), box, msg,
    el('div', { class: 'mk-two' }, mkBtn('Ota kuva koodista', () => file.click()), mkBtn('Lisää käsin', () => openMkOwn({}, o))), file,
    el('div', { class: 'field' }, 'Tai kirjoita viivakoodin numerot', el('div', { class: 'addrow one-line', style: 'margin:0' }, code, mkBtn('Hae', byHand))),
    el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose)));
  const cam = (mkCam = { off: false, stream: null, t: 0 });
  (async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error(), { name: 'NotFoundError' });
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (cam.off) { s.getTracks().forEach((t) => t.stop()); return; }
      cam.stream = s; v.srcObject = s; await v.play();
      const read = await mkReader(); if (cam.off) return;
      msg.textContent = 'Kohdista viivakoodi tai QR-koodi kehykseen.';
      const tick = async () => { if (cam.off) return; let t = []; try { t = await read(v); } catch {} if (cam.off || found(t)) return; cam.t = setTimeout(tick, 180); };
      tick();
    } catch (e) {
      if (cam.off) return;
      mkStop(); box.hidden = true;
      msg.textContent = e.name === 'NotAllowedError' ? 'Kameran käyttö on estetty. Salli kamera selaimen asetuksista, ota kuva tai kirjoita numerot.' : 'Kameraa ei saatu auki. Ota kuva koodista tai kirjoita numerot.';
    }
  })();
}
// Tuotteen arvot: ensin omat (toimii ilman verkkoa), sitten Open Food Facts. Palveluun lähtee vain viivakoodi.
async function mkFetch(code) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=code,product_name,product_name_fi,brands,serving_quantity,nutriments`, { signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('off ' + r.status);
    const p = (await r.json()).product; if (!p) return null;
    const x = p.nutriments || {}, g = (k) => { const v = x[k + '_100g']; return v === '' || v == null || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : mkR(v, 1); };
    const kj = g('energy-kj') ?? g('energy'), brand = String(p.brands || '').split(',')[0].trim();
    const nm = String(p.product_name_fi || p.product_name || '').trim(), sg = Number(p.serving_quantity);
    return { n: (nm && brand && !nm.toLowerCase().includes(brand.toLowerCase()) ? `${nm}, ${brand}` : nm || brand).slice(0, 60), u: 'g', code, b: { k: g('energy-kcal') ?? (kj == null ? null : mkR(kj / 4.184)), p: g('proteins'), c: g('carbohydrates'), f: g('fat') }, ...(sg > 0 && sg < 2000 ? { sg } : {}) };
  } finally { clearTimeout(t); }
}
async function mkLookup(code, o) {
  const own = (mkData().foods || []).find((f) => f.code === code);
  if (own) return openMkPortion(own, o);
  if (mkLocalCode(code)) return openMkOwn({}, { ...o, note: 'Tämä on kaupan oma hintalappu, jossa ei ole ravintoarvoja. Lisää tuote itse.' });
  mkDlg(el('h2', {}, 'Haetaan tuotetta…'), el('p', { class: 'sub', role: 'status', style: 'margin:0' }, `Koodi ${code}`), el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose)));
  const wait = $('xBody').firstChild, live = () => $('xDlg').open && wait.isConnected;   // ikkuna suljettu tai vaihdettu haun aikana → tulos hylätään
  try {
    const p = await mkFetch(code); if (!live()) return;
    if (!p) return openMkOwn({ code }, { ...o, note: 'Tuotetta ei löytynyt. Lisää arvot pakkauksesta, niin koodi tunnistetaan ensi kerralla.' });
    if (!p.n || Object.values(p.b).some((x) => x == null)) return openMkOwn(p, { ...o, note: 'Tuotteen tiedoista puuttuu osa. Täydennä ne pakkauksesta.' });
    openMkPortion(p, { ...o, note: 'Arvot: Open Food Facts, käyttäjien ylläpitämä tietokanta. Vertaa pakkaukseen.' });
  } catch {
    if (!live()) return;
    mkDlg(el('h2', {}, 'Tuotetta ei voitu hakea'), el('p', { class: 'sub', style: 'margin:0' }, 'Verkkoyhteys tai tuotepalvelu ei vastaa. Voit yrittää uudelleen tai lisätä arvot pakkauksesta.'),
      el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose), mkBtn('Lisää käsin', () => openMkOwn({ code }, o)), mkBtn('Yritä uudelleen', () => mkLookup(code, o), 'primary')));
  }
}

// ---------- liikunta ----------
function openMkSport(ed) {
  const day = mkDate(), last = ed || (mkData().lastEx || {});
  let sel = MK_SPORT.some(([n]) => n === last.n) ? last.n : ed ? '' : MK_SPORT[1][0], own = !!ed && !sel;
  const min = mkIn('Kesto minuutteina', last.min || 30), kg = mkIn('Paino kg', (mkData().body || {}).w), kcal = mkIn('Kulutus kcal', ed && own ? mkR(ed.k) : '');
  const name = el('input', { type: 'text', maxlength: 40, value: ed && own ? ed.n : '', placeholder: 'esim. Kiipeily', 'aria-label': 'Lajin nimi' });
  const out = el('div', { class: 'mk-out', 'aria-live': 'polite' }), body = el('div', { style: 'display:grid;gap:10px' });
  const val = () => own ? mkNum(kcal.value) : (mkNum(kg.value) && mkNum(min.value) ? mkBurn((MK_SPORT.find(([n]) => n === sel) || [0, 1])[1], mkNum(kg.value), mkNum(min.value)) : null);
  const drawOut = () => { const v = val(); fill(out, el('b', {}, v == null ? '– kcal' : `${mkF(v)} kcal`), el('span', {}, own ? 'oma lukema, esim. kellosta' : 'arvio liikunnan lisäämästä kulutuksesta, lepokulutus vähennetty')); };
  const draw = () => {
    const nums = el('div', { class: 'mk-two' }, el('label', { class: 'field' }, 'Kesto (min)', min), own ? el('label', { class: 'field' }, 'Kulutus (kcal)', kcal) : el('label', { class: 'field' }, 'Paino (kg)', kg));
    fill(body, own ? [el('label', { class: 'field' }, 'Laji', name), nums] : [nums, out, mkChips('Laji', MK_SPORT.map(([n]) => [n, n]), sel, (k) => { sel = k; drawOut(); })]);
    if (own) body.append(out);
    drawOut();
  };
  [min, kg, kcal].forEach((i) => i.addEventListener('input', drawOut)); draw();
  const go = () => {
    const m = mkNum(min.value), w = mkNum(kg.value);
    if (own && !name.value.trim()) return showErr(name, 'Anna lajin nimi.');
    if (!m || m > 1440) return showErr(min, 'Anna kesto minuutteina.');
    if (!own && (!w || w < 25 || w > 300)) return showErr(kg, 'Anna paino kiloina, jotta kulutus voidaan laskea.');
    const k = val(); if (own && (!k || k > 9000)) return showErr(kcal, 'Anna kulutus kilokaloreina.');
    const v = { n: own ? name.value.trim() : sel, min: m, k: mkR(k) };
    mkClose();
    const put = () => { const d = mkDayEdit(day), cur = ed && d.x.find((x) => x.id === ed.id); if (cur) Object.assign(cur, v); else d.x.push({ id: uid().slice(0, 8), ...v });
      const mm = mkEdit(); if (!own) { mm.body = { ...(mm.body || {}), w }; mm.lastEx = { n: v.n, min: m }; } mkPrune(); commit(); };
    if (ed) put(); else withUndo(`${v.n}: ${mkF(v.k)} kcal`, put, 'oma');
  };
  mkDlg(el('h2', {}, ed ? 'Muokkaa liikuntaa' : 'Lisää liikunta'),
    mkChips('Laskutapa', [['0', 'Laske lajista'], ['1', 'Oma lukema']], own ? '1' : '0', (k) => { own = k === '1'; if (!own && !sel) sel = MK_SPORT[1][0]; draw(); }), body,
    el('div', { class: 'actions' }, ed ? mkBtn('Poista', () => { mkClose(); withUndo(`Poistettu: ${ed.n}`, () => { const x = mkDayEdit(day); x.x = x.x.filter((y) => y.id !== ed.id); mkPrune(); commit(); }, 'oma'); }, 'danger') : null,
      mkBtn('Peruuta', mkClose), mkBtn(ed ? 'Tallenna' : 'Lisää', go, 'primary')));
}

// ---------- tavoite ----------
function openMkGoal() {
  const m = mkData(), b = m.body || {}, g = m.goal || {};
  let s = b.s || 'x', act = b.act || '1.35', aim = b.aim || '0', pk = b.pk || '1.6';
  const w = mkIn('Paino kg', b.w), h = mkIn('Pituus cm', b.h), a = mkIn('Ikä', b.a);
  const I = { k: mkIn('Energia kcal', g.k), p: mkIn('Proteiini g', g.p), c: mkIn('Hiilihydraatit g', g.c), f: mkIn('Rasva g', g.f) };
  const add = el('input', { type: 'checkbox', checked: m.addEx !== false }), msg = el('p', { class: 'msg', role: 'status', hidden: true });
  const bodyVals = () => ({ w: mkNum(w.value), h: mkNum(h.value), a: mkNum(a.value), s, act, aim, pk });
  const calc = () => {
    const v = bodyVals();
    if (!v.w || v.w < 25 || v.w > 300) return showErr(w, 'Anna paino kiloina.');
    if (!v.h || v.h < 120 || v.h > 230) return showErr(h, 'Anna pituus senttimetreinä.');
    if (!v.a || v.a < 18 || v.a > 110) return showErr(a, 'Laskuri on tarkoitettu yli 18-vuotiaille.');
    const r = mkGoalCalc({ ...v, pk: Number(pk) });
    for (const k of ['k', 'p', 'c', 'f']) { I[k].value = String(r[k]); if (I[k]._clearErr) I[k]._clearErr(); }
    msg.hidden = false; msg.textContent = `Laskettu. Perusaineenvaihdunta on noin ${mkF(r.bmr)} kcal. Voit vielä muuttaa lukuja.`;
  };
  const go = () => {
    const v = {}; for (const [k, f] of Object.entries(I)) { v[k] = mkNum(f.value); if (v[k] == null || (k === 'k' && !v[k])) return showErr(f, 'Anna luku tai laske tavoite.'); }
    if (v.k < 800 || v.k > 8000) return showErr(I.k, 'Tarkista energiatavoite.');
    const e = mkEdit(), bv = bodyVals(); e.goal = v; e.addEx = add.checked;
    e.body = Object.fromEntries(Object.entries({ ...bv }).filter(([, x]) => x != null)); mkClose(); commit(); toast('Tavoite tallennettu');
  };
  mkDlg(el('h2', {}, 'Päivän tavoite'), el('p', { class: 'sub', style: 'margin:0' }, 'Laske tavoite tai kirjoita luvut itse. Tiedot näkyvät vain sinulle.'),
    el('div', { class: 'mk-three' }, el('label', { class: 'field' }, 'Paino (kg)', w), el('label', { class: 'field' }, 'Pituus (cm)', h), el('label', { class: 'field' }, 'Ikä', a)),
    mkChips('Laskentakaava', [['n', 'Nainen'], ['m', 'Mies'], ['x', 'Keskiarvo']], s, (k) => { s = k; }),
    mkChips('Arki ilman liikuntaa', MK_ACT, act, (k) => { act = k; }), mkChips('Tavoite', MK_AIM, aim, (k) => { aim = k; }),
    mkChips('Proteiinia painokiloa kohti', [['1.2', '1,2 g'], ['1.6', '1,6 g'], ['2', '2,0 g']], pk, (k) => { pk = k; }),
    mkBtn('Laske tavoite', calc), msg,
    el('div', { class: 'mk-four' }, el('label', { class: 'field' }, 'Energia (kcal)', I.k), el('label', { class: 'field' }, 'Proteiini (g)', I.p), el('label', { class: 'field' }, 'Hiilihydraatit (g)', I.c), el('label', { class: 'field' }, 'Rasva (g)', I.f)),
    el('label', { class: 'cb' }, add, 'Lisää liikunnan kulutus päivän energiaan'),
    el('p', { class: 'sub', style: 'margin:0' }, 'Laskelma on suuntaa antava. Se ei sovi raskauden, imetyksen tai syömishäiriön aikana.'),
    el('div', { class: 'actions' }, mkBtn('Peruuta', mkClose), mkBtn('Tallenna', go, 'primary')));
}

// ---------- näkymä ----------
function viewMacros() {
  const d = mkDate(), t = today(), { e, x, t: old } = mkDay(d), s = mkDayTotals(d), g = mkData().goal, bud = mkBudget(d);
  const move = (k) => { const n = addDays(d, k); ui.macDay = n === t ? null : n; render(); };
  const name = d === t ? 'Tänään' : d === addDays(t, -1) ? 'Eilen' : d === addDays(t, 1) ? 'Huomenna' : cap(fmtDate(d));
  const pct = (v, of) => (of ? Math.min(100, (v / of) * 100) : 0);
  const mac = (label, v, goal, cls) => el('div', { class: `mk-mac ${cls}` }, el('span', {}, label), el('b', {}, `${mkF(v)}`, el('small', {}, goal ? ` / ${mkF(goal)} g` : ' g')), el('div', { class: 'mbar' }, el('i', { style: `width:${pct(v, goal)}%` })));
  const hero = el('div', { class: 'mhero' },
    el('div', { class: 'card-head', style: 'margin:0' }, el('div', { class: 'kicker' }, 'Syöty'), el('button', { type: 'button', class: 'linkbtn mk-goal', onclick: openMkGoal }, g ? 'Tavoite' : 'Aseta tavoite')),
    el('div', { class: 'big' }, mkF(s.k), ' ', el('small', {}, g ? `/ ${mkF(bud)} kcal` : 'kcal')),
    g ? el('div', { class: 'mbar' }, el('i', { class: s.k > bud ? 'over' : '', style: `width:${pct(s.k, bud)}%` })) : null,
    g || s.ex ? el('div', { class: 'row' }, g ? el('span', {}, s.k <= bud ? 'Jäljellä ' : 'Yli ', el('b', {}, `${mkF(Math.abs(bud - s.k))} kcal`)) : el('span', {}), s.ex ? el('span', {}, `Liikunta ${mkF(s.ex)} kcal`) : null) : null,
    el('div', { class: 'mk-macs' }, mac('Proteiini', s.p, g && g.p, 'p'), mac('Hiilihydraatit', s.c, g && g.c, 'c'), mac('Rasva', s.f, g && g.f, 'f')));
  const mealRows = MK_MEALS.map(([k, n]) => { const l = e.filter((y) => y.m === k); if (!l.length) return null; const m = mkSum(l.map(mkTot));
    return [el('div', { class: 'card-head mk-sub' }, el('h3', { class: 'msub' }, n), el('span', { class: 'meta' }, `${mkF(m.k)} kcal · P ${mkF(m.p)} g`)),
      l.map((y) => { const v = mkTot(y); return el('div', { class: 'mrow' }, el('button', { type: 'button', class: 'mrow-open', title: 'Muokkaa', onclick: () => openMkPortion(y, { edit: y, day: d }) },
        el('span', { class: 't' }, el('b', {}, y.n), el('div', {}, `${mkF(y.q, 1)} ${y.u === 'annos' ? (y.q === 1 ? 'annos' : 'annosta') : 'g'} · P ${mkF(v.p)} · H ${mkF(v.c)} · R ${mkF(v.f)}`)), el('span', { class: 'sum' }, `${mkF(v.k)} kcal`))); })].flat(); });
  const food = el('section', { class: 'card' }, el('div', { class: 'card-head' }, el('h2', {}, 'Ruoat')),
    e.length ? mealRows : el('div', { class: 'empty' }, old ? 'Vanhoista päivistä on tallessa vain päivän summa.' : 'Ei vielä ruokia. Skannaa pakkaus tai hae ruoka listasta.'));
  const wk = [6, 5, 4, 3, 2, 1, 0].map((k) => { const day = addDays(d, -k); return { day, ...mkDayTotals(day) }; }), max = Math.max(...wk.map((y) => y.k), g ? g.k : 0, 1), log = wk.filter((y) => y.k > 0), min = wk.reduce((a, y) => a + y.min, 0);
  const sport = el('section', { class: 'card' }, el('div', { class: 'card-head' }, el('h2', {}, 'Liikunta'), el('span', { class: 'meta' }, `7 päivää: ${mkF(min)} min`)),
    x.length ? x.map((y) => el('div', { class: 'mrow' }, el('button', { type: 'button', class: 'mrow-open', title: 'Muokkaa', onclick: () => openMkSport(y) }, el('span', { class: 't' }, el('b', {}, y.n), el('div', {}, `${mkF(y.min)} min`)), el('span', { class: 'sum' }, `${mkF(y.k)} kcal`)))) : el('div', { class: 'empty' }, 'Ei liikuntaa tälle päivälle.'));
  const week = el('section', { class: 'card' }, el('div', { class: 'card-head' }, el('h2', {}, '7 päivää'), log.length ? el('span', { class: 'meta' }, `keskiarvo ${mkF(log.reduce((a, y) => a + y.k, 0) / log.length)} kcal · P ${mkF(log.reduce((a, y) => a + y.p, 0) / log.length)} g`) : null),
    el('div', { class: 'mk-week' }, g ? el('span', { class: 'mk-line', 'aria-hidden': 'true', style: `--y:${g.k / max}` }) : null, wk.map((y) => el('button', { type: 'button', 'aria-current': String(y.day === d), 'aria-label': `${fmtDate(y.day)}: ${mkF(y.k)} kcal, proteiinia ${mkF(y.p)} g`, onclick: () => { ui.macDay = y.day === t ? null : y.day; render(); } },
      el('span', { class: 'mk-bar' }, el('i', { style: `height:${(y.k / max) * 100}%` })), el('span', {}, WD[wdIdx(y.day)])))),
    g ? el('p', { class: 'meta', style: 'margin:6px 0 0' }, `Katkoviiva on tavoite ${mkF(g.k)} kcal ilman liikuntaa.`) : null);
  return el('div', {}, el('div', { class: 'kicker' }, 'Makrot ', ln('lock'), ' · näkyy vain sinulle'),
    el('div', { class: 'weeknav phead', style: 'margin:0 0 10px' }, el('h1', { style: 'margin:0' }, name), el('span', { class: 'pnav' },
      el('button', { type: 'button', class: 'btn round', 'aria-label': 'Edellinen päivä', onclick: () => move(-1) }, '‹'), d === t ? null : el('button', { type: 'button', class: 'btn pnav-cur', onclick: () => { ui.macDay = null; render(); } }, 'Tänään'),
      el('button', { type: 'button', class: 'btn round', 'aria-label': 'Seuraava päivä', onclick: () => move(1) }, '›'))),
    hero, el('div', { class: 'mk-acts' }, mkBtn(withIco('camera', 'Skannaa'), () => openMkScan(), 'primary'), mkBtn('+ Ruoka', () => openMkFood()), mkBtn('+ Liikunta', () => openMkSport())),
    el('div', { class: 'grid2' }, food, el('div', { class: 'stack' }, sport, week)));
}
// Etusivun laatan sisältö (Oma)
function mkTile() {
  const s = mkDayTotals(today()), g = mkData().goal, b = mkBudget(today());
  if (!g && !s.any) return { body: [el('b', {}, 'Kirjaa ensimmäinen ateria')], extra: [] };
  return { body: [el('span', { class: 'big' }, mkF(g ? Math.abs(b - s.k) : s.k)), el('small', { style: 'display:block' }, g ? (s.k <= b ? 'kcal jäljellä' : 'kcal yli') : 'kcal syöty')], extra: [`Proteiini ${mkF(s.p)}${g ? ` / ${mkF(g.p)}` : ''} g`, s.ex ? `Liikunta ${mkF(s.ex)} kcal` : null].filter(Boolean) };
}
