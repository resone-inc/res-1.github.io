#!/usr/bin/env python3
"""公式サイトをスマホ幅で開いて確かめる。リポジトリの直下で
  python3 .claude/skills/verify/browser.py [画像の保存先フォルダ]
と実行する。playwright と Chrome が要る。"""
import functools, glob, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/site-shots"
os.makedirs(out, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

handler = functools.partial(Quiet, directory=os.getcwd())
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}/"
ng = []
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for w, h, tag in ((390, 844, "sp"), (1280, 800, "pc")):
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        for f in sorted(glob.glob("*.html")):
            pg = ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("requestfailed", lambda r: errs.append("読み込み失敗 " + r.url) if r.url.startswith(base) else None)
            pg.goto(base + f, wait_until="load")
            pg.wait_for_timeout(300)
            over = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            if over > 1:
                ng.append(f"{tag} {f}: 横に {over}px はみ出している")
            for e in errs:
                ng.append(f"{tag} {f}: {e}")
            if tag == "sp" and f == "index.html":
                btn = pg.locator(".menu-btn")
                btn.click()
                if btn.get_attribute("aria-expanded") != "true":
                    ng.append("sp index.html: メニューが開かない")
                pg.screenshot(path=os.path.join(out, "sp-menu.png"))
                btn.click()
            pg.add_style_tag(content=".rv{opacity:1!important;transform:none!important}")
            pg.screenshot(path=os.path.join(out, f"{tag}-{f}.png"), full_page=(f == "index.html"))
            pg.close()
        ctx.close()
    b.close()
for x in ng:
    print("NG", x)
print("問題なし" if not ng else f"NG {len(ng)}件", "／画像:", out)
sys.exit(1 if ng else 0)
