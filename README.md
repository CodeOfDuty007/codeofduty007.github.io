# Nikhil Khurana

[Ride or run the route](https://codeofduty007.github.io/) · [One-page résumé](Nikhil-Khurana-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/nikhil-khurana-96496531b/) · [GitHub](https://github.com/CodeOfDuty007)

<a href="https://codeofduty007.github.io/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/social.jpg">
    <img src="assets/route-preview.webp" alt="Tour the interactive résumé. Ride past an alpine lake, try the Swift app demos and run the night climb to the summit." width="100%">
  </picture>
</a>

I build native Swift apps. I designed this portfolio as a virtual 50 km mountain course inspired by cycling and ultrarunning. The distances mark chapters of the résumé.

## Explore

Scroll, swipe in either direction, use the arrow keys, or drag the elevation profile. Choose **Ride** or **Run**, or select the athlete to change sports. When you leave the choice open, the cyclist switches to running on the night climb. The route map jumps directly to any checkpoint. Home and End go to the trailhead and summit. Escape closes a detail view.

| Distance | Checkpoint | What to try |
| --- | --- | --- |
| 0 km | [Trailhead](https://codeofduty007.github.io/#trailhead) | Pick a sport and start moving. |
| 8 km | [Zest](https://codeofduty007.github.io/#zest/details) | Convert a summit image and download the result. |
| 17 km | [Buddy Notes](https://codeofduty007.github.io/#buddy-notes/details) | Match each task to the moment it was agreed on. |
| 28 km | [NotchStation](https://codeofduty007.github.io/#notchstation/details) | Run a ten-second focus session. |
| 42 km | [Photo study](https://codeofduty007.github.io/#research/details) | Compare feature impact with measured error reduction. |
| 50 km | [Summit](https://codeofduty007.github.io/#summit) | Get in touch or start again. |

The samples run in the browser. Zest converts only the bundled file on your device. Buddy Notes uses a fictional transcript. NotchStation is my fork of [Boring Notch](https://github.com/TheBoredTeam/boring.notch). The [photo study](https://github.com/CodeOfDuty007/Shapley_reg_PhotoAnalysis/blob/main/results/holdout_metrics.json) uses 2,500 held-out photos.

## Run locally

Serve this directory over HTTP with `python3 -m http.server 8080 --bind 127.0.0.1` and visit [localhost:8080](http://127.0.0.1:8080/). The site uses standard HTML, CSS, Canvas 2D and Web Audio. It has no build step, tracking scripts, cookies or external runtime dependencies. GitHub Pages serves the root of the `main` branch.

- `index.html` contains the six chapters, dialogs, evidence links, metadata, and a text edition for printing or browsing without JavaScript.
- `style.css` handles the interface, map, responsive layout, contrast modes and print rules.
- `js/route.js` handles gestures, keyboard input, history, progress, focus and reduced motion.
- `js/scenery.js` composites the sky, moving peaks, lake, forest, trail and foreground effects.
- `js/athlete.js` draws the articulated cyclist and runner. Motion and sound respond to the pace of travel.
- `js/demos.js` runs the three interactive project samples. `js/sound.js` generates the soundscape only when enabled.

The site animation can be paused at any time. System reduced-motion preferences start the route paused. Every checkpoint and demonstration remains available. The PDF opens independently of the interactive route.

## Credits

The mountain relief, trees, trail textures, map and character are original procedural illustrations. [Anton](assets/anton-LICENSE.txt), [Geist](assets/geist-LICENSE.txt) and [IBM Plex Mono](assets/plex-LICENSE.txt) are self-hosted under the SIL Open Font License. The interface includes [Lucide](assets/lucide-LICENSE.txt) icons and the GitHub and Swift marks from [Simple Icons](https://simpleicons.org/). Brand marks belong to their respective owners.
