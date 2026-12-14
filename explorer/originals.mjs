// Which original photographs and documents belong to a selected time or object.
// Object links come from the wording of NASA's own captions and from a curated
// document list; neither asserts that every relevant original is listed.
export const MOONWALK = {
  start: Date.parse("1969-07-21T02:32:00Z"),
  end: Date.parse("1969-07-21T05:17:00Z"),
};

export const ARTIFACTS = [
  ["eagle-descent", "Eagle descent stage"],
  ["flag", "Flag"],
  ["psep", "Passive seismometer"],
  ["lrrr", "Laser reflector"],
  ["tv-camera", "Television camera"],
  ["hasselblad", "Hasselblad camera"],
];

const captionPatterns = {
  "eagle-descent": /lunar module|\bLM\b/i,
  flag: /\bflag\b/i,
  psep: /seismic|seismometer|EASEP|scientific experiments package/i,
  lrrr: /laser|retro-?reflector|LRRR|EASEP|scientific experiments package/i,
  "tv-camera": /television|TV camera/i,
};

const launch = Date.parse("1969-07-16T13:32:00Z");
const byFrame = (a, b) => a.frame.localeCompare(b.frame);

export function captionArtifacts(photo) {
  const text = `${photo.library_title ?? ""} ${photo.library_caption ?? ""}`;
  return ARTIFACTS.map(([id]) => id).filter((id) =>
    captionPatterns[id]?.test(text),
  );
}

export function photosNear(photos, utcMs, windowMs = 180000) {
  if (!Number.isFinite(utcMs)) return [];

  const ranked = photos
    .map((photo) => {
      const station = Date.parse(photo.station_utc);
      return { photo, station, distance: Math.abs(station - utcMs) };
    })
    .filter(({ station }) => Number.isFinite(station))
    .sort((a, b) => a.distance - b.distance || byFrame(a.photo, b.photo));

  if (ranked.length === 0) return [];

  const nearby = ranked.filter(({ distance }) => distance <= windowMs);
  const nearestStation = ranked[0].station;
  return (nearby.length
    ? nearby
    : ranked.filter(({ station }) => station === nearestStation)
  ).map(({ photo }) => photo);
}

export function selectOriginals({ photos, documents }, { utcMs, artifact }) {
  if (artifact) {
    return {
      photos: photos
        .filter((photo) => captionArtifacts(photo).includes(artifact))
        .sort(
          (a, b) =>
            Date.parse(a.station_utc) - Date.parse(b.station_utc) ||
            byFrame(a, b),
        ),
      photoBasis: "caption",
      documents: documents.filter((doc) => doc.artifacts.includes(artifact)),
    };
  }

  return {
    photos: photosNear(photos, utcMs),
    photoBasis: "time",
    documents: documents.filter((doc) => doc.artifacts.length === 0),
  };
}

export function getLabel(utcMs) {
  const elapsedMinutes = Math.floor(Math.abs(utcMs - launch) / 60000);
  const hours = String(Math.floor(elapsedMinutes / 60)).padStart(3, "0");
  const minutes = String(elapsedMinutes % 60).padStart(2, "0");
  return `${utcMs < launch ? "-" : ""}${hours}:${minutes}`;
}

// The recordings carry no time code. Each track's start and speed were fitted
// against the printed transcript (tools/align_apollo11_radio.py).
export function radioAt(tracks, utcMs) {
  for (const track of tracks) {
    const position = (utcMs - Date.parse(track.start_utc)) / 1000 / (1 + track.rate);
    if (position >= track.from_s && position < track.duration_s) return { track, position };
  }
  return null;
}

export function radioTime(track, position) {
  return Date.parse(track.start_utc) + position * (1 + track.rate) * 1000;
}
