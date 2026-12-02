"""Search Wikimedia Commons for b-roll stills (paintings, engravings, archival photos)
and optionally download them with licence + attribution metadata.

Usage:
  python commons_search.py "oil painting father son" --limit 8
  python commons_search.py "oil painting father son" --limit 5 --download out_dir --pick 0,3

Only files whose licence is public domain / CC0 / CC BY / CC BY-SA are returned.
Each download writes <name>.json next to the image with title, author, licence and source URL,
so attribution can be added to the caption or post description when the licence requires it.
"""
import argparse, json, os, re, sys, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding="utf-8")

API = "https://commons.wikimedia.org/w/api.php"
UA = "premium-minimal-edit/1.0 (b-roll research script)"
OK_LICENCES = ("public domain", "pd", "cc0", "cc by", "cc-by")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def clean(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()


def search(query, limit=8, width=1080):
    params = {
        "action": "query", "format": "json", "generator": "search",
        "gsrnamespace": 6, "gsrsearch": f"{query} filetype:bitmap", "gsrlimit": max(limit * 3, 10),
        "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": width,
    }
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        md = ii.get("extmetadata", {})
        lic = clean(md.get("LicenseShortName", {}).get("value", "")).lower()
        if not any(k in lic for k in OK_LICENCES):
            continue
        if ii.get("height", 0) < 700:  # too small for a vertical frame
            continue
        out.append({
            "title": p["title"], "licence": lic,
            "author": clean(md.get("Artist", {}).get("value", ""))[:120],
            "width": ii.get("width"), "height": ii.get("height"),
            "thumb": ii.get("thumburl"), "page": ii.get("descriptionurl"),
        })
        if len(out) >= limit:
            break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query"); ap.add_argument("--limit", type=int, default=8)
    ap.add_argument("--download"); ap.add_argument("--pick", help="comma-separated result indices to download (default: all)"); ap.add_argument("--width", type=int, default=1080)
    a = ap.parse_args()
    res = search(a.query, a.limit, a.width)
    for i, r in enumerate(res):
        print(f"[{i}] {r['title']} | {r['width']}x{r['height']} | {r['licence']} | {r['author']}")
        if a.download and (not a.pick or str(i) in a.pick.split(",")):
            os.makedirs(a.download, exist_ok=True)
            base = re.sub(r"[^A-Za-z0-9]+", "_", r["title"].replace("File:", ""))[:60]
            ext = os.path.splitext(urllib.parse.urlparse(r["thumb"]).path)[1] or ".jpg"
            open(os.path.join(a.download, base + ext), "wb").write(get(r["thumb"]))
            json.dump(r, open(os.path.join(a.download, base + ".json"), "w"), indent=1)
    if not res:
        print("no free-licensed results; try broader words (e.g. 'painting mother child')", file=sys.stderr)


if __name__ == "__main__":
    main()
