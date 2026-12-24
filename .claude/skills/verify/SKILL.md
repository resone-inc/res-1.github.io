---
name: verify
description: 公式サイト（res-1.com）を変更したあとの確認。ページ、コラム、css、js、sitemap.xml、llms.txt のどれかを変えたら、反映の前に必ず使う。
---

リポジトリの直下で実行する。

1. 決まりの点検: `python3 .claude/skills/verify/check.py`
   リンク切れ、title・description・canonical、sitemap.xml と llms.txt の漏れ、コラムの並び（トップは最新3本、お知らせにコラムなし、関連コラムは固定の3本）、コラム本文の保険会社名、`?v=` のそろい。
2. 表示の点検: `python3 .claude/skills/verify/browser.py /tmp/site-shots`
   全ページをスマホ幅（390px）とパソコン幅（1280px）で開き、横のはみ出し、画面のエラー、メニューの開閉を確かめる。playwright がなければ `pip install playwright --break-system-packages`。
3. 変更したページの画像（/tmp/site-shots）を実際に見る。文字の重なり、崩れ、意図しない空きがないか。
4. 文章を変えたときは docs/PRODUCT.md の「書き方」と照らす。
5. 実行したものと結果をそのまま報告する。NG が出たら行をそのまま示す。確かめられなかったものは、確かめられなかったと書く。

反映したあとは https://res-1.com/ の該当ページを開き、変更が出ていることを確かめる。
