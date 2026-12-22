# 網站安全掃描器 / Website Security Scanner

**[▶ 開啟應用程式 / Open the app](https://dixonary-muse.github.io/website-security-scanner/)**

一個雙語（中文 / English）被動式網站安全掃描器。輸入網址，檢查 HTTPS、HTTP→HTTPS 跳轉、HSTS、CSP、X-Frame-Options、X-Content-Type-Options、Referrer-Policy、Permissions-Policy、Cookie 安全旗標、CORS 同伺服器版本披露，俾出 0–100 分同 A–F 評級，每項有證據、風險同修復方法。

A bilingual (Chinese / English) passive website security scanner. Enter a URL to check HTTPS, HTTP→HTTPS redirect, HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, cookie flags, CORS and server version disclosure, with a 0–100 score, A–F grade, and evidence, risk and fix for every finding.

## 功能 / Features

- 中文 / English 全介面切換 / Full Chinese–English UI toggle
- 字體大小小／中／大切換，選擇會記住 / Font size small / medium / large toggle, remembered
- 預設快速掃描三個網站 / Preset quick scans for three sites
- 報告匯出：HTML、Markdown、文字 TXT、JSON、CSV（匯出＋複製）/ Report export in five formats (export + copy)
- 掃描歷史存喺自己瀏覽器（localStorage），唔上載 / Scan history stays in your browser (localStorage), never uploaded

## 重要說明 / Please note

- 呢個係被動式掃描，只讀取回應 headers，唔係入侵測試（penetration test）。只應掃描自己嘅網站或已獲授權嘅網站。
- This is a passive, header-only scan, not a penetration test. Only scan sites you own or are authorised to test.
- 公開版經第三方 API（[api.hackertarget.com](https://api.hackertarget.com)）攞取 headers，輸入嘅網址會送去該 API；免費額度約每日 50 次（以訪客 IP 計）。佢查唔到頁面內容（mixed content、表單、SRI、疑似密鑰、meta CSP）。
- The public version fetches headers via a third-party API ([api.hackertarget.com](https://api.hackertarget.com)); the URL you enter is sent to that API. The free quota is about 50 scans per day per visitor IP. It cannot check page content (mixed content, forms, SRI, suspected secrets, meta CSP).

## 技術 / Tech

檔案結構：`index.html` + `assets/style.css` + `assets/app.js` + `assets/images/`，瀏覽器會平行載入，經 GitHub Pages 發布，純瀏覽器運行。

File structure: `index.html` + `assets/style.css` + `assets/app.js` + `assets/images/`, loaded in parallel by the browser. Hosted on GitHub Pages, running entirely in the browser.

> Published `assets/app.js` and `assets/style.css` are minified for faster loading. 發布版 JS/CSS 已 minify，載入更快。
