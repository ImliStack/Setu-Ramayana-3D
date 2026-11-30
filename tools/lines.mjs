// Prints every narrated line as JSON (key, English, Hindi), straight from the story data in src/world.js.
import { STATIONS, PUSHPAKA, HOMECOMING } from '../src/world.js';
const lines = [];
for (const s of STATIONS) s.events.forEach((en, i) => lines.push({ key: `${s.id}-${i}`, en, hi: s.hi[i] }));
lines.push({ key: 'pushpaka', en: PUSHPAKA.line, hi: PUSHPAKA.hi }, { key: 'homecoming', en: HOMECOMING.line, hi: HOMECOMING.hi });
console.log(JSON.stringify(lines, null, 1));
