<div align="center">

<img src="docs/logo.svg" width="84" height="84" alt="Setu logo: a bridge of floating stones under a diya flame" />

# Setu Ramayana 3D

**The whole Ramayana as a pop-up world you can walk, or draw.**

Draw a path across an inked map of the epic. Your line sings a Bhupali melody as you draw it,
then Rama, Sita and Lakshmana walk it, and a handmade world unfolds around them: from Mithila
to Lanka across fourteen places and seven Kandas, with twenty-nine characters, morning to the night of Deepavali. Or open it as a **Kavad**, Rajasthan's painted story-shrine, door by door. Pick the craft
it is made of: Sanjhi paper, needle-felted wool, claymation clay or Channapatna lacquered wood.
No install, no build step.

[![three.js](https://img.shields.io/badge/three.js-r187-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![Vanilla JS](https://img.shields.io/badge/vanilla-ES_modules-f7df1e?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules)
[![Web Audio](https://img.shields.io/badge/sound-Web_Audio-c8402a?style=flat-square)](https://developer.mozilla.org/docs/Web/API/Web_Audio_API)
[![papercraft kit](https://img.shields.io/badge/built_on-xikhar%2Fpapercraft-e2a531?style=flat-square)](https://github.com/xikhar/papercraft)
[![Live demo](https://img.shields.io/badge/live_demo-setu--ramayana--3d.imlistack.workers.dev-c8402a?style=flat-square)](https://setu-ramayana-3d.imlistack.workers.dev)

**[▶ Open the live app](https://setu-ramayana-3d.imlistack.workers.dev)**

[Demo](#-demo) · [The idea](#-the-idea) · [Features](#-features) · [The cast](#-the-cast) · [Kavad mode](#-kavad-mode) · [Rasa & raga](#-rasa-and-raga) · [Make a film](#-make-a-film) · [A living world](#-a-living-world) · [The story](#-the-story) · [Crafts](#-four-crafts) · [Quick start](#-quick-start) · [How it works](#-how-it-works) · [Roadmap](#-roadmap)

<br />

<img src="docs/screenshots/deepavali.jpg" alt="Deepavali: the whole map unfolded at night, every lamp lit along the saffron paper road, the Ajanta ship on the southern sea" width="100%" />

<sub>The end of the journey: the whole land has unfolded, and every diya along the road is lit.</sub>

</div>

<br />

## ✦ Demo

<div align="center">
<img src="docs/demo.gif" alt="Pop-up pages rise for each scene: Shiva's bow breaks in Mithila, Guha ferries them across the Ganga, Ravana carries Sita away, the Setu stones float, Ravana falls; Deepavali lamps along the road" width="100%" />
<br />
<sub>The bow breaks · across the Ganga · Sita taken · the Setu · Ravana falls · Deepavali · <a href="docs/demo.mp4"><b>watch the film with the Hindi storyteller (MP4, ~55 s)</b></a>, rendered frame by frame from the app</sub>
</div>

## ✦ The idea

Setu (सेतु, "bridge") combines five things found nowhere together:

| From | What Setu takes |
|---|---|
| **A pop-up book** ([xikhar/papercraft](https://github.com/xikhar/papercraft), [Tengami](https://www.nyamyam.co.uk/)) | Every piece is printed card that rises on a hinge with a springy overshoot |
| **A train that paints the map** (the reference film that started this) | The world is a blank pencil map until the travellers pass; colour drops in behind them |
| **A music toy** ([Chrome Music Lab Song Maker](https://musiclab.chromeexperiments.com/Song-Maker/)) | Your drawn line is a melody on the Bhupali scale, sung back as the story walks it |
| **A Patua scroll singer** ([Pattachitra](https://en.wikipedia.org/wiki/Pattachitra)) | The story is told place by place, scene by scene, as the scroll unrolls |
| **The Kavad** ([Rajasthan's storytelling shrine](https://artsandculture.google.com/story/uwVh5jCFtXslLg)) | Hinged painted doors that open one pair per chapter, onto the story, with Rama, Sita and Lakshmana in the innermost shrine |
| **Indian crafts** ([Sanjhi](https://www.memeraki.com/blogs/posts/sanjhi-the-paper-cutting-tradition-of-braj), Madhubani, [Channapatna](https://en.wikipedia.org/wiki/Channapatna_toys)) | The prints, borders, palette and the four materials |

## ✦ At a glance

<table>
  <tr>
    <td align="center"><b>14</b><br /><sub>places on the map</sub></td>
    <td align="center"><b>7</b><br /><sub>Kandas, 30 story scenes</sub></td>
    <td align="center"><b>29</b><br /><sub>characters</sub></td>
    <td align="center"><b>4</b><br /><sub>crafts, switched live</sub></td>
    <td align="center"><b>~800</b><br /><sub>pieces that pop up</sub></td>
    <td align="center"><b>70+</b><br /><sub>kinds of paper piece</sub></td>
    <td align="center"><b>0</b><br /><sub>build steps or images</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/welcome.jpg" alt="Welcome card: Watch the story, Open the Kavad, Draw your own path, the four crafts, the Hindi storyteller and the caption language" /></td>
    <td width="50%"><img src="docs/screenshots/draw.jpg" alt="Drawing a path on the inked map; the circles it passes light up" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Choose</b>: watch, open the Kavad or draw; the craft, the storyteller, the captions</sub></td>
    <td align="center"><sub><b>Draw</b>: the line sings, and the places it passes light up</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/ayodhya-court.jpg" alt="Ayodhya's pop-up page under a moon: Dasharatha before his throne, Kaikeyi asking her boons, Manthara whispering" /></td>
    <td width="50%"><img src="docs/screenshots/abduction.jpg" alt="Panchavati's page: the golden deer, Rama turning after it, Ravana flying away with Sita in the Pushpaka" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Ayodhya</b>: Kaikeyi's boons, in the court of Dasharatha</sub></td>
    <td align="center"><sub><b>Panchavati</b>: the golden deer, and Sita carried away</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/hanuman-leap.jpg" alt="Rameswaram's page under the stars: Hanuman leaping over the waves, Sita in the Ashoka grove, Rama's ring" /></td>
    <td width="50%"><img src="docs/screenshots/lanka-ravana.jpg" alt="Lanka's page: Rama's arrow, ten-headed Ravana falling among the towers, Vibhishana crowned" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Rameswaram</b>: Hanuman's leap, and Rama's ring for Sita</sub></td>
    <td align="center"><sub><b>Lanka</b>: Rama's arrow, and Ravana falls</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/monsoon.jpg" alt="Kishkindha's page in the monsoon rain: Rama's arrow, Vali fallen, Sugriva crowned" /></td>
    <td width="50%"><img src="docs/screenshots/reunion.jpg" alt="Ashoka Vatika's page: Rama and Sita together again under a lotus, between ashoka trees" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Kishkindha</b>: Vali falls in the monsoon rain; Sugriva is king</sub></td>
    <td align="center"><sub><b>Ashoka Vatika</b>: Rama and Sita together again</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/homecoming.jpg" alt="The Pushpaka flying over Ayodhya as the diyas light up" /></td>
    <td width="50%"><img src="docs/screenshots/hover.jpg" alt="Hovering Rama shows a paper name tag in English and Devanagari" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Homecoming</b>: each lamp lights as the Pushpaka passes</sub></td>
    <td align="center"><sub><b>Hover</b> anything for its name; click it and it hops</sub></td>
  </tr>
</table>

## ✦ Features

**Two ways in**
- **Watch the story**: the classic route through all fourteen places, about eight minutes.
- **Draw your own path**: press and drag on the map. Every few steps of ink plays a note (x position picks the swara, so a wavy line sings up and down the scale). Lift, and the path is smoothed and measured: it tells you which places of the story it passes, and only those chapters are told.
- **Share a path**: the line is encoded in the link (`#p=…`), so a friend opens your road and your song.

**The journey**
- A chapter strip across the top fills as they walk; each place tells two to four scenes on a card that folds in from the side, with its Kanda and a `1 / 4` counter.
- The world blooms around the travellers: colour patches drop onto the pencil map, rivers flow in piece by piece, and every tree, house, animal and temple rises on its hinge.
- Story moments are animated: the golden deer runs, and **Ravana's flying chariot carries Sita from Panchavati to Lanka**, where she waits in the Ashoka grove; Hanuman joins at Kishkindha, leaps the ocean, and Lanka catches fire; he flies north and returns with the Sanjeevani mountain; Kumbhakarna wakes, giant Ravana falls, and Sita and Rama meet again in the Ashoka Vatika.
- Characters rise at their own moment: Shurpanakha and Ravana at Panchavati, Parashurama at the end of Bala Kanda, Bharata with the sandals, Vibhishana when he crosses over, Kumbhakarna and Indrajit when the battle begins.
- Wherever your line crosses the sea, floating stones written **राम** form the Setu, with vanaras beside it. Rivers get stepping stones.
- **Pushpaka homecoming**: the flying chariot rises from Lanka and carries all four home along your road, lighting every diya it passes; then sky lanterns rise over the whole land.
- Day turns to golden hour, dusk and a moonlit night across the journey; windows glow, and paper birds fly by day.
- The southern sea has two big ships: one after the **Ajanta mural** ship (high stem and stern, three oblong sails, steering oars), and a Bengal **mayurpankhi** peacock barge with a makara stern.
- **Hover** any piece for its name in English and Devanagari; it wiggles. **Click** it and it hops.
- Controls: pause (or <kbd>Space</kbd>), map view / follow, speed ½× 1× 2×, craft, sound. Drag to look around, scroll to come closer, <kbd>Esc</kbd> leaves drawing.

**Sound**
- A harp on the Bhupali scale (Sa Re Ga Pa Dha) plays as you draw and sings your line back on the journey, over a soft tanpura-like drone.
- A warm bell at each place, soft paper flaps as things rise (spaced so they never chatter), and one paper tick for every button press.

## ✦ Kavad mode

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/kavad-closed.jpg" alt="The closed Kavad with its peacock crest and the first doors painted with Mithila's emblem" /></td>
    <td width="33%"><img src="docs/screenshots/kavad-open.jpg" alt="The first doors open: a live window into Mithila on the left, the painted page on the right" /></td>
    <td width="33%"><img src="docs/screenshots/kavad-shrine.jpg" alt="The innermost shrine with Lakshmana, Rama, Sita and Hanuman and seven lit diyas" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Closed</b>: each pair of doors is painted with its place</sub></td>
    <td align="center"><sub><b>Opened</b>: a living window and a painted page</sub></td>
    <td align="center"><sub><b>The shrine</b>: the last doors fold back, the lamps are lit</sub></td>
  </tr>
</table>

A [Kavad](https://www.rajasthanroyals.com/foundation/sahapedia/articles/the-evolving-storyline-of-rajasthans-kaavad) is a painted wooden shrine made by the Suthar carpenters of Bassi and carried from village to village by the Kavadiya Bhats, who open its hinged panels one by one as they tell the story; its innermost panel shows Rama, Sita and Lakshmana. Setu builds one in 3D:

- **One pair of doors per place**, stacked in front of the box, each painted with the place's emblem, Kanda and name, in English on the left door and Devanagari on the right.
- **Opened, the left door is a live window** into the pop-up world at that place (rendered from the south into the door each frame while the place unfolds, so you watch it rise; Hanuman's leap and the Sanjeevani flight happen inside it), and **the right door is the painted page** that tells the scenes one by one, with a counter.
- **Doors swing on brass hinges with a small overshoot**, and fold back against the sides as the next chapter opens, the way Kavad panels fan out.
- **The innermost shrine** holds Rama, Sita, Lakshmana and Hanuman under a painted halo; at the end every door is open and seven diyas light around them.
- Back, Next, Pause and speed work as on the walk; **Step inside** flies the camera from the Kavad into the world at the current place.

## ✦ Rasa and raga

Two old Indian ideas shape how every moment feels.

**Raga by the hour.** Hindustani music gives each raga its time of day, its *prahar* ([time theory](https://darbar.org/what-is-prahar-time-theory-in-indian-classical-music/)). Setu's light runs from dawn to night across the journey, and its music follows:

| Time | Raga | Notes (from Sa) | Drone |
|---|---|---|---|
| Dawn | **Bhairav** भैरव | S r G m P d N | Sa-Pa |
| Midday | **Brindavani Sarang** वृंदावनी सारंग | S R m P n | Sa-Pa |
| Afternoon | **Bhimpalasi** भीमपलासी | S g m P n | Sa-Pa |
| Evening | **Yaman** यमन | S R G M P D N | Sa-Pa |
| Night | **Malkauns** मालकौंस | S g m d n | Sa-Ma (it has no Pa) |

Your drawn melody, the station bells and every scene's phrase play in the raga of the moment, so the same line sings Bhairav in Mithila and Malkauns in Lanka. While you draw, the raga follows the map from north (dawn) to south (night). The tanpura drone retunes its second string for Malkauns.

**Rasa by the scene.** The Natya Shastra names nine *rasas*, the flavours of feeling a performance leaves (Google's [Sanskrit Lens](https://artsandculture.google.com/experiment/sanskrit-lens/1gG_LaG1uh-a6Q) explores them too). Each of the 30 scenes has its rasa: *adbhuta* (wonder) at the birth of the princes and the floating stones, *shringara* (love) at Sita's garland, *raudra* (fury) for Kaikeyi's boons and Lanka burning, *karuna* (compassion) for the exile and Jatayu, *bhayanaka* (fear) when Sita is taken, *veera* (courage) for the bridge and the battle, *shanta* (peace) for Guha, Shabari and Sita set free, *hasya* (joy) for Hanuman and Deepavali.

The rasa tints the light toward its colour (rose for love, blue for compassion, red for fury, saffron for courage), deepens the shadows for the sorrowful ones, plays a short phrase in its mood (karuna falls slowly, veera climbs, raudra strikes), and is named on the caption and on the Kavad's page.

## ✦ Make a film

<p align="center"><img src="docs/screenshots/film-reel.jpg" alt="A recorded Reel frame: chapter dots, the title card, the Mithila caption with its rasa, the raga at the bottom, the Setu mark" width="320" /></p>

**🎬 Make a film** (on the welcome card, in the journey controls and on the end card) records the story as a video you can share, straight from the browser, nothing to install:

| Choice | Options |
|---|---|
| Format | **Landscape 16:9** (1920×1080) or **Reel 9:16** (1080×1920) |
| Story | **The walk** or **the Kavad** |
| Length | **Short**, about 2 minutes at 3× pace with the music only, or **Full**, about 5 minutes, told aloud in Hindi by the storyteller |

- The world renders at the film's own size while it records (the page shows it letterboxed), so a Reel is a real vertical frame, not a crop.
- Every frame is composited with the story drawn in: a title card, the chapter dots, the caption card with its Kanda, Devanagari, scene and rasa, the raga of the hour, and a small Setu mark. The film reads without the page around it.
- The music is recorded with it: the raga, the drone, every scene's phrase and the bells.
- It saves as **MP4** where the browser can (Chrome, Edge, Safari), WebM otherwise, named like `setu-ramayana-walk-reel.mp4`.

It records in real time, so keep the tab open and in front. The approach follows [mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15) and [HyperFrames](https://github.com/heygen-com/hyperframes) (pages that are films), done in the browser with `canvas.captureStream()` and `MediaRecorder`.

## ✦ A pop-up page for every scene

Each of the 31 scenes rises as its own pop-up page behind the travellers, the way a pop-up book's page opens: on a small paper plinth, four layers stand up one after another.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/mithila-bow.jpg" alt="Mithila's page: Janaka watches as Shiva's bow snaps in Rama's hands and Sita lifts the garland" /></td>
    <td width="50%"><img src="docs/screenshots/ganga-boat.jpg" alt="The Ganga page: Guha's boat carries Rama, Sita and Lakshmana over paper waves" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Mithila</b>: the bow snaps; Sita lifts the garland</sub></td>
    <td align="center"><sub><b>Shringaverapura</b>: Guha ferries them across the Ganga</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/setu-stones.jpg" alt="The Setu page: stones written with Rama's name float on the waves while Nala and the vanaras build" /></td>
    <td width="50%"><img src="docs/screenshots/sanjeevani.jpg" alt="The Sanjeevani page: Hanuman flies across a moonlit Himalaya carrying the whole mountain" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>The Setu</b>: every stone written राम, and every stone floats</sub></td>
    <td align="center"><sub><b>Sanjeevani</b>: Hanuman brings back the whole mountain</sub></td>
  </tr>
</table>

1. **A painted arch**, coloured by the scene's rasa, with the sky of the moment: a sun, a moon and stars, fire, waves, a palace, a forest, mountains, a lotus or rays.
2. **A cut silhouette band**: palace domes, Lanka's towers, a tree line, hills, rocks or waves.
3. **The people and things of the scene**, cut out and moving: Shiva's bow snaps in Rama's hands and Sita lifts the garland; the yagna fire flickers; Guha's boat bobs across the Ganga with all four aboard; the golden deer leaps; Jatayu falls; Shabari offers her berries; the Setu stones float; Hanuman flies with the mountain; Kumbhakarna and Ravana topple.
4. **A cut paper frame** in front: grass, marigolds, lotuses, reeds, rocks, waves or flames.

The houses and trees standing where the page rises fold down out of its way and stand up again after, and the camera turns to frame the page with the travellers in front of it. Pages are written as data (`src/tableau.js`): a scene is a backdrop, a band, a frame and a cast list of who stands where and how they move.

## ✦ The storyteller

Every scene is told aloud **in Hindi by a woman storyteller**, and while she speaks the caption and the Kavad's painted pages are in Hindi too (choose *Silent* to read it in English instead). Turn her on or off on the welcome card (*Told in: हिन्दी · Silent*) or with the speech-bubble button in the tray (key **V**).

- **The most natural voice your device has.** Where the browser has a good Hindi woman's voice of its own (Chrome's *Google हिन्दी*, Edge's *Microsoft Swara*, Apple's *Lekha*), she speaks with it, free and with nothing to download, and each scene waits until she has finished.
- **Recordings everywhere else**, and always in films (the browser's speech cannot be recorded).

- **Scenes wait for the storyteller.** A scene holds until its line has been told, so nothing is cut off; Back and Next move on at once.
- **The music steps back** while the storyteller speaks (the harp and the tanpura duck under the voice), and comes back between lines.
- **Pause, Mute and Make a film all follow it**: the voice pauses with the story, goes quiet with Mute, and is recorded into films with the music.
- **Recorded, not generated in the browser.** The 31 lines (29 scenes, the Pushpaka and the homecoming) were rendered once with [OmniVoice](https://github.com/k2-fsa/OmniVoice) (k2-fsa, Apache-2.0, 600+ languages) and ship as small MP3s in `audio/narration/`. The narrator was *designed* from attributes (`female, middle-aged, moderate pitch`, with a Hindi reference line), not cloned from any real person, and then that one voice was cloned for every line so it never changes. If a recording is missing or blocked, the browser's own speech voice reads the line instead.

To re-record (once, about 2.5 GB of model):

```bash
python3.12 -m venv .venv && .venv/bin/pip install torch==2.8.0 torchaudio==2.8.0 omnivoice soundfile
.venv/bin/python tools/narrate.py              # renders what is missing
.venv/bin/python tools/narrate.py --only lanka-2 --force
```

The lines come straight from the story data (`src/world.js`, through `tools/lines.mjs`), so a changed scene only needs its line re-rendered.

**Free voice models we looked at**

| Model | Hindi | Licence | Notes |
|---|---|---|---|
| [OmniVoice](https://github.com/k2-fsa/OmniVoice) (used) | yes, and 600+ languages | Apache-2.0 | Voice design from attributes, zero-shot cloning; runs on a Mac (MPS). [omnivoice.app](https://omnivoice.app) is a paid hosted version of it |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | yes (`hf_alpha`, `hm_omega`…) | Apache-2.0 | Tiny; [kokoro-js](https://www.npmjs.com/package/kokoro-js) runs in the browser (~80 MB), a good choice for live, user-typed text |
| [IndicF5](https://huggingface.co/ai4bharat/IndicF5) | yes, 11 Indian languages | check the model card | AI4Bharat; strong Indian prosody, needs a reference voice |
| [SPRINGLab F5-Hindi](https://huggingface.co/SPRINGLab/F5-Hindi-24KHz) | yes | CC-BY-4.0 | F5-TTS fine-tuned on Hindi |
| [Indic Parler-TTS](https://huggingface.co/ai4bharat/indic-parler-tts) | yes, 20+ Indian languages | Apache-2.0 | Describe the voice in words; good next step for Tamil, Telugu, Bengali subtitles-with-voice |
| [MMS-TTS-hin](https://huggingface.co/facebook/mms-tts-hin) | yes | CC-BY-NC-4.0 | Meta's massively multilingual TTS; non-commercial |
| [Web Speech API](https://developer.mozilla.org/docs/Web/API/SpeechSynthesis) | depends on the device | built in | No download at all; voices vary by browser and OS (used as the fallback) |

## ✦ A living world

Ideas taken from the reference repos ([papercraft](https://github.com/xikhar/papercraft), [diorama](https://github.com/educlopez/diorama), [anidoodle](https://github.com/alexgreensh/anidoodle), [mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15)) and made the epic's own:

- **The road is paper.** The route is a raised strip of torn kraft card with a pale cut edge and a cream stitch down the middle; the part already walked is laid over in saffron, and the road breaks where the boat and the Setu carry them across the water.
- **The land is cut sheets.** Every patch of ground is a sheet of card with real thickness, a hand-cut outline and a paler cut edge, stacked so each layer throws a small shadow on the one below.
- **The map inks itself in.** On the first screen the map is drawn in the order an artist works: the border, then the watercolour washes, the rivers flowing west to east, the coast, Lanka, the little sketched trees and hills, the fourteen places one after another in story order, the labels, the title and the compass.
- **Every land has its weather** (the papercraft kit's `paper-life`): marigold petals drift over Kosala, leaves fall in the Dandaka forest, the monsoon rains at Kishkindha (where the epic waits out the rains), mist lies on the rivers at dawn, fireflies come out at night, cloud shadows slide over the land by day, and paper butterflies and pollen hang in the air.
- **Creatures with a behaviour:** deer are shy and bound away when Rama comes near, cows and elephants graze, peacocks wander, monkeys hop about; smoke curls from the chimneys of the houses that have risen.
- **Tap anything and it acts** (diorama's tap-to-trigger). Hover shows its name and what a tap does: break Shiva's bow, send the golden deer running, let Guha's boat cross the Ganga, make Hanuman leap, light a diya, bring Ravana down, make a peacock dance, open a lotus, shake a tree for its fruit, ring the temple bell, or call down a shower of flowers over the palace.
- **A camera shot for every scene** (cue sheets after mg-styles-15), chosen by its rasa: a slow push-in for love, a happy orbit for joy, low and close for compassion, a tight tremor for fury, a crane up for courage, a rising orbit for wonder, wide and still for peace; and shots written by hand for the bow breaking, Hanuman's leap across the ocean, the Setu over the water, the Sanjeevani mountain and Ravana's fall.
- **Each Kanda's title drops in** like a paper banner as the story enters it, in English and Devanagari (and into films too).
- **The Kavad's pages write themselves**, letter by letter, as each scene begins; your drawn path is laid as a tapered brush stroke.

## ✦ The cast

Twenty-nine characters, each a folk-print paper puppet (Pattachitra colours, beards, crowns, topknots, bows, maces, an axe, a sword, ten heads), standing at their own place in the story. Hover any of them for their name in English and Devanagari.

| Place | Characters |
|---|---|
| Everywhere | **Rama**, **Sita**, **Lakshmana**; **Hanuman** from Kishkindha on |
| Mithila | King **Janaka**, Sage **Vishwamitra**, **Parashurama** (axe) |
| Ayodhya | King **Dasharatha**, Queen **Kausalya**, Queen **Kaikeyi**, **Manthara**, **Shatrughna** |
| Shringaverapura | **Guha** the boatman, with his boat |
| Prayag | Sage **Bharadwaja** |
| Chitrakoot | **Bharata**, carrying the sandals |
| Agastya's ashram | Sage **Agastya** |
| Panchavati | **Shurpanakha**, **Ravana** (ten heads), **Maricha** the golden deer |
| Jatayu | **Jatayu**, the vulture king |
| Lake Pampa | **Shabari** |
| Rishyamukha | **Sugriva** |
| Kishkindha | **Vali**, **Angada**, **Jambavan**, **Sampati** |
| Rameswaram | **Vibhishana**, **Nala** with a stone, the vanaras |
| Lanka | **Ravana** (a giant), **Kumbhakarna** (bigger still), **Indrajit**, Queen **Mandodari** |
| Ashoka Vatika | **Sita**, waiting in the grove |

## ✦ The story

| Kanda | Place | Scenes |
|---|---|---|
| Bala | **Mithila** | The four princes are born · Vishwamitra, Tataka and Ahalya · Shiva's bow breaks, Sita's garland · Parashurama bows |
| Ayodhya | **Ayodhya** | Manthara and Kaikeyi's two boons · Rama leaves with Sita and Lakshmana |
| Ayodhya | **Shringaverapura** | Guha ferries them across the Ganga |
| Ayodhya | **Prayag** | Sage Bharadwaja welcomes them where the Ganga meets the Yamuna |
| Ayodhya | **Chitrakoot** | Dasharatha dies, Bharata comes · Bharata carries the sandals to Nandigram |
| Aranya | **Agastya's ashram** | The sage who drank the ocean gives Rama divine weapons |
| Aranya | **Panchavati** | Shurpanakha · the golden deer, Sita taken |
| Aranya | **Jatayu** | The vulture king fights Ravana and falls |
| Aranya | **Lake Pampa** | Kabandha points the way · Shabari's berries |
| Kishkindha | **Rishyamukha** | Sugriva hides from Vali and sends Hanuman to meet the strangers |
| Kishkindha | **Kishkindha** | Hanuman and Sugriva · Vali falls · Sampati sees Sita |
| Sundara | **Rameswaram** | Hanuman's leap and Rama's ring · Lanka burns · Vibhishana crosses over · the Setu is built |
| Yuddha | **Lanka** | Kumbhakarna and Indrajit · the Sanjeevani mountain · Ravana falls, Vibhishana is crowned |
| Yuddha | **Ashoka Vatika** | Rama and Sita together again · the vanaras dance, the Pushpaka waits |
| Uttara | **Ayodhya again** | The Pushpaka flies home; coronation; Deepavali |

Retold briefly in our own words, after Valmiki. Public-domain translations for further reading: R. T. H. Griffith's verse *Rámáyan of Válmíki* ([Project Gutenberg #24869](https://www.gutenberg.org/ebooks/24869)), R. C. Dutt's condensed *Ramayana and Mahabharata*, and J. C. Oman's *The Great Indian Epics* ([#73417](https://www.gutenberg.org/ebooks/73417)).

## ✦ Four crafts

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/wool.jpg" alt="Mithila in needle-felted wool on a knitted ground" /></td>
    <td width="50%"><img src="docs/screenshots/clay.jpg" alt="Rameswaram in claymation clay: rounded slabs, soft highlights" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Wool</b>: needle felt and knit</sub></td>
    <td align="center"><sub><b>Clay</b>: claymation plasticine</sub></td>
  </tr>
</table>

| Craft | Inspired by | How it is made |
|---|---|---|
| **Paper** | Sanjhi papercut of Braj | The papercraft kit's matte paper lighting, printed cut edges, thin card |
| **Wool** | Needle-felted dioramas | Puffy bevelled bodies, fibre sheen (`MeshPhysicalMaterial.sheen`), a fibre normal map, two **fur shells** clipped by a fibre alpha for fuzzy silhouettes, a knitted stockinette ground, plum cloth |
| **Clay** | Claymation plasticine | Thick, fully rounded slabs, procedural thumbprint dents in the normal map, soft highlights, a room environment for gentle reflections |
| **Wood** | Channapatna lac-turned toys | Rounded turned edges, glossy clearcoat lacquer over a wood-grain normal map |

Every piece keeps its print; a craft swaps its body (new rounded geometry, cached), its material and the ground's weave. Switching takes about a second and never reloads the world. The choice is remembered, and `?style=wool` links straight to one.

## ✦ Quick start

> **Requires** only a browser and any static file server. No npm install, no build.

```bash
git clone https://github.com/ImliStack/Setu-Ramayana-3D.git
cd Setu-Ramayana-3D
python3 tools/serve.py 5195 .   # → http://localhost:5195 (a static server that never caches, so edits always reload)
```

three.js r187 loads from jsDelivr through the page's import map; fonts from Google Fonts.

| URL | What it does |
|---|---|
| `/` | Welcome card |
| `/?style=wool` (`paper`, `wool`, `clay`, `wood`) | Opens in that craft |
| `/#p=…` | Opens a shared path, ready to begin |

Deploy to Cloudflare Workers (static assets, Node 22):

```bash
python3 tools/stamp.py      # version every module URL (?v=<content hash>) so browsers never mix old and new files
npx wrangler deploy
```

`wrangler.jsonc` serves the folder; `.assetsignore` keeps the docs, demo film and git out of the upload. Run `tools/stamp.py` after every code change you ship: it rewrites the import map in `index.html` so each `./src` and `./lib` module, the stylesheet and the entry script carry the code's hash.

## ✦ How it works

```
index.html          the page: brand, welcome, draw card, chapter strip, controls, caption, end card
style.css           cut-paper UI: folk border sheets, pushable card buttons (shadow, edge, face), hover tags
src/main.js         renderer and lens, the map, patches and rivers, the world along a path, moods,
                    camera, drawing, story beats and their animations, Pushpaka, lanterns, hover, crafts
src/world.js        the map: rivers, coast, Lanka, the fourteen places and their scenes, land types, the pencil print
src/pieces.js       every piece: trees, animals, houses, temples, figures, ships, Pushpaka, Jatayu, Ravana
src/film.js         make a film: film-size rendering, the story drawn into each frame, MediaRecorder with the music
src/kavad.js        Kavad mode: the painted box, crest, door pairs on hinges, live windows, story pages, the shrine
src/styles.js       the four crafts: procedural textures, material variants, rounded geometry, wool shells
src/life.js         the living world: regional weather, flyers, mist, cloud shadows, critters, chimney smoke, bursts
src/audio.js        ragas by the hour, rasa phrases, harp, tanpura drone, bells, paper flaps and button ticks
tools/serve.py      a no-cache static server for local work
tools/stamp.py      versions every module URL in index.html before a deploy
lib/                the papercraft kit (MIT, xikhar/papercraft): paper, cards, hinges, springs, lens, sound
docs/               logo and screenshots
```

- **Pieces are printed once, cloned many times.** Each kind is cut in 1-3 seeded variants (~70 prints, about 5 s, in the background behind the welcome card); the world places ~800 clones that share geometry and materials.
- **Everything rises on a hinge** (`hinge` + `FlapSpring` from the kit): a fast rise with 8-15 % overshoot and a quiver, wind sway on trees, a wiggle on hover.
- **The path** is Chaikin-smoothed and resampled every 0.5 units; stones, diyas, the footpath and the music are all placed by arc length along it.
- **The lens** is the kit's `PaperPost`: tilt-shift depth of field, contact shadows tinted by the light, haze and grade, and it follows the travellers.
- **Moods** blend dawn, day, golden hour, dusk and night by journey progress: key, fill, sky, shadow tint, exposure, window glow.

## ✦ Roadmap

**Next for Setu**
- [x] **Kavad mode**: the story as a painted story-shrine, door by door
- [x] Wool: fuzzy silhouette fins, felt stars and fairy lights
- [x] **Rasa and raga**: ragas by the hour, a rasa for every scene
- [ ] Shadow-puppet night: the scenes replayed as glowing Tholu Bommalata puppets behind a lamp-lit screen
- [ ] Ganjifa cards: a round painted card for every scene to collect
- [x] **The storyteller**: every scene told aloud in English or Hindi (OmniVoice), with Hindi captions and Kavad pages
- [ ] More languages: Tamil, Telugu, Bengali and Marathi captions and voices (Indic Parler-TTS)
- [ ] Felt stars and fairy lights on the wool cloth; terracotta (Bankura) and Kalamkari as more crafts
- [ ] A shell-texture fuzz for the wool ground tiles' edges, and clay patches as raised slabs
- [x] **Make a film**: the walk or the Kavad as an MP4, landscape or Reel, with its music
- [ ] Deterministic offline render (fixed clock, frame by frame) for 4K films via the papercraft kit's `capture.py`
- [ ] Multiplayer paths: two people draw, and two journeys meet at the Setu
- [ ] Mobile performance mode (fewer shadows, lighter crafts) and a reduced-motion journey
- [ ] A printable map: download the inked map, and the pieces as cut-out sheets to make at home
- [ ] Scene cards with sources: each scene linked to its sarga in Valmiki

**More stories like this** (same engine, new maps)
- **Mahabharata**: Hastinapura to Kurukshetra, the dice hall, the exile in the forest, the Gita on the battlefield
- **Krishna Leela in Sanjhi**: Mathura, Gokul, Vrindavan and the Yamuna, made in the paper stencils Sanjhi is cut for
- **Dashavatara**: ten avatars as ten pop-up pages, from Matsya in the flood to Kalki
- **Panchatantra and Jataka tales**: small animal stories, one diorama each, for children
- **The Buddha's road**: Lumbini, Bodh Gaya, Sarnath and Kushinagar
- **Shiva's family in Kailash**, **Ganga's descent**, **Durga and Mahishasura** for Navratri
- **Your own story**: upload your places and words, and draw the road between them (weddings, travel diaries)

## ✦ Data & credits

| Source | What | Licence / terms |
|---|---|---|
| [xikhar/papercraft](https://github.com/xikhar/papercraft) | Paper, cards, hinges, springs, lens, paper sounds and felt piano (`lib/`) | MIT |
| [three.js](https://threejs.org) | 3D rendering, `RoomEnvironment` | MIT |
| Google Fonts | Cormorant Garamond, Kalam | OFL |
| [OmniVoice](https://github.com/k2-fsa/OmniVoice) | The storyteller's voice, rendered offline into `audio/narration/` | Apache-2.0 |
| Valmiki Ramayana | The story, retold in our own words; see the public-domain translations above | Public domain |
| Research | [Josh Comeau's 3D button](https://www.joshwcomeau.com/animation/3d-button/) for the pushable buttons; [three.js sheen](https://discourse.threejs.org/t/fabric-shader-on-threejs/33516) and [shells and fins](https://developer.download.nvidia.com/SDK/10.5/direct3d/Source/Fur/doc/FurShellsAndFins.pdf) for wool; Ajanta ship and mayurpankhi references from [LACMA](https://collections.lacma.org/node/243991) | for reference |

Every piece, print and texture is drawn in code: there are no images in the app except its logo. The Hindi lines are our own retelling, written for Setu.

<div align="center">
<br />
<sub>Made with care by <a href="https://imlistack.com">ImliStack</a> · more projects at <a href="https://imlistack.com">imlistack.com</a> · <a href="https://github.com/ImliStack">GitHub</a></sub>
</div>
