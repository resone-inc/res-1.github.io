#!/usr/bin/env python3
"""公式サイトの点検。リポジトリの直下で  python3 .claude/skills/verify/check.py  と実行する。
問題があれば「NG」の行を出して終了コード1で終わる。"""
import glob, os, re, sys

ROOT = os.getcwd()
SITE = "https://res-1.com/"
FIXED_RELATED = ["column-kyosai-chofuku.html", "column-shobo-hoken-erabikata.html", "column-jutaku-loan.html"]
# sitemap に載せないページ
NOT_IN_SITEMAP = {"404.html"}
ng = []


def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


def bad(msg):
    ng.append(msg)


pages = sorted(glob.glob("*.html", root_dir=ROOT))
columns = sorted(p for p in pages if p.startswith("column-"))

# 1. リンク切れ・画像切れ
for p in pages:
    html = read(p)
    for ref in re.findall(r'(?:href|src)="([^"]+)"', html):
        if re.match(r"^(https?:|mailto:|tel:|#|data:|//)", ref):
            continue
        path = ref.split("#")[0].split("?")[0]
        if path in ("", "/"):
            continue
        if not os.path.exists(os.path.join(ROOT, path.lstrip("/"))):
            bad(f"{p}: リンク先がない → {ref}")
    for ref in re.findall(r'href="#([^"]+)"', html):
        if not re.search(r'id="%s"' % re.escape(ref), html):
            bad(f"{p}: ページ内リンクの行き先がない → #{ref}")

# 2. 各ページの題名・説明文・正規URL
for p in pages:
    if p == "404.html":
        continue
    html = read(p)
    if not re.search(r"<title>[^<]+</title>", html):
        bad(f"{p}: title がない")
    if not re.search(r'<meta name="description" content="[^"]+"', html):
        bad(f"{p}: description がない")
    want = SITE if p == "index.html" else SITE + p
    m = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    if not m:
        bad(f"{p}: canonical がない")
    elif m.group(1) != want:
        bad(f"{p}: canonical が {m.group(1)}（正しくは {want}）")

# 3. sitemap.xml と llms.txt
sm = read("sitemap.xml")
sm_urls = set(re.findall(r"<loc>([^<]+)</loc>", sm))
for p in pages:
    if p in NOT_IN_SITEMAP:
        continue
    want = SITE if p == "index.html" else SITE + p
    if want not in sm_urls:
        bad(f"sitemap.xml: {p} が載っていない")
for u in sm_urls:
    f = u[len(SITE):] or "index.html"
    if not os.path.exists(os.path.join(ROOT, f)):
        bad(f"sitemap.xml: 存在しないページ → {u}")
llms = read("llms.txt")
for c in columns:
    if SITE + c not in llms:
        bad(f"llms.txt: {c} が載っていない")

# 4. コラムの並び
def col_date(c):
    m = re.search(r'"datePublished":\s*"(\d{4}-\d{2}-\d{2})', read(c))
    return m.group(1) if m else ""

by_new = sorted(columns, key=col_date, reverse=True)
for c in columns:
    if not col_date(c):
        bad(f"{c}: 公開日（datePublished）がない")

listed = re.findall(r'href="(column-[^"]+\.html)"', read("column.html"))
if listed != by_new:
    bad(f"column.html: 一覧が新しい順の全記事になっていない（現在 {listed}）")

top = read("index.html")
m = re.search(r'<section class="sec" id="column">(.*?)</section>', top, re.S)
top_cols = re.findall(r'href="(column-[^"]+\.html)"', m.group(1)) if m else []
if top_cols != by_new[:3]:
    bad(f"index.html: コラム欄が最新3本ではない（現在 {top_cols}／正しくは {by_new[:3]}）")
cards = re.findall(r'<li><a href="column-[^"]+"><time[^>]*>[^<]+</time><b>.+?</b><span>[^<]+</span></a></li>', m.group(1) if m else "")
if len(cards) != 3:
    bad(f"index.html: コラム欄のカードは、日付・題名・説明文のそろった3本にする（現在 {len(cards)} 本）")
m = re.search(r'<section class="news.*?</section>', top, re.S)
if m and re.search(r"column-|コラム", m.group(0)):
    bad("index.html: お知らせ欄にコラムの行がある")

for p in ("service.html", "faq.html"):
    got = re.findall(r'href="(column-[^"]+\.html)"', read(p))
    if got != FIXED_RELATED:
        bad(f"{p}: 関連するコラムが固定の3本ではない（現在 {got}）")

# コラムの最後の「関連するコラム」は3本。自分自身と重複は不可
for p in columns:
    m = re.search(r'<div class="rel">(.*?)</div>', read(p), re.S)
    got = re.findall(r'href="(column-[^"]+\.html)"', m.group(1)) if m else []
    if len(got) != 3 or len(set(got)) != 3 or p in got:
        bad(f"{p}: 記事の最後の関連するコラムが3本ではない（現在 {got}）")

# 5. コラムに保険会社名を書かない
CARRIERS = ["あいおい", "東京海上", "あんしん生命", "はなさく", "アクサ", "日本生命", "メットライフ"]
for c in columns:
    m = re.search(r"<main.*?</main>", read(c), re.S)
    body = re.sub(r"<[^>]+>", "", m.group(0)) if m else ""
    for w in CARRIERS:
        if w in body:
            bad(f"{c}: 本文に保険会社名「{w}」がある")

# 6. css / js の更新印（?v=）が全ページでそろっているか
vers = {}
for p in pages:
    for f, v in re.findall(r'(css/site\.css|js/site\.js)\?v=([\w]+)', read(p)):
        vers.setdefault(f, {}).setdefault(v, []).append(p)
for f, d in vers.items():
    if len(d) > 1:
        bad(f"{f}: ページによって ?v= が違う → " + " / ".join(f"{v}({len(ps)}ページ)" for v, ps in d.items()))

print(f"ページ {len(pages)}（うちコラム {len(columns)}）を点検")
for x in ng:
    print("NG", x)
print("問題なし" if not ng else f"NG {len(ng)}件")
sys.exit(1 if ng else 0)
