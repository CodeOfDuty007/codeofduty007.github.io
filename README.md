# Nikhil Khurana

[Ride or run the route](https://codeofduty007.github.io/) · [My story](https://codeofduty007.github.io/#interests/details) · [One-page résumé](https://codeofduty007.github.io/Nikhil-Khurana-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/nikhil-khurana-96496531b/) · [GitHub](https://github.com/CodeOfDuty007)

<a href="https://codeofduty007.github.io/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/social.jpg">
    <img src="assets/route-preview.webp" alt="A ride across nine mountain checkpoints, from my field journal and Swift demos to an ultrarunning-inspired night climb." width="100%">
  </picture>
</a>

I build Swift apps for Mac and iPhone. I like putting a tool right where you need it, whether that’s a file converter under the pointer or a way to check who agreed to a deadline in a meeting. I use Python to test questions about photos and language models, too.

Cycling, running and ultramarathons inspired this fictional 50 km course. The distances mark chapters of the résumé.

## Explore the route

Scroll, swipe, use the arrow keys or drag the elevation profile. Choose **Ride** or **Run**, or select the athlete to switch sports. If you leave the choice open, the cyclist starts running on the night climb. The route map jumps to any checkpoint. Home and End go to the trailhead and summit. Escape closes a detail view.

| Distance | Checkpoint | What to try |
| --- | --- | --- |
| 0 km | [Trailhead](https://codeofduty007.github.io/#trailhead) | Pick a sport and start moving. |
| 4 km | [About me](https://codeofduty007.github.io/#interests/details) | Read about my interests in interaction design, speech and machine learning. |
| 8 km | [Zest](https://codeofduty007.github.io/#zest/details) | Convert a summit image and download the result. |
| 17 km | [Buddy Notes](https://codeofduty007.github.io/#buddy-notes/details) | Match a task to the moment it was agreed on. |
| 22 km | [Highlights](https://codeofduty007.github.io/#highlights/details) | Compare speaker assignment results and follow two fixes into the code. |
| 28 km | [NotchStation](https://codeofduty007.github.io/#notchstation/details) | Run a ten-second focus session. |
| 35 km | [Beyond code](https://codeofduty007.github.io/#outside/details) | Choose a dawn ride or a night run and see my hackathon and creative coding projects. |
| 42 km | [Photo study](https://codeofduty007.github.io/#research/details) | Compare feature impact with measured error reduction. |
| 50 km | [Summit](https://codeofduty007.github.io/#summit) | Get in touch or start again. |

**My story** opens the journal from any stop. Use the four tabs or the left and right arrow keys to turn the pages. The [more work](https://codeofduty007.github.io/#journal/work) page covers Chatterbox, HTML to Webflow, HotelOS and model evaluation.

## Behind the projects

The samples run in the browser. Zest converts only the bundled file on your device. Buddy Notes uses a fictional transcript. The [speaker evaluation](https://github.com/CodeOfDuty007/lenskarthack/blob/main/BuddyNotesIOS/Speaker-evaluation.md) is a separate team test on 36 synthetic recordings. The comparison includes only the 3,526 words that aligned to the references.

NotchStation is my fork of [Boring Notch](https://github.com/TheBoredTeam/boring.notch). Chatterbox is my fork of [VoiceInk](https://github.com/Beingpax/VoiceInk). The [photo study](https://github.com/CodeOfDuty007/Shapley_reg_PhotoAnalysis/blob/main/results/holdout_metrics.json) uses 2,500 held-out photos.

## Run locally

Serve this folder with `python3 -m http.server 8080 --bind 127.0.0.1` and visit [localhost:8080](http://127.0.0.1:8080/). GitHub Pages serves the root of the `main` branch. The site uses HTML, CSS, Canvas 2D and Web Audio. It has no build step, tracking scripts, cookies or external runtime dependencies.

- `index.html` contains the nine chapters, personal journal, demos, evidence links, metadata and text edition for printing or browsing without JavaScript.
- `style.css` handles the responsive layout, journal, map, high contrast and print rules.
- `js/route.js` handles gestures, keyboard input, history, journal tabs, progress, focus and reduced motion.
- `js/scenery.js` draws the sky, peaks, lake, forest, trail, balloons, cable cars and constellation.
- `js/athlete.js` draws the articulated cyclist and runner. Motion and sound respond to the pace of travel.
- `js/demos.js` runs the three interactive project samples. `js/sound.js` generates the soundscape only when enabled.

The site animation can be paused at any time. System reduced-motion preferences start the route paused. Every checkpoint and demonstration remains available. The PDF opens independently of the interactive route.

## Credits

The mountain relief, trees, trail textures, journal patches, map and character are original procedural illustrations. [Anton](assets/anton-LICENSE.txt), [Geist](assets/geist-LICENSE.txt) and [IBM Plex Mono](assets/plex-LICENSE.txt) are self-hosted under the SIL Open Font License. The interface includes [Lucide](assets/lucide-LICENSE.txt) icons and the GitHub and Swift marks from [Simple Icons](https://simpleicons.org/). Brand marks belong to their respective owners.
