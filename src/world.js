// Setu / world.js: the map of the journey. Pure geometry (rivers, coast, Lanka, the stations, which land is where) and
// the pencil sketch printed on the page before anything is painted. North is -z (the top of the overview).
import { rng } from '../lib/paperkit-2d.js';

export const MAP = { x0: -64, x1: 64, z0: -46, z1: 48 };

// ---- rivers: polylines sampled once, with a half width ---------------------------------------------------------
function riverLine(ctrl, hw0, hw1) {
  const pts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const [a, b] = [ctrl[i], ctrl[i + 1]];
    const p0 = ctrl[Math.max(0, i - 1)], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) {
      const t = k / 12, t2 = t * t, t3 = t2 * t;
      const cr = (q0, q1, q2, q4) => 0.5 * (2 * q1 + (-q0 + q2) * t + (2 * q0 - 5 * q1 + 4 * q2 - q4) * t2 + (-q0 + 3 * q1 - 3 * q2 + q4) * t3);
      pts.push([cr(p0[0], a[0], b[0], p3[0]), cr(p0[1], a[1], b[1], p3[1])]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  return { pts, hw: (u) => hw0 + (hw1 - hw0) * u };
}
export const RIVERS = {
  ganga: riverLine([[-68, -22], [-48, -17], [-30, -23], [-12, -18], [6, -23], [24, -16], [44, -21], [68, -15]], 1.5, 2.1),
  godavari: riverLine([[-68, 3], [-46, 7], [-24, 2], [-4, 5], [12, 1], [30, 6], [48, 3], [68, 9]], 1.25, 1.8),
};
export const RIVER_NAMES = { ganga: 'Ganga · गंगा', godavari: 'Godavari · गोदावरी' };

function distToLine(pts, x, z) {
  let best = 1e9, bu = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; bu = (i + t) / (pts.length - 1); }
  }
  return [best, bu];
}
export function riverAt(x, z, pad = 0) {
  for (const k in RIVERS) { const R = RIVERS[k], [d, u] = distToLine(R.pts, x, z); if (d < R.hw(u) + pad) return k; }
  return null;
}

// ---- the coast, Lanka and the sea --------------------------------------------------------------------------------
export const shoreZ = (x) => 25 + 2.2 * Math.sin(x * 0.08 + 1) + 1.3 * Math.sin(x * 0.21 + 0.4) + 0.5 * Math.sin(x * 0.53);
export const LANKA = { x: 17, z: 39.5, rx: 12.5, rz: 6.2 };
export function lankaK(x, z) {   // < 1 inside the island; the outline wobbles like a cut
  const a = Math.atan2((z - LANKA.z) / LANKA.rz, (x - LANKA.x) / LANKA.rx);
  const wob = 1 + 0.08 * Math.sin(a * 3 + 0.7) + 0.05 * Math.sin(a * 7 + 2.1);
  return Math.hypot((x - LANKA.x) / LANKA.rx, (z - LANKA.z) / LANKA.rz) / wob;
}
export const inLanka = (x, z) => lankaK(x, z) < 1;
export const inSea = (x, z) => z > shoreZ(x) && !inLanka(x, z);
export const isWater = (x, z, pad = 0) => inSea(x, z) || !!riverAt(x, z, pad);

// ---- the stations of the epic, in story order -------------------------------------------------------------------
// The navarasa of the Natya Shastra (bibhatsa, disgust, has no scene here): what each scene feels like.
export const RASAS = {
  shringara: { name: 'Shringara', dev: 'शृंगार', means: 'love', color: '#ff8fb1' },
  hasya: { name: 'Hasya', dev: 'हास्य', means: 'joy', color: '#ffd25a' },
  karuna: { name: 'Karuna', dev: 'करुण', means: 'compassion', color: '#6f93c8', dim: 0.1 },
  raudra: { name: 'Raudra', dev: 'रौद्र', means: 'fury', color: '#e5452c', dim: 0.06 },
  veera: { name: 'Veera', dev: 'वीर', means: 'courage', color: '#ff9a2e' },
  bhayanaka: { name: 'Bhayanaka', dev: 'भयानक', means: 'fear', color: '#5a5aa0', dim: 0.12 },
  adbhuta: { name: 'Adbhuta', dev: 'अद्भुत', means: 'wonder', color: '#8fe0ff' },
  shanta: { name: 'Shanta', dev: 'शान्त', means: 'peace', color: '#f2ecff' },
};
const RASA_OF = {
  mithila: ['adbhuta', 'veera', 'shringara', 'raudra'], ayodhya: ['raudra', 'karuna'], ganga: ['shanta'], chitrakoot: ['karuna', 'shanta'],
  panchavati: ['raudra', 'bhayanaka'], jatayu: ['karuna'], pampa: ['adbhuta', 'shanta'], kishkindha: ['hasya', 'veera', 'adbhuta'],
  rameswaram: ['adbhuta', 'raudra', 'shanta', 'veera'], lanka: ['veera', 'adbhuta', 'veera'],
  prayag: ['shanta'], agastya: ['adbhuta'], rishyamukha: ['bhayanaka'], ashokavatika: ['shringara', 'hasya'],
};
export const STATIONS = [
  { id: 'mithila', x: 16, z: -36, kanda: 'Bala Kanda', name: 'Mithila', dev: 'मिथिला', note: 7, events: [
    'In Ayodhya, King Dasharatha’s four sons are born: Rama, Lakshmana, Bharata and Shatrughna.',
    'Sage Vishwamitra takes Rama and Lakshmana to guard his yajna. Rama defeats the demoness Tataka, and frees Ahalya from her curse.',
    'In King Janaka’s court, Rama lifts Shiva’s great bow and breaks it in two. Sita garlands him.',
    'On the road home, Parashurama challenges Rama with Vishnu’s bow, and bows to him.'] },
  { id: 'ayodhya', x: -36, z: -33, kanda: 'Ayodhya Kanda', name: 'Ayodhya', dev: 'अयोध्या', note: 0, events: [
    'Rama is to be crowned. But the maid Manthara whispers to Queen Kaikeyi, who asks for her two boons: Bharata as king, and Rama in the forest for fourteen years.',
    'Rama leaves without a word of anger, with Sita and Lakshmana at his side. The whole city follows them to the edge of the kingdom.'] },
  { id: 'ganga', x: -22, z: -20.5, kanda: 'Ayodhya Kanda', name: 'Shringaverapura', dev: 'शृंगवेरपुर', note: 2, events: [
    'Guha the boatman, his old friend, washes Rama’s feet and ferries the three exiles across the Ganga.'] },
  { id: 'prayag', x: -18, z: -13, kanda: 'Ayodhya Kanda', name: 'Prayag', dev: 'प्रयाग', note: 1, events: [
    'Where the Ganga meets the Yamuna, the sage Bharadwaja welcomes them to his ashram, and shows them the road to Chitrakoot.'] },
  { id: 'chitrakoot', x: -13, z: -8, kanda: 'Ayodhya Kanda', name: 'Chitrakoot', dev: 'चित्रकूट', note: 4, events: [
    'In Ayodhya, King Dasharatha dies of grief. Bharata refuses the throne and comes to the hills to bring Rama home.',
    'Rama keeps his father’s word. Bharata carries his sandals back, sets them on the throne, and rules in Rama’s name from Nandigram.'] },
  { id: 'agastya', x: -8, z: -2, kanda: 'Aranya Kanda', name: 'Agastya\u2019s ashram', dev: 'अगस्त्य आश्रम', note: 5, events: [
    'Deep in the Dandaka forest, the sage Agastya, who once drank the ocean, gives Rama a divine bow and arrows for the trials ahead.'] },
  { id: 'panchavati', x: -1, z: -1, kanda: 'Aranya Kanda', name: 'Panchavati', dev: 'पंचवटी', note: 3, events: [
    'They live in a hut by the Godavari. Ravana’s sister Shurpanakha comes to tempt Rama, and Lakshmana cuts off her nose.',
    'To take revenge, Ravana sends Maricha as a golden deer. While the brothers chase it, Ravana carries Sita away in his flying chariot.'] },
  { id: 'jatayu', x: 6, z: -4.5, kanda: 'Aranya Kanda', name: 'Jatayu', dev: 'जटायु', note: 1, events: [
    'The old vulture king Jatayu flies at Ravana to save Sita, and falls with his wings cut. With his last breath he tells Rama which way she was taken.'] },
  { id: 'pampa', x: 15, z: -5, kanda: 'Aranya Kanda', name: 'Lake Pampa', dev: 'पम्पा सरोवर', note: 6, events: [
    'Freed from his curse, the headless demon Kabandha points the way to Lake Pampa.',
    'Old Shabari has waited all her life. She offers Rama berries, tasting each one to give him only the sweet.'] },
  { id: 'rishyamukha', x: 23, z: -2, kanda: 'Kishkindha Kanda', name: 'Rishyamukha', dev: 'ऋष्यमूक', note: 2, events: [
    'On Rishyamukha hill, Sugriva hides from his brother Vali. He sends Hanuman, disguised as a young scholar, to see who the two strangers are.'] },
  { id: 'kishkindha', x: 27, z: 12, kanda: 'Kishkindha Kanda', name: 'Kishkindha', dev: 'किष्किन्धा', note: 5, events: [
    'In the rocky hills Hanuman bows to Rama, and Rama and Sugriva swear friendship by a fire.',
    'Rama defeats Sugriva’s brother Vali, and Sugriva becomes king of the vanaras.',
    'Search parties go out in every direction. At the sea, the vulture Sampati, Jatayu’s brother, sees Sita far away in Lanka.'] },
  { id: 'rameswaram', x: 6, z: 20, kanda: 'Sundara Kanda', name: 'Rameswaram', dev: 'रामेश्वरम्', note: 8, events: [
    'Hanuman grows huge and leaps across the ocean. In the Ashoka grove he finds Sita, and gives her Rama’s ring.',
    'Caught by Ravana’s guards, his tail is set alight. Hanuman leaps from roof to roof and Lanka burns.',
    'Ravana’s brother Vibhishana tells him to return Sita, is turned away, and crosses over to Rama.',
    'Nala and the vanaras build the Setu. Every stone is written with Rama’s name, and every stone floats.'] },
  { id: 'lanka', x: 17, z: 39, kanda: 'Yuddha Kanda', name: 'Lanka', dev: 'लंका', note: 9, events: [
    'The great battle begins. Giant Kumbhakarna wakes from his long sleep and falls. Indrajit’s weapon strikes Lakshmana down.',
    'Hanuman flies to the Himalaya. He cannot tell which herb is Sanjeevani, so he brings back the whole mountain, and Lakshmana lives.',
    'Rama’s arrow finds Ravana’s heart, and Ravana falls. Vibhishana is crowned king of Lanka.'] },
  { id: 'ashokavatika', x: 9, z: 41, kanda: 'Yuddha Kanda', name: 'Ashoka Vatika', dev: 'अशोक वाटिका', note: 11, events: [
    'In the Ashoka grove, Sita has waited through all of it. Rama and Sita are together again.',
    'Hanuman bows, the vanaras dance, and the flying Pushpaka waits to carry everyone home.'] },
];
// The same scenes in Hindi, for the caption, the Kavad's pages and the narrator (written for Setu, after Valmiki).
const HI = {
  mithila: [
    'अयोध्या में राजा दशरथ के चार पुत्र जन्म लेते हैं: राम, लक्ष्मण, भरत और शत्रुघ्न।',
    'महर्षि विश्वामित्र राम और लक्ष्मण को अपने यज्ञ की रक्षा के लिए ले जाते हैं। राम राक्षसी ताड़का का वध करते हैं, और अहल्या को श्राप से मुक्त करते हैं।',
    'राजा जनक की सभा में राम शिव का महान धनुष उठाते हैं और उसे दो टुकड़ों में तोड़ देते हैं। सीता उन्हें वरमाला पहनाती हैं।',
    'घर लौटते समय परशुराम विष्णु का धनुष लेकर राम को चुनौती देते हैं, और फिर उन्हें प्रणाम करते हैं।'],
  ayodhya: [
    'राम का राज्याभिषेक होने वाला है। पर दासी मंथरा रानी कैकेयी के कान भरती है, और कैकेयी अपने दो वर माँगती हैं: भरत को राजगद्दी, और राम को चौदह वर्ष का वनवास।',
    'राम बिना किसी क्रोध के वन को चल पड़ते हैं, सीता और लक्ष्मण उनके साथ हैं। पूरा नगर राज्य की सीमा तक उनके पीछे-पीछे आता है।'],
  ganga: ['उनके पुराने मित्र, निषादराज गुह, राम के चरण धोते हैं और तीनों को अपनी नाव में गंगा पार कराते हैं।'],
  prayag: ['जहाँ गंगा और यमुना मिलती हैं, वहाँ महर्षि भरद्वाज उन्हें अपने आश्रम में ठहराते हैं, और चित्रकूट का मार्ग दिखाते हैं।'],
  chitrakoot: [
    'अयोध्या में राजा दशरथ शोक में प्राण त्याग देते हैं। भरत राजगद्दी ठुकरा देते हैं और राम को वापस लाने चित्रकूट आते हैं।',
    'राम पिता के वचन का पालन करते हैं। भरत उनकी पादुकाएँ ले जाकर सिंहासन पर रखते हैं, और नंदीग्राम से राम के नाम पर राज करते हैं।'],
  agastya: ['दंडकारण्य के भीतर, समुद्र को पी जाने वाले महर्षि अगस्त्य आगे की कठिन राह के लिए राम को दिव्य धनुष और बाण देते हैं।'],
  panchavati: [
    'वे गोदावरी के किनारे एक कुटिया में रहते हैं। रावण की बहन शूर्पणखा राम को मोहने आती है, और लक्ष्मण उसकी नाक काट देते हैं।',
    'बदला लेने के लिए रावण मारीच को सोने का हिरण बनाकर भेजता है। जब दोनों भाई उसके पीछे जाते हैं, रावण सीता को अपने उड़ने वाले रथ में हर ले जाता है।'],
  jatayu: ['बूढ़े गिद्धराज जटायु सीता को बचाने के लिए रावण से भिड़ जाते हैं, और पंख कटने पर गिर पड़ते हैं। अपनी अंतिम साँस में वे राम को बताते हैं कि सीता को किस दिशा में ले जाया गया।'],
  pampa: [
    'श्राप से मुक्त होकर, बिना सिर वाला राक्षस कबंध उन्हें पंपा सरोवर का मार्ग बताता है।',
    'बूढ़ी शबरी ने जीवन भर राम की प्रतीक्षा की है। वह हर बेर चखकर राम को खिलाती है, ताकि उन्हें केवल मीठे बेर मिलें।'],
  rishyamukha: ['ऋष्यमूक पर्वत पर सुग्रीव अपने भाई बाली से छिपकर रहते हैं। वे हनुमान को एक युवा ब्राह्मण के वेश में भेजते हैं, यह जानने के लिए कि वे दो अजनबी कौन हैं।'],
  kishkindha: [
    'पथरीली पहाड़ियों में हनुमान राम को प्रणाम करते हैं, और अग्नि को साक्षी मानकर राम और सुग्रीव मित्रता की शपथ लेते हैं।',
    'राम सुग्रीव के भाई बाली को परास्त करते हैं, और सुग्रीव वानरों के राजा बनते हैं।',
    'खोजी दल हर दिशा में निकल पड़ते हैं। समुद्र तट पर जटायु के भाई, गिद्ध सम्पाति, दूर लंका में सीता को देख लेते हैं।'],
  rameswaram: [
    'हनुमान विशाल रूप धरकर समुद्र लाँघ जाते हैं। अशोक वाटिका में उन्हें सीता मिलती हैं, और वे उन्हें राम की अँगूठी देते हैं।',
    'रावण के सैनिक उन्हें पकड़कर उनकी पूँछ में आग लगा देते हैं। हनुमान एक छत से दूसरी छत पर कूदते हैं, और लंका जल उठती है।',
    'रावण का भाई विभीषण उसे सीता को लौटाने की सलाह देता है, ठुकरा दिया जाता है, और राम की शरण में आ जाता है।',
    'नल और वानर सेतु बनाते हैं। हर पत्थर पर राम का नाम लिखा है, और हर पत्थर तैरता है।'],
  lanka: [
    'महायुद्ध आरंभ होता है। विशाल कुंभकर्ण अपनी लंबी नींद से जागता है और मारा जाता है। इंद्रजीत का अस्त्र लक्ष्मण को मूर्छित कर देता है।',
    'हनुमान हिमालय तक उड़ जाते हैं। संजीवनी बूटी पहचान न पाने पर वे पूरा पर्वत ही उठा लाते हैं, और लक्ष्मण के प्राण बच जाते हैं।',
    'राम का बाण रावण के हृदय में लगता है, और रावण गिर पड़ता है। विभीषण लंका के राजा बनते हैं।'],
  ashokavatika: [
    'अशोक वाटिका में सीता ने यह सब धैर्य से सहा है। राम और सीता फिर से एक साथ हैं।',
    'हनुमान प्रणाम करते हैं, वानर नाचते हैं, और पुष्पक विमान सबको घर ले जाने के लिए प्रतीक्षा करता है।'],
};
for (const s of STATIONS) { s.line = s.events[0]; s.rasas = RASA_OF[s.id]; s.hi = HI[s.id]; }
export const PUSHPAKA = { rasa: 'adbhuta', kanda: 'Yuddha Kanda', name: 'Pushpaka', dev: 'पुष्पक विमान', line: 'The flying chariot of flowers rises from Lanka and carries them home, over every place they passed.', hi: 'फूलों का उड़ता रथ, पुष्पक विमान, लंका से उठता है और उन्हें उन सभी स्थानों के ऊपर से घर ले जाता है, जहाँ से वे गुज़रे थे।' };
export const HOMECOMING = { hi: 'पुष्पक उन्हें घर ले आता है। भरत ने चौदह वर्षों तक सिंहासन पर पादुकाएँ रखीं। अयोध्या में राम का राज्याभिषेक होता है, और पूरे राज्य में हर दीया जल उठता है।', rasa: 'hasya', kanda: 'Uttara Kanda', name: 'Deepavali', dev: 'दीपावली', line: 'The Pushpaka carries them home. Bharata has kept the sandals on the throne all fourteen years. Rama is crowned in Ayodhya, and every lamp in the kingdom is lit.' };

// ---- land: which ground is where ---------------------------------------------------------------------------------
const wob = (x, z) => 2.4 * Math.sin(x * 0.11 + z * 0.07) + 1.6 * Math.sin(z * 0.19 - x * 0.05 + 1.3);
export function biome(x, z) {
  if (inLanka(x, z)) return 'lanka';
  if (inSea(x, z)) return 'sea';
  const sz = shoreZ(x);
  if (z > sz - 3.2) return 'sand';
  if (z > sz - 7.5) return 'coast';
  if (z < -24 + wob(x, z)) return 'kosala';
  if (x > 13 + wob(z, x) && z > -12) return 'rocky';
  return 'forest';
}
export const BIOME_NAMES = { kosala: 'Kosala', forest: 'Dandaka forest', rocky: 'Kishkindha hills', coast: 'the southern coast', sand: 'the shore', sea: 'the sea', lanka: 'Lanka' };

// ---- the canonical route (the "follow the epic" button): through every station in order ------------------------
export function epicRoute() {
  const ctrl = [[19, -38], [16, -36], [8, -34], [-6, -36], [-20, -36], [-30, -35], [-36, -33], [-32, -28], [-26, -23], [-22, -20.5], [-20, -16.5], [-18, -13], [-15.5, -10.5], [-13, -8], [-10.5, -4.5], [-8, -2], [-4.5, -1.2], [-1, -1], [3, -3.6], [6, -4.5], [10, -6], [15, -5], [19, -4.5], [23, -2], [25.5, 4], [27, 12], [24, 16], [14, 18], [6, 20], [7, 25], [10, 30], [14, 34], [17, 38], [13, 40.5], [9, 41]];
  return riverLine(ctrl, 0, 0).pts;
}

// ---- the pencil sketch: the page before anything is painted ------------------------------------------------------
// The map is drawn in stages, the order an artist would ink it (the intro animates them one after another):
export const SKETCH_STAGES = ['sheet', 'border', 'wash', 'rivers', 'coast', 'lanka', 'symbols', 'stations', 'labels', 'title', 'compass'];
export function sketchPrint(g, W, H, { paper, only = null }) {
  const sx = W / (MAP.x1 - MAP.x0), sz = H / (MAP.z1 - MAP.z0);
  const X = (x) => (x - MAP.x0) * sx, Z = (z) => (z - MAP.z0) * sz;
  const want = (k) => !only || only.includes(k);
  let r = rng(11);
  // the sheet
  if (want('sheet')) {
  const pat = g.createPattern(paper, 'repeat');
  g.fillStyle = pat; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(244,232,206,0.55)'; g.fillRect(0, 0, W, H);
  }
  const pencil = (a = 0.5, w = 1.6) => { g.strokeStyle = `rgba(70,50,36,${Math.min(1, a * 1.45)})`; g.lineWidth = w * sx / 14; g.lineCap = 'round'; g.lineJoin = 'round'; };
  const wobbleLine = (pts, off = 0, jit = 0.6) => {
    g.beginPath();
    pts.forEach(([x, z], i) => { const px = X(x) + (r() - 0.5) * jit, pz = Z(z + off) + (r() - 0.5) * jit; i ? g.lineTo(px, pz) : g.moveTo(px, pz); });
    g.stroke();
  };
  // rivers: two banks and a few flow strokes
  if (want('rivers')) for (const k in RIVERS) {
    const R = RIVERS[k], n = R.pts.length;
    for (const side of [-1, 1]) {
      pencil(0.55, 2);
      g.beginPath();
      R.pts.forEach(([x, z], i) => {
        const [ax, az] = R.pts[Math.max(0, i - 1)], [bx, bz] = R.pts[Math.min(n - 1, i + 1)], len = Math.hypot(bx - ax, bz - az) || 1;
        const nx = -(bz - az) / len, nz = (bx - ax) / len, hw = R.hw(i / (n - 1)) * side;
        const px = X(x + nx * hw), pz = Z(z + nz * hw); i ? g.lineTo(px, pz) : g.moveTo(px, pz);
      });
      g.stroke();
    }
    pencil(0.28, 1.4);
    for (let i = 3; i < n - 3; i += 5) { const [x, z] = R.pts[i]; g.beginPath(); g.moveTo(X(x - 0.8), Z(z)); g.quadraticCurveTo(X(x), Z(z - 0.4), X(x + 0.8), Z(z)); g.stroke(); }
  }
  // the coast and the sea's wave marks
  if (want('coast')) {
  pencil(0.6, 2.2);
  g.beginPath(); for (let x = MAP.x0; x <= MAP.x1; x += 0.5) { const p = [X(x), Z(shoreZ(x))]; x === MAP.x0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
  pencil(0.3, 1.2);
  g.beginPath(); for (let x = MAP.x0; x <= MAP.x1; x += 0.5) { const p = [X(x), Z(shoreZ(x) - 1.2)]; x === MAP.x0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
  }
  // Lanka's outline
  if (want('lanka')) {
  pencil(0.6, 2.2); g.beginPath();
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
    let lo = 0, hi = 2; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; lankaK(LANKA.x + Math.cos(a) * LANKA.rx * m, LANKA.z + Math.sin(a) * LANKA.rz * m) < 1 ? lo = m : hi = m; }
    const p = [X(LANKA.x + Math.cos(a) * LANKA.rx * lo), Z(LANKA.z + Math.sin(a) * LANKA.rz * lo)]; a ? g.lineTo(...p) : g.moveTo(...p);
  }
  g.stroke();
  }
  // a faint watercolour wash per land, so the regions read before anything is painted
  const WASH = { kosala: 'rgba(214,196,98,0.16)', forest: 'rgba(110,150,80,0.15)', rocky: 'rgba(196,150,100,0.17)', coast: 'rgba(160,170,90,0.14)', sand: 'rgba(236,206,140,0.2)', sea: 'rgba(70,150,165,0.2)', lanka: 'rgba(220,170,70,0.25)' };
  r = rng(12);
  if (want('wash')) for (let gz = MAP.z0; gz < MAP.z1; gz += 1.2) for (let gx = MAP.x0; gx < MAP.x1; gx += 1.2) { const b = biome(gx + 0.6, gz + 0.6); g.fillStyle = riverAt(gx + 0.6, gz + 0.6) ? 'rgba(70,150,165,0.22)' : WASH[b]; g.beginPath(); g.arc(X(gx + 0.6), Z(gz + 0.6), sx * (0.95 + r() * 0.35), 0, Math.PI * 2); g.fill(); }
  // a Madhubani border: two ink rules with a band of vermilion triangles between them
  const m = sx * 1.1, bw = sx * 1.2;
  if (want('border')) {
  g.strokeStyle = 'rgba(59,36,22,0.85)'; g.lineWidth = sx * 0.16; g.strokeRect(m, m, W - 2 * m, H - 2 * m); g.lineWidth = sx * 0.08; g.strokeRect(m + bw, m + bw, W - 2 * (m + bw), H - 2 * (m + bw));
  g.fillStyle = 'rgba(200,64,42,0.8)';
  const tri = (x0, y0, x1, y1, inward) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (sx * 1.0)); for (let i = 0; i < n; i++) { const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n, bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo((ax + bx) / 2 + inward[0] * bw * 0.8, (ay + by) / 2 + inward[1] * bw * 0.8); g.fill(); } };
  tri(m, m, W - m, m, [0, 1]); tri(m, H - m, W - m, H - m, [0, -1]); tri(m, m, m, H - m, [1, 0]); tri(W - m, m, W - m, H - m, [-1, 0]);
  for (const [cx, cy] of [[m + bw / 2, m + bw / 2], [W - m - bw / 2, m + bw / 2], [m + bw / 2, H - m - bw / 2], [W - m - bw / 2, H - m - bw / 2]]) { g.fillStyle = '#e2a531'; g.beginPath(); g.arc(cx, cy, bw * 0.7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8402a'; g.beginPath(); g.arc(cx, cy, bw * 0.32, 0, Math.PI * 2); g.fill(); }
  }
  // a compass rose, north up
  if (want('compass')) { const cx = X(MAP.x1 - 9), cy = Z(MAP.z0 + 9), R = sx * 4; g.fillStyle = 'rgba(59,36,22,0.8)'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, L = k % 2 ? R * 0.55 : R; g.beginPath(); g.moveTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.lineTo(cx + Math.cos(a + 0.35) * R * 0.18, cy + Math.sin(a + 0.35) * R * 0.18); g.lineTo(cx + Math.cos(a - 0.35) * R * 0.18, cy + Math.sin(a - 0.35) * R * 0.18); g.fill(); } g.fillStyle = '#c8402a'; g.font = `700 ${Math.round(sx * 1.6)}px Kalam, serif`; g.textAlign = 'center'; g.fillText('N', cx, cy - R - sx * 0.6); }
  // the map's title
  if (want('title')) {
  g.fillStyle = 'rgba(59,36,22,0.85)'; g.textAlign = 'center'; g.font = `italic 600 ${Math.round(sx * 2.3)}px "Cormorant Garamond", Georgia, serif`; g.fillText('The Road of the Ramayana', X(0), Z(MAP.z0 + 4.6));
  g.fillStyle = 'rgba(200,64,42,0.8)'; g.font = `${Math.round(sx * 1.4)}px Kalam, serif`; g.fillText('रामायण मार्ग', X(0), Z(MAP.z0 + 6.6));
  }
  // little sketched symbols, by the land they stand on
  r = rng(13);
  if (want('symbols')) for (let i = 0; i < 1500; i++) {
    const x = MAP.x0 + r() * (MAP.x1 - MAP.x0), z = MAP.z0 + r() * (MAP.z1 - MAP.z0), b = biome(x, z);
    if (riverAt(x, z, 0.8) || STATIONS.some((s) => Math.hypot(s.x - x, s.z - z) < 5.5)) continue;
    const px = X(x), pz = Z(z), u = sx;
    pencil(0.32 + r() * 0.15, 1.3);
    g.beginPath();
    if (b === 'sea') { if (r() < 0.5) { g.arc(px, pz, u * 0.5, Math.PI * 1.15, Math.PI * 1.85); g.moveTo(px + u * 0.6, pz); g.arc(px + u * 1.1, pz, u * 0.5, Math.PI * 1.15, Math.PI * 1.85); } }
    else if (b === 'forest' && r() < 0.6) { g.arc(px, pz - u * 0.7, u * 0.55, 0, Math.PI * 2); g.moveTo(px, pz - u * 0.15); g.lineTo(px, pz + u * 0.3); }
    else if (b === 'rocky' && r() < 0.5) { g.moveTo(px - u * 0.9, pz + u * 0.3); g.lineTo(px - u * 0.2, pz - u * 0.8); g.lineTo(px + u * 0.3, pz - u * 0.2); g.lineTo(px + u * 0.6, pz - u * 0.5); g.lineTo(px + u * 1.1, pz + u * 0.3); }
    else if (b === 'kosala' && r() < 0.45) { for (let k = 0; k < 4; k++) { g.moveTo(px - u, pz + k * u * 0.3); g.lineTo(px + u, pz + k * u * 0.3 - u * 0.15); } }
    else if ((b === 'coast' || b === 'sand') && r() < 0.5) { g.moveTo(px, pz + u * 0.4); g.quadraticCurveTo(px + u * 0.2, pz - u * 0.3, px + u * 0.1, pz - u * 0.8); for (const s of [-1, 1]) { g.moveTo(px + u * 0.1, pz - u * 0.8); g.quadraticCurveTo(px + s * u * 0.5, pz - u * 1.1, px + s * u * 0.8, pz - u * 0.6); } }
    else if (b === 'lanka' && r() < 0.5) { g.rect(px - u * 0.3, pz - u * 0.8, u * 0.6, u * 0.8); g.moveTo(px - u * 0.3, pz - u * 0.8); g.lineTo(px, pz - u * 1.3); g.lineTo(px + u * 0.3, pz - u * 0.8); }
    g.stroke();
  }
  // stations: a dotted ring and a hand-lettered name
  if (want('stations')) for (const s of STATIONS) {
    g.save(); g.setLineDash([sx * 0.35, sx * 0.35]); pencil(0.55, 2); g.beginPath(); g.arc(X(s.x), Z(s.z), sx * 3.2, 0, Math.PI * 2); g.stroke(); g.restore();
    g.fillStyle = 'rgba(80,60,44,0.78)'; g.textAlign = 'center';
    g.font = `700 ${Math.round(sx * 1.9)}px Kalam, "Segoe Print", cursive`; g.fillStyle = 'rgba(59,36,22,0.92)'; g.fillText(s.name, X(s.x), Z(s.z) + sx * 5.0);
    g.font = `${Math.round(sx * 1.45)}px Kalam, cursive`; g.fillStyle = 'rgba(176,56,34,0.85)'; g.fillText(s.dev, X(s.x), Z(s.z) + sx * 6.7);
  }
  if (want('labels')) for (const k in RIVERS) {
    const R = RIVERS[k], [x, z] = R.pts[Math.floor(R.pts.length * 0.12)];
    g.fillStyle = 'rgba(40,90,110,0.85)'; g.font = `italic ${Math.round(sx * 1.5)}px Kalam, cursive`; g.textAlign = 'left'; g.fillText(RIVER_NAMES[k], X(x), Z(z - 2.6));
  }
  if (want('labels')) { g.fillStyle = 'rgba(40,90,110,0.8)'; g.font = `italic ${Math.round(sx * 1.9)}px Kalam, cursive`; g.textAlign = 'center';
  g.fillText('the southern sea · दक्षिण सागर', X(-30), Z(34)); }
}

/** The intro's reveal: clip the canvas to where a stage's ink has reached at progress p (0..1). */
export function stageMask(g, stage, p, W, H) {
  const sx = W / (MAP.x1 - MAP.x0), sz = H / (MAP.z1 - MAP.z0), X = (x) => (x - MAP.x0) * sx, Z = (z) => (z - MAP.z0) * sz;
  g.beginPath();
  if (stage === 'border') {   // drawn round the edge, clockwise from the top-left corner
    const per = 2 * (W + H), L = per * p, b = sx * 3;
    const seg = (len, f) => Math.max(0, Math.min(len, L - f));
    let f = 0; g.rect(0, 0, seg(W, f), b); f += W; g.rect(W - b, 0, b, seg(H, f)); f += H;
    const l3 = seg(W, f); g.rect(W - l3, H - b, l3, b); f += W; const l4 = seg(H, f); g.rect(0, H - l4, b, l4);
  } else if (stage === 'wash') { g.arc(W / 2, H / 2, Math.hypot(W, H) * 0.55 * p, 0, Math.PI * 2); }
  else if (stage === 'symbols') { g.rect(0, 0, W, H * p); }
  else if (stage === 'lanka') { g.arc(X(LANKA.x), Z(LANKA.z), sx * 16 * p, 0, Math.PI * 2); }
  else if (stage === 'compass') { g.arc(X(MAP.x1 - 9), Z(MAP.z0 + 9), sx * 7 * p, 0, Math.PI * 2); }
  else if (stage === 'stations') {   // one place after another, in story order
    const n = STATIONS.length; STATIONS.forEach((s, i) => { const q = Math.min(1, Math.max(0, p * n - i * 0.8)); if (q > 0) { g.moveTo(X(s.x) + sx * 9 * q, Z(s.z) + sx * 2.5); g.arc(X(s.x), Z(s.z) + sx * 2.5, sx * 9 * q, 0, Math.PI * 2); } });
  } else { g.rect(0, 0, W * p, H); }   // rivers, coast, labels, title: west to east, the way the rivers flow
  g.clip();
}
