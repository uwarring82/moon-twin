# The Moon now

Open [Moon Twin](https://uwarring82.github.io/moon-twin/) to view the live globe. The [visitor guide](https://uwarring82.github.io/moon-twin/index.html), [landing sites](https://uwarring82.github.io/moon-twin/#landing-sites) and [films](https://uwarring82.github.io/moon-twin/#tours) remain directly accessible. With JavaScript disabled, the main address opens the guide.

The opening view follows the disk as seen from Earth’s centre with lunar north up. Watch the moving boundary between day and night or turn the Moon to inspect the far side. Drag to rotate. Pinch or double-tap to zoom around a point. Zoom reaches 6× on phones and stops earlier on larger screens to limit softness. A tap reveals controls for four seconds. The crescent button returns to the current Earth-facing view.

**Explorer** offers two ways to visit a landing site. The target icon centres the globe on the site at the current UTC. The mission name opens the surface explorer at its own selected daylight epoch. The keyboard equivalents are Tab or Enter for controls, the arrow keys to rotate, + and − to zoom, Home to reset and Escape to dismiss.

## What is live

The clock reads the browser’s system time in UTC every second. It has no separate network clock correction. The geometry refreshes about every ten seconds, every second near a possible eclipse and immediately after returning to the tab. Rotating the globe holds the chosen lunar coordinates while sunlight continues to change. The information panel always reports the geometric illuminated fraction as seen from Earth, before eclipse shading.

The [sky calculation](../explorer/globe-sky.mjs) uses the same Astronomy Engine 2.1.19 lunar frame as the surface explorer. The initial geocentric orthographic view includes libration. An observer’s local horizon, parallactic angle, light time from the Moon and weather are outside its scope. During lunar eclipses the renderer estimates direct sunlight from the unobscured solar disk at each surface point. It omits refraction through Earth's atmosphere.

## What is measured

The [map recipe and checksums](lunar-texture.md) trace brightness and relief to NASA’s [LROC and LOLA products](https://science.nasa.gov/svs/cgi-moon-kit/). The equatorial sampling is about 2.67 km per texel. The Moon has a spherical outline. Slopes change the local incidence angle. The renderer does not trace shadows across distant mountains. Silver and champagne tones, 1.55× slope enhancement, display contrast and dim blue fill on unlit terrain are illustrative. This is a simulation, not a live photograph or a calibrated radiance map.

The [72-name selection](globe-names.md) uses IAU feature centres on both hemispheres. Above 2.1×, up to two names fade in, retaining international spelling. Browser preferences select English, German, French, Spanish or Simplified Chinese, with English as fallback.

## Verification

Run `node --test tools/check_globe*.mjs tools/check_sky.mjs` from the repository root. Tests cover USNO primary phases, agreement with surface-site directions after parallax, the 14 March 2025 eclipse, slope orientation, gesture anchoring, locale selection, label placement and all four launch paths. The [assumptions register](assumptions.html#live-moon) records parameter choices, limits and open calibration questions.

The north-up camera, gesture handling, annotation layout, typography and rendering infrastructure adapt [Earth Twin’s entrance](https://github.com/uwarring82/earth-twin/tree/4163cecbb1636642b85232df7ceb96576dffe9a6/src). The Moon has its own surface data and lighting model.
