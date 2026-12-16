import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const sites = join(root, "data", "sites");

function check(record) {
  const result = spawnSync(
    "python3", ["-B", "tools/register_site_ortho.py", "--check", record],
    { cwd: root, encoding: "utf8", timeout: 10_000 },
  );
  if (result.error) throw result.error;
  return result;
}

test("all site registration ties pass offline checks", async (t) => {
  for (const site of readdirSync(sites).sort()) {
    const record = join(sites, site, "registration-tie.json");
    if (!existsSync(record)) continue;
    await t.test(site, () => {
      const result = check(record);
      assert.equal(result.status, 0, result.stderr);
    });
  }
});

test("a synthetic tie with an incorrect distance fails", () => {
  const dir = mkdtempSync(join(tmpdir(), "moon-twin-registration-"));
  try {
    const path = join(dir, "registration-tie.json");
    const base = "https://pds.mcp.nasa.gov/";
    const record = {
      schema_version: "1.0.0",
      site: "synthetic",
      cited: { latitude_deg: 0, longitude_east_deg: 0, source_url: `${base}source` },
      images: [{
        product_id: "TEST",
        url: `${base}TEST.IMG`,
        label_url: `${base}TEST.LBL`,
        note: "Synthetic fixture; no network requests.",
        label: {
          RECORD_BYTES: 200,
          LINES: 100,
          LINE_SAMPLES: 100,
          SAMPLE_TYPE: "LSB_UNSIGNED_INTEGER",
          SAMPLE_BITS: 16,
          MAP_SCALE: 1,
          LINE_PROJECTION_OFFSET: 49,
          SAMPLE_PROJECTION_OFFSET: 49,
          CENTER_LATITUDE: 0,
          CENTER_LONGITUDE: 0,
          A_AXIS_RADIUS: 1737400,
        },
        window: { line: 20, sample: 20, sha256: "0".repeat(64) },
      }],
      picks: [{
        product_id: "TEST",
        line: 46,
        sample: 53,
        pick_uncertainty_px: 0.5,
        picked_by: "test",
        result: { east_m: 3, north_m: 4, distance_m: 5 },
      }],
    };

    writeFileSync(path, JSON.stringify(record));
    const good = check(path);
    assert.equal(good.status, 0, good.stderr);

    record.picks[0].result.distance_m = 5.002;
    writeFileSync(path, JSON.stringify(record));
    const bad = check(path);
    assert.equal(bad.status, 1, bad.stderr);
    assert.match(bad.stderr, /distance_m differs by more than 0\.001 m/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
