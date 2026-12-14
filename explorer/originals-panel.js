// The originals panel. It needs no WebGL and talks to the explorer only through
// the moon:utc, moon:artifact and moon:set-utc window events.
import {
  ARTIFACTS, MOONWALK, getLabel, radioAt, radioTime, selectOriginals,
} from "./originals.mjs";

const MINUTE = 60000;
const PHOTO_LIMIT = 12;
const DEFAULT_TIME = Date.parse("1969-07-21T03:59:00Z");
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const labels = new Map(ARTIFACTS);

function insideMoonwalk(ms) {
  return ms >= MOONWALK.start && ms <= MOONWALK.end;
}

function externalLink(value, text) {
  if (!value) return null;

  let url;
  try {
    url = new URL(value, document.baseURI);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const link = document.createElement("a");
  link.href = url.href;
  link.rel = "noreferrer";
  link.textContent = text;
  return link;
}

function photoItem(photo) {
  const li = document.createElement("li");
  const record = externalLink(photo.library_url, "NASA record");
  const gateway = externalLink(photo.jsc_url, "JSC Gateway");

  if (photo.thumbnail) {
    const img = document.createElement("img");
    img.src = new URL("../" + photo.thumbnail, import.meta.url).href;
    img.loading = "lazy";
    img.width = 150;
    img.height = 150;
    img.alt = photo.library_title
      ? `${photo.frame}: ${photo.library_title}`
      : `Apollo 11 photograph ${photo.frame}`;

    if (record) {
      const thumbnailLink = record.cloneNode(false);
      thumbnailLink.append(img);
      li.append(thumbnailLink);
    } else {
      li.append(img);
    }
  }

  const caption = document.createElement("div");
  caption.textContent = [
    photo.frame,
    `station GET ${photo.station_get}`,
    photo.library_title,
  ].filter(Boolean).join(" · ");
  li.append(caption);

  if (record) li.append(record);
  if (record && gateway) li.append(" · ");
  if (gateway) li.append(gateway);
  return li;
}

function documentItem(doc) {
  const li = document.createElement("li");
  li.append(
    externalLink(doc.url, doc.title) ?? doc.title,
    ` — ${doc.publisher}. ${doc.about}`,
  );
  return li;
}

async function fetchJSON(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function init() {
  const panel = document.querySelector("#originals");
  if (!panel) return;

  for (const button of document.querySelectorAll("[data-open-originals]")) {
    button.addEventListener("click", () => {
      panel.open = true;
      panel.querySelector("summary").focus();
    });
  }

  const slider = panel.querySelector("#originals-time");
  const clock = panel.querySelector("#originals-clock");
  const object = panel.querySelector("#originals-object");
  const status = panel.querySelector("#originals-status");
  const photoList = panel.querySelector("#originals-photos");
  const documentList = panel.querySelector("#originals-documents");

  const showAll = document.createElement("button");
  showAll.type = "button";
  showAll.hidden = true;
  photoList.after(showAll);

  slider.min = "0";
  slider.max = String((MOONWALK.end - MOONWALK.start) / MINUTE);
  slider.step = "1";

  for (const [id, label] of ARTIFACTS) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = label;
    object.append(option);
  }

  const params = new URLSearchParams(window.location.search);
  const requestedTime = Date.parse(params.get("time") ?? "");
  const requestedObject = params.get("artifact");
  object.value = labels.has(requestedObject) ? requestedObject : "";

  let data;
  let photoKey;
  let documentKey;
  let remainingPhotos = [];

  // While the visitor drags, the explorer's running clock must not move the slider.
  let editing = false;
  const sliderTime = () => MOONWALK.start + Number(slider.value) * MINUTE;
  const setSlider = (ms) => {
    slider.value = String(Math.round((ms - MOONWALK.start) / MINUTE));
  };

  function updateClock() {
    const ms = sliderTime();
    const date = new Date(ms);
    const iso = date.toISOString();
    clock.textContent =
      `${iso.slice(8, 10)} ${MONTHS[date.getUTCMonth()]} ` +
      `${date.getUTCFullYear()} ${iso.slice(11, 16)} UTC · GET ${getLabel(ms)}`;
    slider.setAttribute("aria-valuetext", clock.textContent);
  }

  // A player for original recordings that are placed on the mission clock. A
  // track is one stretch of a file with a single start time.
  function makeTape({ key, intro, none, failed }) {
    const player = panel.querySelector(`#originals-${key}`);
    const play = panel.querySelector(`#originals-${key}-play`);
    const follow = panel.querySelector(`#originals-${key}-follow`);
    const message = panel.querySelector(`#originals-${key}-status`);
    const links = panel.querySelector(`#originals-${key}-links`);
    const label = play.textContent;
    let shown = intro ?? message.textContent;
    const introText = shown;

    const tracks = () => data?.[key].tracks ?? [];
    const loaded = () => tracks().filter(({ url }) => url === player.dataset.url);
    // The track under the playback position; none between the scenes of a file.
    const current = () => loaded().find((track) =>
      player.currentTime >= track.from_s && player.currentTime < track.duration_s);
    const say = (text) => { message.textContent = text; };
    const upcoming = () => tracks()
      .filter((track) => radioTime(track, track.from_s) > sliderTime())
      .sort((a, b) => radioTime(a, a.from_s) - radioTime(b, b.from_s))[0];

    function load(track) {
      if (player.dataset.url !== track.url) {
        player.src = track.url;
        player.dataset.url = track.url;
      }
    }

    function renderTape() {
      if (!data) return;
      const at = radioAt(tracks(), sliderTime());
      const next = at ? null : upcoming();
      play.hidden = !at && !next;
      play.textContent = next
        ? `${label.replace("from this time", "from")} ${getLabel(radioTime(next, next.from_s))} GET` : label;
      const text = at ? (at.track.title ?? introText) : !player.hidden ? introText : none;
      // Written only when it changes, so that a playback message stays readable.
      if (text !== shown) say(shown = text);
    }

    play.addEventListener("click", () => {
      let at = radioAt(tracks(), sliderTime());
      if (!at) {
        const next = upcoming();
        if (!next) return;
        at = { track: next, position: next.from_s };
        setSlider(radioTime(next, next.from_s));
        updateClock();
        render();
      }
      for (const other of tapes) if (other.player !== player) other.player.pause();
      film.pause();
      load(at.track);
      // Set before the metadata has loaded, this is where playback starts.
      player.currentTime = at.position;
      player.hidden = false;
      follow.closest("label").hidden = false;
      // Bring the scene to the recording's time before it starts to follow.
      if (follow.checked) {
        window.dispatchEvent(new CustomEvent("moon:set-utc", {
          detail: { utc: new Date(radioTime(at.track, at.position)).toISOString() },
        }));
      }
      player.play().catch((error) => {
        if (error.name === "AbortError") return;
        say("The recording did not start. Use the player, or the link below.");
      });
    });

    // The players' own controls can start one while the other runs.
    player.addEventListener("play", () => {
      if (player.paused) return;
      for (const other of tapes) if (other.player !== player) other.player.pause();
      film.pause();
    });

    player.addEventListener("error", () => {
      delete player.dataset.url;
      say(failed);
    });

    player.addEventListener("timeupdate", () => {
      if (!follow.checked || player.paused || editing) return;
      const track = current();
      if (!track) {
        if (loaded().length && player.currentTime < loaded()[0].from_s) {
          say("This part of the recording is not placed in time, so the scene does not follow it.");
        }
        return;
      }
      // Clears a notice left over from a stretch that is not placed in time.
      const title = track.title ?? introText;
      if (message.textContent !== title) say(shown = title);
      const ms = radioTime(track, player.currentTime);
      if (!insideMoonwalk(ms) ||
          Math.round((ms - MOONWALK.start) / MINUTE) === Number(slider.value)) return;
      setSlider(ms);
      updateClock();
      render();
      window.dispatchEvent(new CustomEvent("moon:set-utc", {
        detail: { utc: new Date(ms).toISOString() },
      }));
    });

    // The next tape takes over where this one ends.
    player.addEventListener("ended", () => {
      const all = tracks();
      const last = loaded().at(-1);
      const next = last && all[all.indexOf(last) + 1];
      if (!next) return;
      load(next);
      player.currentTime = radioAt([next], radioTime(last, last.duration_s))?.position ?? next.from_s;
      player.play().catch(() => {});
    });

    return {
      player,
      render: renderTape,
      fill(source, linkList) {
        if (source) links.replaceChildren(...linkList);
      },
      // A new time moves a running recording with it, or stops it.
      seek() {
        if (player.paused) return;
        const at = radioAt(tracks(), sliderTime());
        if (at?.track.url === player.dataset.url) player.currentTime = at.position;
        else player.pause();
      },
      // A visitor who moves the scene far from the recording stops the following.
      watchClock(ms) {
        if (player.paused || !follow.checked) return;
        const track = current();
        if (track && Math.abs(radioTime(track, player.currentTime) - ms) > 3 * MINUTE) {
          follow.checked = false;
        }
      },
    };
  }

  const tapes = [
    makeTape({
      key: "tv",
      none: "No television scene is placed at this time.",
      failed: "The television could not be loaded from NASA.",
    }),
    makeTape({
      key: "radio",
      none: "No recording is indexed for this time.",
      failed: "The recording could not be loaded from the Internet Archive.",
    }),
  ];
  const [tv, radio] = tapes;

  // The 16 mm reel has no time code; it only takes its turn with the players.
  const film = panel.querySelector("#originals-film");
  film.addEventListener("play", () => {
    for (const tape of tapes) tape.player.pause();
  });

  function render() {
    if (!data) return;
    for (const tape of tapes) tape.render();

    const artifact = object.value;
    const { photos, photoBasis, documents } = selectOriginals(data, {
      utcMs: sliderTime(),
      artifact,
    });

    const basis = photoBasis === "caption"
      ? `Photographs whose NASA caption names the ${labels.get(artifact)}; the slider does not filter them`
      : "Photographs taken at stations near this time (station times cover groups of frames)";
    if (status.textContent !== basis) status.textContent = basis;

    const nextPhotoKey = JSON.stringify(photos.map((photo) => photo.frame));
    if (nextPhotoKey !== photoKey) {
      photoList.replaceChildren(...photos.slice(0, PHOTO_LIMIT).map(photoItem));
      remainingPhotos = photos.slice(PHOTO_LIMIT);
      showAll.hidden = remainingPhotos.length === 0;
      showAll.textContent = `Show all ${photos.length}`;
      photoKey = nextPhotoKey;
    }

    const nextDocumentKey = JSON.stringify(documents.map((doc) => doc.source_id));
    if (nextDocumentKey !== documentKey) {
      documentList.replaceChildren(...documents.map(documentItem));
      documentKey = nextDocumentKey;
    }
  }

  showAll.addEventListener("click", () => {
    const fragment = document.createDocumentFragment();
    for (const photo of remainingPhotos) fragment.append(photoItem(photo));
    const first = fragment.firstChild?.querySelector("a");
    photoList.append(fragment);
    remainingPhotos = [];
    first?.focus();
    showAll.hidden = true;
  });

  slider.addEventListener("input", () => {
    editing = true;
    updateClock();
  });
  slider.addEventListener("blur", () => { editing = false; });
  slider.addEventListener("change", () => {
    editing = false;
    updateClock();
    render();
    for (const tape of tapes) tape.seek();
    window.dispatchEvent(new CustomEvent("moon:set-utc", {
      detail: { utc: new Date(sliderTime()).toISOString() },
    }));
  });

  object.addEventListener("change", render);

  window.addEventListener("moon:utc", (event) => {
    const utc = event.detail?.utc;
    if (typeof utc !== "string") return;
    const ms = Date.parse(utc);
    for (const tape of tapes) tape.watchClock(ms);
    if (editing || !insideMoonwalk(ms) ||
        Math.round((ms - MOONWALK.start) / MINUTE) === Number(slider.value)) return;
    setSlider(ms);
    updateClock();
    render();
  });

  window.addEventListener("moon:artifact", (event) => {
    const id = event.detail?.id;
    if (!labels.has(id)) return;
    object.value = id;
    render();
  });

  setSlider(insideMoonwalk(requestedTime) ? requestedTime : DEFAULT_TIME);
  updateClock();
  // Data is fetched when the menu is first opened, to keep it out of the 3D
  // view's start-up requests. A failed load is retried on the next opening.
  let loading = false;
  async function load() {
    if (!panel.open || data || loading) return;
    loading = true;
    status.textContent = "Loading original photographs and documents…";
    try {
      const [photoData, documentData, radioData, tvData] = await Promise.all([
        fetchJSON("../data/originals/apollo11-photos.json"),
        fetchJSON("../data/originals/apollo11-documents.json"),
        fetchJSON("../data/originals/apollo11-radio.json").catch(() => null),
        fetchJSON("../data/originals/apollo11-television.json").catch(() => null),
      ]);
      data = {
        photos: photoData.photos,
        documents: documentData.documents,
        radio: radioData ?? { tracks: [] },
        tv: tvData ?? { tracks: [] },
      };
      radio.fill(radioData, radioData && [
        externalLink(radioData.collection_url, "Recordings at the Internet Archive"), " · ",
        externalLink(radioData.transcript_url, "Air-to-ground transcript (PDF)"),
      ]);
      tv.fill(tvData, tvData && [externalLink(tvData.collection_url, "This film at the NASA library")]);
      render();
    } catch {
      status.textContent = "Could not load the original photographs and documents.";
    } finally {
      loading = false;
    }
  }

  panel.addEventListener("toggle", load);
  load();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
