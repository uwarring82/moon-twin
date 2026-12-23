"""Bundle the three Moon Twin mission archives into a self-contained HTML file."""
import argparse
from base64 import b64encode
from hashlib import sha256
from html import escape
import json
from mimetypes import guess_type
from pathlib import Path
import re
import subprocess
from urllib.parse import parse_qs, urlsplit

from build_mission_guide import CLAIMS, ROOT, SITES, load, outputs
from review_status import summary

REPO = "https://github.com/uwarring82/moon-twin/"
MOON = "https://uwarring82.github.io/moon-twin/"
EARTH = "https://uwarring82.github.io/earth-twin/"
COMPANION = "Earth-Twin-Point-Nemo.html"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def image(path, digest=None):
    raw = (ROOT / path).read_bytes()
    if digest and sha256(raw).hexdigest() != digest:
        raise ValueError(f"Image differs from the catalog: {path}")
    mime = guess_type(path)[0]
    if not mime or not mime.startswith("image/"):
        raise ValueError(f"Unknown image format: {path}")
    return f"data:{mime};base64," + b64encode(raw).decode("ascii")


def cover(data):
    site, records = data["site"], data["artifacts"]
    vehicles = {item["id"]: item for item in records}
    item = vehicles["rover" if site == "luna-17" else "lander"]
    media = item["media"]
    buttons = "".join(
        f'<button data-site="{site}" data-start="{key}" data-model>{escape(vehicles[key]["label"])} <span>3D</span></button>'
        for key in ("lander", "rover")
    )
    return f"""<section class="mission">
<button class="poster" data-site="{site}" data-start="{item['id']}" aria-label="View {escape(item['title'])}">
<img alt="{escape(item['alt'])}" src="{image(media['path'])}"><span>{escape(media['credit'])}</span></button>
<div class="copy"><div class="overline">{escape(data['place'])} · {data['year']}</div>
<h2>{escape(data['name'])}</h2><p>{escape(data['lead'])}</p><div class="pair">{buttons}</div>
<button class="open" data-site="{site}">Browse {len(records)} records <span>→</span></button>
</div></section>"""


def catalogs(base):
    data, covers, credits, linked = {}, [], [], {}
    for site in SITES:
        catalog = load(f"data/originals/{site}-artifacts.json")
        covers.append(cover(catalog))
        data[site] = catalog
        for item in catalog["artifacts"]:
            media = item["media"]
            if media["terms"].startswith("docs/"):
                media["terms"] = base + media["terms"]
            credits.append(
                f'<li>{escape(catalog["name"])} · <a href="{escape(media["source"])}">{escape(item["title"])}</a>'
                f' — {escape(media["credit"])} · <a href="{escape(media["terms"])}">{escape(media["rights"])}</a></li>'
            )
            media["preview"] = image(Path(media["path"]).with_suffix("").as_posix() + "-thumb.webp")
            media["path"] = image(media["path"], media["sha256"])
            for link in item["evidence"]:
                page, key = link["href"].split("#")
                claim = linked[key] = CLAIMS[site][key]
                # GitHub renders the companion Markdown with heading-based anchors.
                slug = re.sub(r"[^\w\- ]", "", claim["title"].lower()).replace(" ", "-")
                link["href"] = base + page.removesuffix(".html") + ".md#" + slug
            for link in item["links"]:
                if link["href"].startswith("surface.html?"):
                    query = parse_qs(urlsplit(link["href"]).query)
                    target = query["site"][0]
                    link["href"] = (f'#{target}/{query["artifact"][0]}' if target in SITES
                                    else MOON + link["href"])
    return data, "".join(covers), "".join(credits), summary(list(linked.values()))


def module(path):
    """Inline local ES modules, with their already bundled dependencies in scope."""
    source = read("explorer/" + path)
    source = re.sub(r"^import .+?;$", "", source, flags=re.M)
    return re.sub(r"^export ", "", source, flags=re.M)


def three():
    # Keep the vendored module's own namespace and turn its named exports
    # into the same T object that the two illustration modules import.
    body, exports = read("explorer/vendor/three.module.min.js").rsplit("export{", 1)
    names = []
    for entry in exports.split("}", 1)[0].split(","):
        symbols = entry.split(" as ")
        names.append(symbols[-1] + ":" + symbols[0])
    return "const T=(()=>{" + body + "return {" + ",".join(names) + "};})();"


def replace_once(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f"Gallery adapter needs updating at {old!r}")
    return source.replace(old, new)


def archive(base):
    """Keep the live dialog, replacing only site startup, navigation and imports."""
    source = module("mission-archive.js")
    source = (source[:source.index("async function mountArchive(")]
              + "function createArchive(site) {\n  const catalog=catalogs[site];\n"
              + source[source.index("  const items="):source.index("  const launch=")]
              + "  return {dialog,show};\n}\n")
    source = replace_once(source, "const {makeTurntable}=await import('./mission-model.js');", "")
    source = replace_once(source, "a.href=href;", """a.href=href;
  if(!href.startsWith('#')) {a.target='_blank';a.rel='noopener';}""")
    source = replace_once(source, "function setURL(id,showModel=false) {", """function setURL(id,showModel=false) {
    if(!id && (!dialog.isConnected || dialog.open)) return;""")
    source = replace_once(source, "if(id) url.searchParams.set('artifact',id);",
                          "url.hash='';\n    url.searchParams.set('site',site);\n    if(id) url.searchParams.set('artifact',id);")
    source = replace_once(source, "location.assign(url);", "openGallery(moon.site,moon.artifact,false);")
    source = replace_once(source, "history.replaceState(null,'',url);", """try { history.replaceState(null,'',url); }
    catch(error) {
      // Some local-file origins only allow changes to the fragment.
      if(location.protocol!=='file:' || error.name!=='SecurityError') throw error;
      location.replace('#'+(id?site+'/'+id+(showModel?'/model':''):'overview'));
    }""")
    start = source.index("  img.src=")
    source = source[:start] + "  img.src=item.media.preview;\n" + source[source.index("  img.alt=", start):]
    lines = read("docs/assumptions.html").splitlines()
    line = next(i for i, text in enumerate(lines, 1) if 'id="mission-models"' in text)
    return replace_once(source, "docs/assumptions.html#mission-models",
                        f"{base}docs/assumptions.html#L{line}-L{line + 3}")


NAVIGATION = """
const archives=new Map();
function openGallery(site,key,model=false) {
  const index=!Object.hasOwn(catalogs,site) ? -1 :
    key===undefined ? 0 : catalogs[site].artifacts.findIndex(a=>a.id===key);
  const notice=document.querySelector('#gallery-notice');
  notice.hidden=index!==-1;
  if(index===-1) {
    notice.focus();
    return;
  }
  const previous=document.querySelector('#mission-archive');
  if(previous && previous!==archives.get(site)?.dialog) {
    previous.close();
    previous.remove();
  }
  if(!archives.has(site)) {
    for(const {media} of catalogs[site].artifacts) {
      const [meta,data]=media.path.split(',');
      const bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
      media.path=URL.createObjectURL(new Blob([bytes],{type:meta.slice(5,meta.indexOf(';'))}));
    }
    archives.set(site,createArchive(site));
  }
  const {dialog,show}=archives.get(site);
  if(!dialog.isConnected) document.body.append(dialog);
  // The bytes are in the file. Decode the matching photo during inspection.
  if(model) dialog.querySelector('#record-original img').src=catalogs[site].artifacts[index].media.path;
  show(index,model);
}
for(const button of document.querySelectorAll('button[data-site]')) {
  button.onclick=()=>openGallery(button.dataset.site,button.dataset.start,button.hasAttribute('data-model'));
}
document.addEventListener('click',event=>{
  const href=event.target.closest('a')?.getAttribute('href');
  if(href?.startsWith('#') && href.includes('/')) {
    event.preventDefault();
    const [site,key]=href.slice(1).split('/');
    openGallery(site,key);
  }
});
const query=new URLSearchParams(location.search);
if(location.hash.includes('/')) {
  const [site,key,mode]=location.hash.slice(1).split('/');
  openGallery(site,key,mode==='model');
} else if(!location.hash && query.has('artifact')) {
  openGallery(query.get('site'),query.get('artifact'),query.get('view')==='model');
}
"""


def scripts(data, base, paired):
    context = next(text for path, text in outputs() if path.name == "mission-context.mjs")
    if context != read("explorer/mission-context.mjs"):
        raise ValueError("Update the mission context with python3 -B tools/build_mission_guide.py")
    layers = module("twin-layers.mjs")
    if paired:
        layers = replace_once(layers, EARTH, COMPANION)
    parts = [three(), module("mission-context.mjs"), module("display-scale.mjs"), layers]
    for path, name in [("lander-exhibits.mjs", "makeLander"), ("rover-exhibits.mjs", "makeRover"),
                       ("mission-model.js", "makeTurntable")]:
        parts.append(f"const {name}=(()=>{{\n{module(path)}\nreturn {name};}})();")
    parts.extend(["const catalogs=" + json.dumps(data, ensure_ascii=False) + ";", archive(base), NAVIGATION])
    return "\n".join(parts).replace("</script", r"<\/script")


STYLES = """
body {background:#f5f4ee}a {color:#893712;text-underline-offset:3px}
#overview {margin:0 auto;width:min(1140px,91vw);padding-bottom:2rem}
.top {display:flex;justify-content:space-between;align-items:center;padding:1.6rem 0 1.15rem;border-bottom:1px solid #bebab0}
.word {display:flex;align-items:center;font-weight:650;font-size:1.55rem;letter-spacing:-.06em;gap:.6rem}
.word:before{content:'';display:block;width:25px;height:25px;border-radius:50%;background:linear-gradient(52deg,#222520 0 55%,#a7a69d 55%)}
.overline,.top small {font: .76rem/1.3 var(--mono);letter-spacing:.07em;color:#964021;text-transform:uppercase}
h1 {margin:2rem 0 .4rem;font:normal clamp(2.6rem,5vw,4.7rem)/1.05 Georgia,serif;letter-spacing:-.055em}
.lede {margin:0 0 1.8rem;max-width:70ch;font-size:1.08rem;color:#51534d}
.catalog {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.35rem}
.mission {overflow:hidden;display:flex;flex-direction:column;border:1px solid #c9c7bc;background:#fffef9;border-radius:6px}
.poster {border:0;display:block;width:100%;padding:0;position:relative;background:#141e20;text-align:left}
.poster img {display:block;width:100%;aspect-ratio:1.56;object-fit:cover}
.poster span {position:absolute;bottom:.6rem;left:.6rem;background:#111b1dcc;color:#fcf9e9;font:.73rem var(--mono);padding:6px 9px;border-radius:3px}
.copy {padding:1.25rem 1.1rem;flex:1;display:flex;flex-direction:column}
.copy h2 {margin:.45rem 0;font:normal clamp(1.7rem,2.4vw,2.4rem)/1.12 Georgia,serif;letter-spacing:-.04em}
.copy p {margin:.2rem 0 1rem;line-height:1.55;color:#53574f}
.pair {margin-top:auto;display:flex;gap:.5rem}.pair button,.open {padding:.78rem .62rem;border:1px solid #b8b8b0;border-radius:4px;text-align:left;font-size:.92rem}
.pair button {flex:1;display:flex;justify-content:space-between;align-items:center;gap:4px;background:inherit}
.pair button span {color:#904124;font:.73rem var(--mono)}
.open {margin-top:.65rem;background:#21332f;color:#fff;border-color:#21332f;display:flex;justify-content:space-between;align-items:center}
.open span{font-size:1.2rem;line-height:1}
.pair button:hover {background:#f1ece2}.open:hover{background:#374941}
.info {margin-top:1.6rem;display:grid;grid-template-columns:1fr auto;gap:2rem;border-top:1px solid #cac9bf;padding-block:1.2rem;color:#555951;font-size:.93rem}
.info p {margin:0;max-width:90ch}.info summary{cursor:pointer;color:#893712}
.info:has(details[open]) {display:block}
.info details[open] {margin-top:1rem}
dialog p {font-size:.92rem} #mission-archive h2 {margin:0}
#record-original {position:relative}#record-original img {position:absolute;inset:0}
@media(max-width:940px){.catalog{gap:.7rem}.copy{padding:.95rem .75rem}.pair{flex-wrap:wrap}.pair button{min-width:94px}}
@media(max-width:790px){.catalog{grid-template-columns:1fr;gap:1.2rem}#overview{max-width:520px}.info{display:block}.info details{margin-top:1rem}.copy{padding:1.15rem}.top small{font-size:.62rem}.word{font-size:1.27rem}.top{padding:1.2rem 0 .85rem}.poster img{aspect-ratio:1.9}h1{margin-top:1.45rem}}
 .revision {font:.8rem/1.5 var(--mono); overflow-wrap:anywhere;}
 .info a {overflow-wrap:anywhere;}
 .poster span {max-width:calc(100% - 1.2rem);}
"""


def build(paired=False):
    revision = git("rev-parse", "HEAD")
    dirty = bool(git("status", "--porcelain"))
    base = f"{REPO}blob/{revision}/"
    data, covers, credits, review = catalogs(base)
    css = read("explorer/surface.css")
    styles = css[:css.index(".masthead {")] + css[css.index("body:has(#mission-archive"):] + STYLES
    target = COMPANION if paired else EARTH
    warning = " · Uncommitted changes. Linked evidence shows the base commit." if dirty else ""
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="data:,">
<title>Moon Twin · Three robotic landings</title><style>{styles}</style></head>
<body><main id="overview">
<header class="top"><div class="word">Moon Twin</div><small>Mission archive</small></header>
<h1>Three robotic landings</h1>
<p id="gallery-notice" hidden tabindex="-1" role="status">The requested artifact was not found. Choose a mission below.</p>
<p class="lede">Turn a lander or rover in 3D, then switch to an image to see what the cameras and instruments recorded.</p>
<noscript>Open this file in a browser with JavaScript to explore the vehicles. Source links are available under Credits.</noscript>
<div class="catalog">{covers}</div>
<div class="info"><p>Each model has its own display scale. The photographs include an Earth-based replica of Lunokhod 1.
WebGL 2 enables rotation. Images and charts are stored in this file. Source links open online.
<a href="{target}#place/point-nemo" target="_blank" rel="noopener">Explore Point Nemo in Earth Twin ↗</a></p>
<details id="credits"><summary>Credits and evidence</summary>
<p>The vehicle illustrations are qualitative. Proportions, materials and deployed poses are approximate.</p>
<ul>{credits}</ul><details><summary>Three.js licence</summary>
<p>{escape(read('explorer/vendor/LICENSE.three'))}</p></details></details></div>
<footer><p>{escape(review)}</p>
<p class="revision">Moon Twin commit <a href="{REPO}commit/{revision}">{revision}</a>{warning}</p></footer>
</main><script>{scripts(data, base, paired)}</script></body></html>
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True, metavar="FILE", help="HTML destination outside the repository")
    parser.add_argument("--paired", action="store_true", help=f"Open a sibling {COMPANION} instead of the online Earth Twin")
    args = parser.parse_args()
    path = args.output.resolve()
    if path == ROOT or ROOT in path.parents:
        parser.error("--output must be outside the repository")
    page = build(args.paired)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(page, encoding="utf-8")
    print(f"Wrote {path} ({path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
