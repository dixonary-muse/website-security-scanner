"use strict";
// 網站安全掃描器（公開版）— fully client-side, header-only passive scan.
// Response headers are fetched via the HackerTarget httpheaders API
// (browsers cannot read arbitrary sites' headers themselves due to CORS).
// Findings are language-neutral ({id, status, severity, evidence, params}),
// so switching language re-renders any report, including past scans.

var PRESETS = [
  { label: "hk-transport", url: "https://dixonary-muse.github.io/hk-transport/" },
  { label: "hk-hiking", url: "https://dixonary-muse.github.io/hk-hiking/" },
  { label: "photo-to-route", url: "https://dixonary-muse.github.io/photo-to-route/" }
];

var UI = {
  zh: {
    title: "網站安全掃描器（公開版）",
    subtitle: "被動式掃描（公開版）：只檢查回應 headers，唔會入侵或攻擊網站。",
    urlLabel: "網站 URL",
    urlPlaceholder: "例如 example.com 或 https://example.com",
    authorized: "我確認呢個係我自己嘅網站，或者我已獲授權測試",
    scan: "開始掃描",
    scanning: "掃描緊…",
    scanningHint: "正在經 api.hackertarget.com 讀取 headers…",
    presets: "快速掃描",
    privacy: "私隱說明：你輸入嘅 URL 會傳送去第三方服務 api.hackertarget.com，由佢讀取該網站嘅回應 headers。呢個 app 本身冇伺服器，唔會儲存任何資料；掃描歷史只存喺你部裝置嘅瀏覽器；語言同字體選擇會同其他 Dixonary GitHub 小工具共用。",
    limits: "公開版限制：只檢查回應 headers（經第三方 API，每個 IP 每日約 50 次免費額度，一次掃描用 2 次）。佢睇唔到頁面內容，所以唔檢查 mixed content、登入表單、SRI、HTML 內密鑰同 meta CSP——Muse 入面嘅完整版先有呢啲檢查。呢個係被動式掃描，唔係 penetration test：睇唔到登入邏輯、權限、後端漏洞。分數只反映常見 headers 設定有冇做足。",
    needUrl: "請先輸入網站 URL。",
    needAuth: "掃描前請先勾選授權確認。",
    score: "安全分數",
    grade: "等級",
    scannedAt: "掃描時間",
    finalUrl: "最終 URL",
    status: "HTTP 狀態",
    contentType: "內容類型",
    pageSize: "頁面大小",
    responseTime: "回應時間",
    redirects: "Redirect 記錄",
    noRedirects: "冇 redirect，直接到達。",
    findings: "檢查結果",
    evidence: "證據",
    missing: "（缺失）",
    what: "係咩嚟",
    risk: "風險",
    fix: "點修復",
    copyFailed: "自動複製唔到，請喺下面長按全選再複製。",
    close: "關閉",
    exportReport: "匯出報告",
    exportHint: "撳匯出開分享表，可以存入「檔案」或者傳送俾人；電腦上會直接下載。複製就複製嗰個格式嘅內容。",
    exportAction: "匯出",
    copy: "複製",
    copyContent: "複製內容",
    preparing: "準備緊…",
    openingShare: "正在開啟分享表…揀「儲存到檔案」可以存檔，或者傳俾其他 app。",
    shareDone: "已分享 ✓",
    shareCancelled: "已取消分享。",
    downloaded: "已下載",
    copiedFormat: "已複製內容 ✓",
    shareFailedPreview: "分享唔到呢個格式，已喺下面顯示內容，俾你複製或者再試下載。",
    downloadFailedPreview: "下載唔到呢個格式，已喺下面顯示內容，俾你複製。",
    previewTitle: "報告內容預覽",
    previewHint: "長按下面嘅文字全選複製，或者撳「複製內容」。",
    downloadAttempted: "已嘗試下載；如果冇反應，請用「複製內容」。",
    chooseFormat: "揀下面一個格式，再撳「匯出」。",
    exportFromHistory: "匯出",
    history: "掃描歷史",
    historyEmpty: "未有掃描記錄。掃描一個網站之後，報告會儲存喺呢部裝置。",
    delete: "刪除",
    openReport: "開啟報告",
    rescan: "重新掃描",
    headers: "回應 Headers",
    severity: { high: "高", medium: "中", low: "低", info: "資訊" },
    statusLabel: { pass: "通過", warn: "警告", fail: "不通過", info: "資訊" },
    counts: { high: "高風險", medium: "中風險", low: "低風險", info: "資訊", pass: "通過" },
    errors: {
      invalid_url: "URL 格式唔正確，請檢查後再試。",
      blocked_private: "已阻止：呢個地址指向私人 / 本機 / 內部網絡，基於安全理由唔會掃描。",
      quota: "第三方 API 免費額度可能已經用完（每個 IP 每日約 50 次），或者查詢太頻密。請稍後再試，或者聽日再掃。",
      api_error: "第三方 API 無法讀取呢個網站（域名可能唔存在、網站冇回應，或者 API 出錯）。請檢查 URL 後再試。",
      network: "無法連線到第三方 API，請檢查網絡後再試。",
      unknown: "掃描失敗，請稍後再試。"
    },
    reportTitle: "網站安全掃描報告（公開版）",
    vsPrevious: "同上次比較"
  },
  en: {
    title: "Website Security Scanner (Public)",
    subtitle: "Passive scan (public version): checks response headers only. It never intrudes on or attacks the site.",
    urlLabel: "Website URL",
    urlPlaceholder: "e.g. example.com or https://example.com",
    authorized: "I confirm this is my own website or I am authorized to test it",
    scan: "Start scan",
    scanning: "Scanning…",
    scanningHint: "Reading headers via api.hackertarget.com…",
    presets: "Quick scan",
    privacy: "Privacy: the URL you enter is sent to the third-party service api.hackertarget.com, which fetches that site's response headers. This app has no server and stores nothing; scan history is kept only in your browser on this device; language and font-size choices are shared with the other Dixonary GitHub mini apps.",
    limits: "Public-version limits: response headers only (via a third-party API with a free quota of about 50 calls per day per IP; one scan uses 2). It cannot see page content, so it does not check mixed content, login forms, SRI, secrets in HTML, or meta CSP — the full version inside Muse does those. This is a passive scan, not a penetration test: it cannot see login logic, authorization, or backend vulnerabilities. The score only reflects common header settings.",
    needUrl: "Please enter a website URL first.",
    needAuth: "Please tick the authorization box before scanning.",
    score: "Security score",
    grade: "Grade",
    scannedAt: "Scanned at",
    finalUrl: "Final URL",
    status: "HTTP status",
    contentType: "Content type",
    pageSize: "Page size",
    responseTime: "Response time",
    redirects: "Redirect chain",
    noRedirects: "No redirects — reached directly.",
    findings: "Findings",
    evidence: "Evidence",
    missing: "(missing)",
    what: "What it is",
    risk: "Risk",
    fix: "How to fix",
    copyFailed: "Auto-copy failed — long-press below to select all and copy manually.",
    close: "Close",
    exportReport: "Export report",
    exportHint: "Tap Export to open the share sheet — save to Files or send it. On desktop it downloads directly. Copy copies that format's content.",
    exportAction: "Export",
    copy: "Copy",
    copyContent: "Copy content",
    preparing: "Preparing…",
    openingShare: "Opening share sheet… choose “Save to Files” to save, or send it to another app.",
    shareDone: "Shared ✓",
    shareCancelled: "Share cancelled.",
    downloaded: "Downloaded",
    copiedFormat: "Content copied ✓",
    shareFailedPreview: "Couldn't share this format — the content is shown below so you can copy it or try downloading.",
    downloadFailedPreview: "Couldn't download this format — the content is shown below so you can copy it.",
    previewTitle: "Report content preview",
    previewHint: "Long-press the text below to select all and copy, or tap “Copy content”.",
    downloadAttempted: "Download attempted; if nothing happened, use “Copy content”.",
    chooseFormat: "Choose a format below, then tap Export.",
    exportFromHistory: "Export",
    history: "Scan history",
    historyEmpty: "No scans yet. Reports are saved on this device after you scan a site.",
    delete: "Delete",
    openReport: "Open report",
    rescan: "Rescan",
    headers: "Response headers",
    severity: { high: "High", medium: "Medium", low: "Low", info: "Info" },
    statusLabel: { pass: "Pass", warn: "Warning", fail: "Fail", info: "Info" },
    counts: { high: "High", medium: "Medium", low: "Low", info: "Info", pass: "Passed" },
    errors: {
      invalid_url: "That URL doesn't look valid. Please check it and try again.",
      blocked_private: "Blocked: this address points to a private / local / internal network and will not be scanned.",
      quota: "The third-party API's free quota may be used up (about 50 calls per day per IP), or queries are too frequent. Please try again later, or tomorrow.",
      api_error: "The third-party API couldn't read this website (the domain may not exist, the site may be unresponsive, or the API errored). Please check the URL and try again.",
      network: "Could not reach the third-party API. Please check your connection and try again.",
      unknown: "Scan failed. Please try again later."
    },
    reportTitle: "Website Security Scan Report (Public)",
    vsPrevious: "vs previous scan"
  }
};

var CHECK_TEXT = {
  https: {
    zh: { name: "HTTPS 加密連線", what: "網站係咪經 HTTPS 提供，傳輸內容有冇加密。", risk: "HTTP 內容可以俾中間人睇到同篡改，包括登入資料。", fix: "為網站啟用 TLS 證書（例如 Let's Encrypt），並將所有 HTTP 流量 redirect 去 HTTPS。" },
    en: { name: "HTTPS encryption", what: "Whether the site is served over HTTPS with encrypted transport.", risk: "HTTP traffic can be read and modified by a man-in-the-middle, including login data.", fix: "Enable a TLS certificate (e.g. Let's Encrypt) and redirect all HTTP traffic to HTTPS." }
  },
  http_redirect: {
    zh: { name: "HTTP 自動跳去 HTTPS", what: "用 http:// 開網站時，係咪自動 redirect 去 https://。", risk: "如果 HTTP 版本照樣提供內容，用戶可能停留喺未加密連線。", fix: "喺伺服器設定 301 redirect：http:// → https://（同一路徑）。" },
    en: { name: "HTTP redirects to HTTPS", what: "Whether opening the http:// version automatically redirects to https://.", risk: "If the HTTP version serves content, visitors may stay on an unencrypted connection.", fix: "Configure a 301 redirect on the server: http:// → https:// (same path)." }
  },
  hsts: {
    zh: { name: "HSTS (Strict-Transport-Security)", what: "叫瀏覽器之後只用 HTTPS 連線，唔好再試 HTTP。", risk: "冇 HSTS 嘅話，第一次 HTTP 連線可以俾人降級攻擊（SSL stripping）。", fix: "加 header：Strict-Transport-Security: max-age=31536000; includeSubDomains（確認全站 HTTPS 後先加 preload）。" },
    en: { name: "HSTS (Strict-Transport-Security)", what: "Tells browsers to only use HTTPS for this site from now on.", risk: "Without HSTS, the first HTTP connection can be downgrade-attacked (SSL stripping).", fix: "Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains (add preload only once the whole site is HTTPS)." }
  },
  csp: {
    zh: { name: "Content-Security-Policy (CSP)", what: "限制頁面可以載入邊啲 script / 樣式 / 圖片來源，係防 XSS 嘅重要一層。公開版只睇到 header，頁面入面嘅 meta CSP 睇唔到。", risk: "冇 CSP 或者用 unsafe-inline / unsafe-eval，注入嘅 script 更容易執行。", fix: "加 header：Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'，再按需要放寬。GitHub Pages 唔可以自訂 headers，可以用 <meta http-equiv=\"Content-Security-Policy\" content=\"...\"> 部分代替（frame-ancestors 等指令喺 meta 無效，公開版亦睇唔到 meta）。" },
    en: { name: "Content-Security-Policy (CSP)", what: "Restricts which scripts/styles/images the page may load — a key XSS defense layer. The public version sees the header only, not a meta CSP in the page.", risk: "Without CSP, or with unsafe-inline / unsafe-eval, injected scripts run more easily.", fix: "Add header: Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self', then relax as needed. GitHub Pages cannot set custom headers; a <meta http-equiv=\"Content-Security-Policy\" content=\"...\"> tag is a partial workaround (frame-ancestors etc. don't work in meta, and the public version cannot see meta tags)." }
  },
  frame_options: {
    zh: { name: "防 Clickjacking (X-Frame-Options)", what: "阻止其他網站用 iframe 嵌入你嘅頁面。", risk: "俾人嵌入可以做 clickjacking，呃用戶撳隱藏嘅按鈕。", fix: "加 header：X-Frame-Options: DENY（或 SAMEORIGIN），或者 CSP frame-ancestors 'none'。注意：GitHub Pages 唔可以 set 呢個 header，meta 版本亦無效；要完全防護需要搬去可以自訂 headers 嘅平台（例如 Cloudflare Pages / Netlify）。" },
    en: { name: "Clickjacking protection (X-Frame-Options)", what: "Prevents other sites from embedding your page in an iframe.", risk: "Embedding enables clickjacking — tricking users into clicking hidden buttons.", fix: "Add header: X-Frame-Options: DENY (or SAMEORIGIN), or CSP frame-ancestors 'none'. Note: GitHub Pages cannot set this header and the meta version doesn't work; full protection needs a platform with custom headers (e.g. Cloudflare Pages / Netlify)." }
  },
  nosniff: {
    zh: { name: "X-Content-Type-Options: nosniff", what: "叫瀏覽器唔好猜測檔案類型，照聲明嘅 Content-Type 處理。", risk: "MIME sniffing 可以令上載嘅檔案被當 script 執行。", fix: "加 header：X-Content-Type-Options: nosniff" },
    en: { name: "X-Content-Type-Options: nosniff", what: "Tells browsers not to guess file types and to honor the declared Content-Type.", risk: "MIME sniffing can make uploaded files execute as scripts.", fix: "Add header: X-Content-Type-Options: nosniff" }
  },
  referrer_policy: {
    zh: { name: "Referrer-Policy", what: "控制跳去其他網站時，瀏覽器會唔會洩漏你頁面嘅完整 URL。公開版只睇到 header，meta referrer 睇唔到。", risk: "URL 入面可能有 token 或私人路徑，unsafe-url 會全部洩漏俾第三方。", fix: "加 header：Referrer-Policy: strict-origin-when-cross-origin。GitHub Pages 可以用 <meta name=\"referrer\" content=\"strict-origin-when-cross-origin\"> 代替（公開版睇唔到 meta，仍會顯示缺失）。" },
    en: { name: "Referrer-Policy", what: "Controls whether the browser leaks your full page URL when linking out. The public version sees the header only, not a meta referrer tag.", risk: "URLs may contain tokens or private paths; unsafe-url leaks them to third parties.", fix: "Add header: Referrer-Policy: strict-origin-when-cross-origin. On GitHub Pages, <meta name=\"referrer\" content=\"strict-origin-when-cross-origin\"> works instead (the public version cannot see meta tags, so it still reports it missing)." }
  },
  permissions_policy: {
    zh: { name: "Permissions-Policy", what: "限制頁面（同嵌入嘅 iframe）可唔可以用相機、麥克風、定位等功能。", risk: "冇限制嘅話，第三方嵌入內容可能濫用呢啲裝置功能。", fix: "加 header：Permissions-Policy: camera=(), microphone=(), geolocation=(self)（按網站需要調整）。" },
    en: { name: "Permissions-Policy", what: "Limits which device features (camera, microphone, geolocation…) the page and its iframes may use.", risk: "Without it, embedded third-party content may abuse these device features.", fix: "Add header: Permissions-Policy: camera=(), microphone=(), geolocation=(self) (adjust to your site's needs)." }
  },
  cookies: {
    zh: { name: "Cookie 安全旗標", what: "檢查 Set-Cookie 有冇 Secure、HttpOnly、SameSite 旗標。", risk: "冇 Secure 嘅 cookie 可以經 HTTP 洩漏；冇 HttpOnly 可以俾 script 讀取；冇 SameSite 較易受 CSRF 影響。", fix: "設定 cookie 時加上：Secure; HttpOnly; SameSite=Lax（登入 session cookie 尤其重要）。" },
    en: { name: "Cookie security flags", what: "Checks Set-Cookie for Secure, HttpOnly, and SameSite flags.", risk: "Without Secure a cookie can leak over HTTP; without HttpOnly scripts can read it; without SameSite CSRF is easier.", fix: "Set cookies with: Secure; HttpOnly; SameSite=Lax (especially session cookies)." }
  },
  server_disclosure: {
    zh: { name: "伺服器版本洩漏", what: "Server / X-Powered-By header 有冇公開軟件名稱同版本。", risk: "公開版本方便攻擊者針對已知漏洞下手。", fix: "移除或簡化 Server / X-Powered-By header，唔好顯示版本號。" },
    en: { name: "Server version disclosure", what: "Whether Server / X-Powered-By headers reveal software names and versions.", risk: "Version disclosure helps attackers target known vulnerabilities.", fix: "Remove or simplify Server / X-Powered-By headers; don't show version numbers." }
  },
  cors: {
    zh: { name: "CORS 設定", what: "Access-Control-Allow-Origin 有冇用萬用字元 *。", risk: "* 加 Allow-Credentials 係危險組合；單獨 * 代表任何網站都可以讀取回應內容。", fix: "只容許信任嘅來源：Access-Control-Allow-Origin: https://your-site.example，唔好同 credentials 一齊用 *。" },
    en: { name: "CORS configuration", what: "Whether Access-Control-Allow-Origin uses the wildcard *.", risk: "* combined with Allow-Credentials is dangerous; * alone lets any site read responses.", fix: "Allow only trusted origins: Access-Control-Allow-Origin: https://your-site.example; never combine * with credentials." }
  },
  cache_control: {
    zh: { name: "Cache-Control（快取設定）", what: "控制瀏覽器同 CDN 可以快取頁面幾耐。公開靜態頁面有快取係正常；有敏感資料嘅頁面應該用 no-store。", risk: "敏感頁面俾人快取，可能喺共用電腦或 CDN 洩漏內容。", fix: "敏感頁面加 header：Cache-Control: no-store。公開靜態內容可以保留 max-age 快取。" },
    en: { name: "Cache-Control (caching)", what: "Controls how long browsers and CDNs may cache the page. Caching is normal for public static pages; pages with sensitive data should use no-store.", risk: "A cached sensitive page can leak content on shared computers or CDNs.", fix: "Add header on sensitive pages: Cache-Control: no-store. Public static content can keep max-age caching." }
  }
};

var STATUS_COLOR = { pass: "var(--pass)", warn: "var(--warn)", fail: "var(--fail)", info: "var(--info)" };
var STATUS_ICON = { pass: "✓", warn: "!", fail: "✕", info: "i" };
var EXPORT_FORMATS = ["html", "md", "txt", "json", "csv"];

// ------------------------------------------------------------------ helpers

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function loadLang() {
  try {
    var shared = localStorage.getItem("dixonary-lang");
    var resolved = (shared === "en" || shared === "zh") ? shared
      : (localStorage.getItem("scanner-lang") === "en" ? "en" : "zh");
    localStorage.setItem("dixonary-lang", resolved);
    return resolved;
  } catch (e) { return "zh"; }
}

function formatBytes(n) {
  if (!n && n !== 0) return "—";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / (1024 * 1024)).toFixed(2) + " MB";
}

function paramLine(f, lang) {
  var parts = [];
  var p = f.params || {};
  var labels = {
    count: ["數量", "count"],
    maxAge: ["max-age（秒）", "max-age (s)"],
    source: ["來源", "source"],
    weak: ["弱點", "weaknesses"],
    includeSubDomains: ["includeSubDomains", "includeSubDomains"],
    preload: ["preload", "preload"]
  };
  Object.keys(p).forEach(function (key) {
    if (key === "note") return;
    var label = labels[key] ? labels[key][lang === "zh" ? 0 : 1] : key;
    if (p[key] === 1 && (key === "includeSubDomains" || key === "preload")) parts.push(label);
    else parts.push(label + ": " + p[key]);
  });
  if (p.note === "unreachable") parts.push(lang === "zh" ? "HTTP 版本無法連線" : "HTTP version unreachable");
  if (p.note === "not_https") parts.push(lang === "zh" ? "網站未用 HTTPS" : "site is not on HTTPS");
  if (p.note === "meta_unseen") parts.push(lang === "zh" ? "公開版睇唔到 meta 設定" : "meta tags are not visible in the public version");
  if (p.note === "no_cookies") parts.push(lang === "zh" ? "回應冇 Set-Cookie" : "no Set-Cookie in response");
  return parts.join(" · ");
}

function normalizeUrl(raw) {
  var s = String(raw || "").trim();
  if (!s) return null;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)) s = "https://" + s;
  var u;
  try { u = new URL(s); } catch (e) { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!u.hostname) return null;
  return u;
}

function isPrivateHost(hostname) {
  var h = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (h === "::1" || h.indexOf("fe80:") === 0 || /^f[cd][0-9a-f]{2}:/.test(h)) return true;
  var m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    var a = Number(m[1]), b = Number(m[2]);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
  }
  return false;
}

// ------------------------------------------------------- HackerTarget fetch

function ScanFailure(code, raw) {
  this.code = code;
  this.raw = raw || "";
}

function fetchHeadersText(targetUrl) {
  var api = "https://api.hackertarget.com/httpheaders/?q=" + encodeURIComponent(targetUrl);
  return fetch(api).then(function (res) {
    return res.text().then(function (text) {
      if (res.status === 429) throw new ScanFailure("quota", text);
      if (!res.ok) throw new ScanFailure("api_error", text);
      return text;
    });
  }, function () {
    throw new ScanFailure("network", "");
  });
}

// Parse the API's text/plain reply: one or more raw header blocks
// (redirect chain), each starting with an "HTTP/x.y NNN" status line.
// Returns null when the reply is not headers at all (error / quota text).
function parseHeaderBlocks(text) {
  var blocks = [];
  var current = null;
  String(text || "").split(/\r?\n/).forEach(function (line) {
    var statusMatch = line.match(/^HTTP\/\d(?:\.\d)?\s+(\d{3})\b/);
    if (statusMatch) {
      current = { status: Number(statusMatch[1]), headers: [] };
      blocks.push(current);
      return;
    }
    if (!current || !line) return;
    if (/^[ \t]/.test(line) && current.headers.length) {
      current.headers[current.headers.length - 1].value += " " + line.trim();
      return;
    }
    var idx = line.indexOf(":");
    if (idx > 0) {
      current.headers.push({
        name: line.slice(0, idx).trim(),
        value: line.slice(idx + 1).trim()
      });
    }
  });
  return blocks.length ? blocks : null;
}

function classifyApiError(text) {
  if (/quota|rate.?limit|exceed|too many|limit reached/i.test(text || "")) return "quota";
  return "api_error";
}

function headerValue(block, name) {
  var lower = name.toLowerCase();
  for (var i = 0; i < block.headers.length; i++) {
    if (block.headers[i].name.toLowerCase() === lower) return block.headers[i].value;
  }
  return null;
}

function headerValues(block, name) {
  var lower = name.toLowerCase();
  return block.headers
    .filter(function (h) { return h.name.toLowerCase() === lower; })
    .map(function (h) { return h.value; });
}

// ------------------------------------------------------------------- checks

function finding(id, status, severity, evidence, params) {
  return {
    id: id, status: status, severity: severity,
    evidence: String(evidence || "").slice(0, 600),
    params: params || {}
  };
}

function runChecks(finalUrl, finalBlock, httpRedirectFinding) {
  var findings = [];
  var isHttps = finalUrl.protocol === "https:";
  var h = function (name) { return headerValue(finalBlock, name); };

  findings.push(isHttps
    ? finding("https", "pass", "info", finalUrl.origin)
    : finding("https", "fail", "high", finalUrl.origin));

  if (httpRedirectFinding) findings.push(httpRedirectFinding);

  var hsts = h("strict-transport-security");
  if (!isHttps) {
    findings.push(finding("hsts", "info", "info", "", { note: "not_https" }));
  } else if (!hsts) {
    findings.push(finding("hsts", "fail", "medium"));
  } else {
    var maxAge = Number((hsts.match(/max-age\s*=\s*(\d+)/i) || [])[1] || 0);
    var params = { maxAge: maxAge };
    if (/includesubdomains/i.test(hsts)) params.includeSubDomains = 1;
    if (/preload/i.test(hsts)) params.preload = 1;
    findings.push(maxAge >= 15552000
      ? finding("hsts", "pass", "info", hsts, params)
      : finding("hsts", "warn", "medium", hsts, params));
  }

  var csp = h("content-security-policy");
  if (!csp) {
    findings.push(finding("csp", "fail", "medium", "", { note: "meta_unseen" }));
  } else {
    var weak = [];
    if (/'unsafe-inline'/i.test(csp)) weak.push("unsafe-inline");
    if (/'unsafe-eval'/i.test(csp)) weak.push("unsafe-eval");
    if (/(?:^|[\s;])\*(?:[\s;]|$)/.test(csp)) weak.push("wildcard *");
    var cspParams = { source: "header" };
    if (weak.length) cspParams.weak = weak.join(", ");
    findings.push(weak.length
      ? finding("csp", "warn", "medium", csp, cspParams)
      : finding("csp", "pass", "info", csp, cspParams));
  }

  var xfo = h("x-frame-options");
  var frameAncestors = csp ? (csp.match(/frame-ancestors[^;]*/i) || [])[0] : null;
  if (xfo) findings.push(finding("frame_options", "pass", "info", "X-Frame-Options: " + xfo));
  else if (frameAncestors) findings.push(finding("frame_options", "pass", "info", frameAncestors.trim()));
  else findings.push(finding("frame_options", "warn", "medium"));

  var xcto = h("x-content-type-options");
  findings.push(xcto && /nosniff/i.test(xcto)
    ? finding("nosniff", "pass", "info", xcto)
    : finding("nosniff", "warn", "low", xcto || ""));

  var referrer = h("referrer-policy");
  if (!referrer) {
    findings.push(finding("referrer_policy", "warn", "low", "", { note: "meta_unseen" }));
  } else if (/unsafe-url/i.test(referrer)) {
    findings.push(finding("referrer_policy", "warn", "medium", referrer, { source: "header" }));
  } else {
    findings.push(finding("referrer_policy", "pass", "info", referrer, { source: "header" }));
  }

  var permissions = h("permissions-policy") || h("feature-policy");
  findings.push(permissions
    ? finding("permissions_policy", "pass", "info", permissions)
    : finding("permissions_policy", "warn", "low"));

  var setCookies = headerValues(finalBlock, "set-cookie");
  if (setCookies.length === 0) {
    findings.push(finding("cookies", "info", "info", "", { count: 0, note: "no_cookies" }));
  } else {
    var problems = [];
    var worst = "low";
    setCookies.forEach(function (cookie) {
      var name = (cookie.split("=")[0] || "?").trim();
      var missing = [];
      if (isHttps && !/;\s*secure\b/i.test(cookie)) { missing.push("Secure"); worst = "medium"; }
      if (!/;\s*httponly\b/i.test(cookie)) missing.push("HttpOnly");
      if (!/;\s*samesite\s*=/i.test(cookie)) missing.push("SameSite");
      if (missing.length) problems.push(name + ": missing " + missing.join("/"));
    });
    findings.push(problems.length
      ? finding("cookies", "warn", worst, problems.join("; "), { count: setCookies.length })
      : finding("cookies", "pass", "info", "", { count: setCookies.length }));
  }

  var disclosure = [h("server"), h("x-powered-by")].filter(Boolean).join(" ; ");
  if (!disclosure) findings.push(finding("server_disclosure", "pass", "info"));
  else if (/\d+\.\d+/.test(disclosure)) findings.push(finding("server_disclosure", "warn", "low", disclosure));
  else findings.push(finding("server_disclosure", "info", "info", disclosure));

  var acao = h("access-control-allow-origin");
  var acac = h("access-control-allow-credentials");
  if (!acao) findings.push(finding("cors", "pass", "info"));
  else if (acao.trim() === "*" && /true/i.test(acac || "")) {
    findings.push(finding("cors", "fail", "high", "Access-Control-Allow-Origin: * + Allow-Credentials: " + acac));
  } else if (acao.trim() === "*") {
    findings.push(finding("cors", "warn", "low", "Access-Control-Allow-Origin: *"));
  } else {
    findings.push(finding("cors", "pass", "info", "Access-Control-Allow-Origin: " + acao));
  }

  var cacheControl = h("cache-control");
  findings.push(finding("cache_control", "info", "info", cacheControl || ""));

  return findings;
}

function scoreFindings(findings) {
  var score = 100;
  var counts = { high: 0, medium: 0, low: 0, info: 0, pass: 0 };
  var deduct = {
    "fail:high": 18, "fail:medium": 10, "fail:low": 5,
    "warn:high": 9, "warn:medium": 5, "warn:low": 2
  };
  findings.forEach(function (f) {
    if (f.status === "pass") counts.pass++;
    else if (f.status === "info") counts.info++;
    else counts[f.severity === "info" ? "low" : f.severity]++;
    score -= deduct[f.status + ":" + f.severity] || 0;
  });
  score = Math.max(0, Math.min(100, score));
  var grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";
  return { score: score, grade: grade, counts: counts };
}

function buildReport(enteredUrl, blocks, responseMs, httpRedirectFinding) {
  var redirects = [];
  var current = new URL(enteredUrl.href);
  blocks.forEach(function (block, i) {
    var location = headerValue(block, "location");
    if (i < blocks.length - 1) {
      redirects.push({ status: block.status, url: current.href });
      if (location) {
        try { current = new URL(location, current); } catch (e) { /* keep current */ }
      }
    }
  });
  var finalBlock = blocks[blocks.length - 1];
  var contentLength = Number(headerValue(finalBlock, "content-length") || 0);
  var findings = runChecks(current, finalBlock, httpRedirectFinding);
  var scored = scoreFindings(findings);
  return {
    id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    url: enteredUrl.href,
    finalUrl: current.href,
    scannedAt: new Date().toISOString(),
    score: scored.score,
    grade: scored.grade,
    counts: scored.counts,
    status: finalBlock.status,
    contentType: headerValue(finalBlock, "content-type") || "",
    sizeBytes: contentLength || 0,
    responseMs: responseMs,
    redirects: redirects,
    findings: findings,
    headers: finalBlock.headers
  };
}

function httpRedirectCheck(finalUrl) {
  var httpUrl = new URL(finalUrl.href);
  httpUrl.protocol = "http:";
  httpUrl.port = "";
  return fetchHeadersText(httpUrl.href).then(function (text) {
    var blocks = parseHeaderBlocks(text);
    if (!blocks) return finding("http_redirect", "info", "info", "", { note: "unreachable" });
    var first = blocks[0];
    var location = headerValue(first, "location") || "";
    if (first.status >= 300 && first.status < 400 && location.indexOf("https://") === 0) {
      return finding("http_redirect", "pass", "info", first.status + " -> " + location);
    }
    if (first.status >= 200 && first.status < 300) {
      return finding("http_redirect", "warn", "medium", "HTTP " + first.status + " (no redirect)");
    }
    return finding("http_redirect", "info", "info", "HTTP " + first.status);
  }, function () {
    return finding("http_redirect", "info", "info", "", { note: "unreachable" });
  });
}

function performScan(enteredUrl) {
  var started = Date.now();
  return fetchHeadersText(enteredUrl.href).then(function (text) {
    var blocks = parseHeaderBlocks(text);
    if (!blocks) throw new ScanFailure(classifyApiError(text), text);
    var responseMs = Date.now() - started;
    // Work out the final URL first: the HTTP→HTTPS check only applies
    // when the final page is HTTPS (same rule as the full version).
    var probe = buildReport(enteredUrl, blocks, responseMs, null);
    var finalUrl = new URL(probe.finalUrl);
    if (finalUrl.protocol !== "https:") return probe;
    return httpRedirectCheck(finalUrl).then(function (redirectFinding) {
      return buildReport(enteredUrl, blocks, responseMs, redirectFinding);
    });
  });
}

// ------------------------------------------------------------------- export

function exportFilename(report, ext) {
  var host = "site";
  try { host = new URL(report.finalUrl).hostname.replace(/[^a-zA-Z0-9.-]/g, "-"); }
  catch (e) { /* keep default */ }
  var d = new Date(report.scannedAt);
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
    "-" + pad(d.getHours()) + pad(d.getMinutes());
  return "security-scan-" + host + "-" + stamp + "." + ext;
}

function reportToMarkdown(report, lang) {
  var t = UI[lang];
  var lines = [
    "# " + t.reportTitle, "",
    "- URL: " + report.url,
    "- " + t.finalUrl + ": " + report.finalUrl,
    "- " + t.scannedAt + ": " + new Date(report.scannedAt).toLocaleString(lang === "zh" ? "zh-HK" : "en-GB"),
    "- " + t.score + ": " + report.score + "/100 (" + t.grade + " " + report.grade + ")",
    "- " + t.status + ": " + report.status + " · " + t.pageSize + ": " + formatBytes(report.sizeBytes) + " · " + t.responseTime + ": " + report.responseMs + " ms",
    "", "## " + t.findings
  ];
  report.findings.forEach(function (f) {
    var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][lang];
    lines.push("", "### [" + t.statusLabel[f.status] + "] " + (text ? text.name : f.id) + " (" + t.severity[f.severity] + ")");
    if (text) lines.push(text.what);
    lines.push(t.evidence + ": " + (f.evidence || t.missing));
    var params = paramLine(f, lang);
    if (params) lines.push(params);
    if (text && f.status !== "pass") lines.push(t.fix + ": " + text.fix);
  });
  lines.push("", t.limits);
  return lines.join("\n");
}

// Plain-text report for copying into Notes / WhatsApp / messages:
// readable headings and separators, NO Markdown syntax.
function reportToPlainText(report, lang) {
  var t = UI[lang];
  var lines = [
    t.reportTitle,
    "=".repeat(24),
    "",
    "URL: " + report.url,
    t.finalUrl + ": " + report.finalUrl,
    t.scannedAt + ": " + new Date(report.scannedAt).toLocaleString(lang === "zh" ? "zh-HK" : "en-GB"),
    t.score + ": " + report.score + "/100 (" + t.grade + " " + report.grade + ")",
    t.counts.high + " " + report.counts.high + " · " + t.counts.medium + " " + report.counts.medium +
      " · " + t.counts.low + " " + report.counts.low + " · " + t.counts.info + " " + report.counts.info +
      " · " + t.counts.pass + " " + report.counts.pass,
    t.status + ": " + report.status + " · " + t.contentType + ": " + (report.contentType || "—") +
      " · " + t.pageSize + ": " + formatBytes(report.sizeBytes) + " · " + t.responseTime + ": " + report.responseMs + " ms",
    "",
    t.redirects,
    "-".repeat(24)
  ];
  if (report.redirects.length === 0) {
    lines.push(t.noRedirects);
  } else {
    report.redirects.forEach(function (hop) { lines.push(hop.status + " · " + hop.url); });
    lines.push(report.status + " · " + report.finalUrl);
  }
  lines.push("", t.findings, "-".repeat(24));
  report.findings.forEach(function (f, i) {
    var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][lang];
    lines.push("", (i + 1) + ". [" + t.statusLabel[f.status] + "] " + (text ? text.name : f.id) + " (" + t.severity[f.severity] + ")");
    if (text) lines.push("   " + t.what + ": " + text.what);
    lines.push("   " + t.evidence + ": " + (f.evidence || t.missing));
    var params = paramLine(f, lang);
    if (params) lines.push("   " + params);
    if (text && f.status !== "pass") {
      lines.push("   " + t.risk + ": " + text.risk, "   " + t.fix + ": " + text.fix);
    }
  });
  lines.push("", t.headers, "-".repeat(24));
  report.headers.forEach(function (hdr) { lines.push(hdr.name + ": " + hdr.value); });
  lines.push("", t.limits);
  return lines.join("\n");
}

function reportToJson(report, lang) {
  var t = UI[lang];
  return JSON.stringify({
    title: t.reportTitle,
    scanType: "public header-only scan via api.hackertarget.com",
    url: report.url,
    finalUrl: report.finalUrl,
    scannedAt: report.scannedAt,
    score: report.score,
    grade: report.grade,
    counts: report.counts,
    status: report.status,
    contentType: report.contentType,
    sizeBytes: report.sizeBytes,
    responseMs: report.responseMs,
    redirects: report.redirects,
    findings: report.findings.map(function (f) {
      var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][lang];
      return {
        id: f.id,
        title: text ? text.name : f.id,
        status: f.status,
        severity: f.severity,
        evidence: f.evidence,
        params: f.params,
        fix: f.status === "pass" || !text ? "" : text.fix
      };
    }),
    headers: report.headers,
    disclaimer: t.limits
  }, null, 2);
}

function csvCell(value) {
  return '"' + String(value).replace(/"/g, '""') + '"';
}

function reportToCsv(report, lang) {
  var t = UI[lang];
  var header = [
    lang === "zh" ? "檢查項目" : "Check",
    lang === "zh" ? "狀態" : "Status",
    lang === "zh" ? "嚴重程度" : "Severity",
    t.evidence,
    t.fix
  ];
  var rows = report.findings.map(function (f) {
    var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][lang];
    return [
      text ? text.name : f.id,
      t.statusLabel[f.status],
      t.severity[f.severity],
      [f.evidence || t.missing, paramLine(f, lang)].filter(Boolean).join(" | "),
      f.status === "pass" || !text ? "" : text.fix
    ].map(csvCell).join(",");
  });
  // UTF-8 BOM so Excel renders Chinese correctly.
  return "\uFEFF" + [header.map(csvCell).join(",")].concat(rows).join("\r\n") + "\r\n";
}

function reportToHtml(report, lang) {
  var t = UI[lang];
  var color = { pass: "#0d9488", warn: "#b45309", fail: "#dc2626", info: "#2563eb" };
  var findings = report.findings.map(function (f) {
    var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][lang];
    var params = paramLine(f, lang);
    return '<section class="finding">\n' +
      '<h3><span class="badge" style="color:' + color[f.status] + ";border-color:" + color[f.status] + '">' +
      esc(t.statusLabel[f.status]) + "</span> " + esc(text ? text.name : f.id) +
      " <small>(" + esc(t.severity[f.severity]) + ")</small></h3>\n" +
      (text ? "<p><strong>" + esc(t.what) + ":</strong> " + esc(text.what) + "</p>\n" : "") +
      '<p class="evidence"><strong>' + esc(t.evidence) + ":</strong> " + esc(f.evidence || t.missing) +
      (params ? "<br>" + esc(params) : "") + "</p>\n" +
      (text && f.status !== "pass"
        ? "<p><strong>" + esc(t.risk) + ":</strong> " + esc(text.risk) + "</p>" +
          "<p><strong>" + esc(t.fix) + ":</strong> " + esc(text.fix) + "</p>\n"
        : "") +
      "</section>";
  }).join("\n");
  var redirects = report.redirects.length
    ? "<ol>" + report.redirects.map(function (hop) {
        return "<li>" + hop.status + " · " + esc(hop.url) + "</li>";
      }).join("") + "<li>" + report.status + " · " + esc(report.finalUrl) + "</li></ol>"
    : "<p>" + esc(t.noRedirects) + "</p>";
  var headers = report.headers.map(function (hdr) {
    return "<div><dt>" + esc(hdr.name) + ":</dt><dd>" + esc(hdr.value) + "</dd></div>";
  }).join("");
  return "<!doctype html>\n" +
    '<html lang="' + (lang === "zh" ? "zh-HK" : "en") + '">\n<head>\n' +
    '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(t.reportTitle) + " — " + esc(report.finalUrl) + "</title>\n<style>\n" +
    'body{font-family:system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;max-width:820px;margin:0 auto;padding:24px 16px 48px;color:#0e1a2b;background:#fff;line-height:1.6}\n' +
    "h1{font-size:24px;margin:0 0 4px}.url{font-family:ui-monospace,Menlo,monospace;word-break:break-all}\n" +
    ".score{display:flex;align-items:center;gap:16px;margin:20px 0}\n" +
    ".score .num{font-size:56px;font-weight:800;line-height:1}\n" +
    ".score .grade{font-size:28px;font-weight:700}\n" +
    ".chips span{display:inline-block;border:1.5px solid;border-radius:999px;padding:2px 10px;margin:2px 4px 2px 0;font-size:14px;font-weight:600}\n" +
    ".meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 16px;margin:16px 0;font-size:14px}\n" +
    ".meta dt{color:#51637a}.meta dd{margin:0;font-family:ui-monospace,Menlo,monospace;word-break:break-all}\n" +
    ".finding{border:1px solid #d7e0ec;border-radius:12px;padding:14px 16px;margin:12px 0;break-inside:avoid}\n" +
    ".finding h3{margin:0 0 8px;font-size:17px}.finding p{margin:6px 0}\n" +
    ".badge{border:2px solid;border-radius:999px;padding:1px 10px;font-size:13px;font-weight:700}\n" +
    ".evidence{font-family:ui-monospace,Menlo,monospace;font-size:13px;background:#f1f5fa;border-radius:8px;padding:8px 10px;word-break:break-all}\n" +
    ".headers{font-family:ui-monospace,Menlo,monospace;font-size:13px}.headers div{display:flex;gap:8px;flex-wrap:wrap}\n" +
    ".headers dt{font-weight:700}.headers dd{margin:0;word-break:break-all}\n" +
    ".disclaimer{color:#51637a;font-size:14px;margin-top:24px}\n" +
    "@media print{body{padding:0}.finding{border-color:#bbb}}\n" +
    "</style>\n</head>\n<body>\n" +
    "<h1>" + esc(t.reportTitle) + "</h1>\n" +
    '<p class="url">' + esc(report.finalUrl) + "</p>\n" +
    '<div class="score"><div><span class="num">' + report.score + '</span><span class="grade"> /100 · ' +
    esc(t.grade) + " " + esc(report.grade) + "</span></div></div>\n" +
    '<p class="chips">\n' +
    '<span style="color:#dc2626;border-color:#dc2626">' + esc(t.counts.high) + " " + report.counts.high + "</span>\n" +
    '<span style="color:#b45309;border-color:#b45309">' + esc(t.counts.medium) + " " + report.counts.medium + "</span>\n" +
    '<span style="color:#2563eb;border-color:#2563eb">' + esc(t.counts.low) + " " + report.counts.low + "</span>\n" +
    '<span style="color:#51637a;border-color:#51637a">' + esc(t.counts.info) + " " + report.counts.info + "</span>\n" +
    '<span style="color:#0d9488;border-color:#0d9488">' + esc(t.counts.pass) + " " + report.counts.pass + "</span>\n" +
    "</p>\n" +
    '<dl class="meta">\n' +
    "<div><dt>" + esc(t.scannedAt) + "</dt><dd>" + esc(new Date(report.scannedAt).toLocaleString(lang === "zh" ? "zh-HK" : "en-GB")) + "</dd></div>\n" +
    "<div><dt>" + esc(t.status) + "</dt><dd>" + report.status + "</dd></div>\n" +
    "<div><dt>" + esc(t.contentType) + "</dt><dd>" + esc(report.contentType || "—") + "</dd></div>\n" +
    "<div><dt>" + esc(t.pageSize) + "</dt><dd>" + esc(formatBytes(report.sizeBytes)) + "</dd></div>\n" +
    "<div><dt>" + esc(t.responseTime) + "</dt><dd>" + report.responseMs + " ms</dd></div>\n" +
    "</dl>\n" +
    "<h2>" + esc(t.redirects) + "</h2>\n" + redirects + "\n" +
    "<h2>" + esc(t.findings) + "</h2>\n" + findings + "\n" +
    "<h2>" + esc(t.headers) + '</h2>\n<dl class="headers">' + headers + "</dl>\n" +
    '<p class="disclaimer">' + esc(t.limits) + "</p>\n" +
    "</body>\n</html>";
}

function makeExportContents(report, lang) {
  if (!report) return null;
  function make(format, body, mime) {
    return { body: body, mime: mime, filename: exportFilename(report, format) };
  }
  return {
    html: make("html", reportToHtml(report, lang), "text/html"),
    md: make("md", reportToMarkdown(report, lang), "text/markdown"),
    txt: make("txt", reportToPlainText(report, lang), "text/plain"),
    json: make("json", reportToJson(report, lang), "application/json"),
    csv: make("csv", reportToCsv(report, lang), "text/csv")
  };
}

function downloadBlob(blob, filename) {
  var href = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
}

// iOS (incl. iPadOS reporting a desktop Mac UA) silently blocks blob-anchor
// downloads inside in-app webviews, so exports there go through the share
// sheet ("Save to Files") instead.
function isIOSDevice() {
  var ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function isTouchDevice() {
  return isIOSDevice() ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches &&
      navigator.maxTouchPoints > 0);
}

// Clipboard write that survives iPhone in-app webviews: async Clipboard API
// first, then a temporary textarea + execCommand('copy') fallback.
function copyTextRobust(text) {
  function fallback() {
    var scrollX = window.scrollX, scrollY = window.scrollY;
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.readOnly = true;
    ta.setAttribute("aria-hidden", "true");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      return document.execCommand("copy");
    } catch (e) {
      return false;
    } finally {
      ta.remove();
      window.scrollTo(scrollX, scrollY);
    }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(
      function () { return true; },
      function () { return fallback(); }
    );
  }
  return Promise.resolve(fallback());
}

// -------------------------------------------------------------------- state

var HISTORY_KEY = "scanner-history-public";
var state = {
  lang: loadLang(),
  url: "",
  authorized: false,
  formError: "",
  scanError: "",
  scanning: false,
  report: null,
  history: loadHistory(),
  expanded: {},
  notice: null, // {tone: "ok"|"warn", text}
  preview: null, // {format, label, filename, content}
  previewNotice: "",
  busyAction: null
};
var exportContents = null;

function loadHistory() {
  try {
    var raw = localStorage.getItem(HISTORY_KEY);
    var parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(function (r) { return r && r.finalUrl && r.findings; }) : [];
  } catch (e) {
    return [];
  }
}

function saveHistory() {
  var items = state.history.slice(0, 50);
  // Drop oldest entries until it fits (localStorage quota).
  while (items.length) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
      state.history = items;
      return;
    } catch (e) {
      items = items.slice(0, items.length - 1);
    }
  }
  state.history = [];
}

function formatLabel(format) {
  return {
    html: "HTML",
    md: "Markdown",
    txt: state.lang === "zh" ? "文字 TXT" : "Text TXT",
    json: "JSON",
    csv: "CSV"
  }[format];
}

function scoreDelta(report) {
  var same = state.history.filter(function (s) { return s.url === report.url && s.id !== report.id; });
  return same.length ? report.score - same[0].score : null;
}

// ------------------------------------------------------------------- render

function chip(color, label) {
  return '<span class="chip" style="color:' + color + ";border-color:" + color + '">' + esc(label) + "</span>";
}

function scoreRing(report) {
  var r = 34;
  var circumference = 2 * Math.PI * r;
  var filled = (report.score / 100) * circumference;
  var color = report.score >= 75 ? "var(--pass)" : report.score >= 50 ? "var(--warn)" : "var(--fail)";
  return '<div class="ring" role="img" aria-label="' + report.score + "/100 " + esc(report.grade) + '">' +
    '<svg viewBox="0 0 84 84">' +
    '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="var(--surface-2)" stroke-width="9"></circle>' +
    '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="9" ' +
    'stroke-linecap="round" stroke-dasharray="' + filled + " " + circumference + '"></circle></svg>' +
    '<div class="center"><span class="num">' + report.score + '</span>' +
    '<span class="grade" style="color:' + color + '">' + esc(report.grade) + "</span></div></div>";
}

function renderReport(t) {
  var report = state.report;
  var delta = scoreDelta(report);
  var order = { fail: 0, warn: 1, info: 2, pass: 3 };
  var sorted = report.findings.slice().sort(function (a, b) { return order[a.status] - order[b.status]; });

  var exportRows = EXPORT_FORMATS.map(function (format) {
    var label = formatLabel(format);
    var exportBusy = state.busyAction === "export:" + format;
    var copyBusy = state.busyAction === "copy:" + format;
    var disabled = state.busyAction !== null ? " disabled" : "";
    return '<li class="exportrow"><span class="fmt">' + esc(label) + "</span>" +
      '<button type="button" class="exportbtn" data-action="export" data-format="' + format + '"' + disabled +
      ' aria-label="' + esc(t.exportAction + " " + label) + '">' +
      esc(exportBusy ? t.preparing : t.exportAction) + "</button>" +
      '<button type="button" class="copybtn" data-action="copy" data-format="' + format + '"' + disabled +
      ' aria-label="' + esc(t.copy + " " + label) + '">' +
      esc(copyBusy ? t.preparing : t.copy) + "</button></li>";
  }).join("");

  var findingsHtml = sorted.map(function (f) {
    var text = CHECK_TEXT[f.id] && CHECK_TEXT[f.id][state.lang];
    var isOpen = f.id in state.expanded ? state.expanded[f.id] : f.status === "fail";
    var params = paramLine(f, state.lang);
    var body = "";
    if (isOpen && text) {
      body = '<div class="findingbody">' +
        "<p><strong>" + esc(t.what) + "：</strong>" + esc(text.what) + "</p>" +
        '<p class="evidence mono">' + esc(t.evidence) + ": " + esc(f.evidence || t.missing) +
        (params ? '<span class="params">' + esc(params) + "</span>" : "") + "</p>" +
        (f.status !== "pass"
          ? "<p><strong>" + esc(t.risk) + "：</strong>" + esc(text.risk) + "</p>" +
            "<p><strong>" + esc(t.fix) + "：</strong>" + esc(text.fix) + "</p>"
          : "") +
        "</div>";
    }
    return '<li class="finding">' +
      '<button type="button" class="findinghead" data-action="toggle-finding" data-id="' + esc(f.id) +
      '" aria-expanded="' + isOpen + '">' +
      '<span class="badgeicon" aria-hidden="true" style="color:' + STATUS_COLOR[f.status] +
      ";border-color:" + STATUS_COLOR[f.status] + '">' + STATUS_ICON[f.status] + "</span>" +
      '<span class="findingtitles"><span class="findingname">' + esc(text ? text.name : f.id) + "</span>" +
      '<span class="findingstatus" style="color:' + STATUS_COLOR[f.status] + '">' +
      esc(t.statusLabel[f.status]) +
      (f.status !== "pass" && f.status !== "info" ? " · " + esc(t.severity[f.severity]) : "") +
      '</span></span><span class="chevron" aria-hidden="true">' + (isOpen ? "▾" : "▸") + "</span></button>" +
      body + "</li>";
  }).join("");

  var redirectsHtml = report.redirects.length === 0
    ? '<p class="none">' + esc(t.noRedirects) + "</p>"
    : '<ol class="mono">' + report.redirects.map(function (hop) {
        return "<li>" + hop.status + " · " + esc(hop.url) + "</li>";
      }).join("") + "<li>" + report.status + " · " + esc(report.finalUrl) + "</li></ol>";

  var headersHtml = report.headers.map(function (hdr) {
    return "<div><dt>" + esc(hdr.name) + ":</dt><dd>" + esc(hdr.value) + "</dd></div>";
  }).join("");

  return '<section aria-label="' + esc(t.reportTitle) + '">' +
    '<div class="reportcard"><div class="scorehead">' + scoreRing(report) +
    '<div class="scoremeta"><p class="scoreline">' + esc(t.score) + " · " + esc(t.grade) + " " + esc(report.grade) +
    (delta !== null && delta !== 0
      ? '<span class="delta" style="color:' + (delta > 0 ? "var(--pass)" : "var(--fail)") + '">' +
        (delta > 0 ? "▲ " : "▼ ") + Math.abs(delta) + " " + esc(t.vsPrevious) + "</span>"
      : "") +
    '</p><p class="finalurl mono">' + esc(report.finalUrl) + "</p>" +
    '<p class="scannedat">' + esc(t.scannedAt) + ": " +
    esc(new Date(report.scannedAt).toLocaleString(state.lang === "zh" ? "zh-HK" : "en-GB")) + "</p>" +
    '<div class="chips">' +
    chip("var(--fail)", t.counts.high + " " + report.counts.high) +
    chip("var(--warn)", t.counts.medium + " " + report.counts.medium) +
    chip("var(--info)", t.counts.low + " " + report.counts.low) +
    chip("var(--dim)", t.counts.info + " " + report.counts.info) +
    chip("var(--pass)", t.counts.pass + " " + report.counts.pass) +
    "</div></div></div>" +

    '<div class="exportpanel" id="export-panel">' +
    '<p class="exporttitle">⬇ ' + esc(t.exportReport) + "</p>" +
    '<p class="exporthint">' + esc(t.exportHint) + "</p>" +
    '<ul class="exportrows">' + exportRows + "</ul>" +
    '<button type="button" class="rescanbtn" data-action="rescan"' + (state.scanning ? " disabled" : "") + ">" +
    esc(t.rescan) + "</button>" +
    (state.notice
      ? '<p class="notice" role="status" style="color:' +
        (state.notice.tone === "ok" ? "var(--pass)" : "var(--warn)") + '">' + esc(state.notice.text) + "</p>"
      : "") +
    "</div>" +

    '<dl class="metagrid">' +
    "<div><dt>" + esc(t.status) + '</dt><dd class="mono">' + report.status + "</dd></div>" +
    "<div><dt>" + esc(t.contentType) + '</dt><dd class="mono">' + esc(report.contentType || "—") + "</dd></div>" +
    "<div><dt>" + esc(t.pageSize) + '</dt><dd class="mono">' + esc(formatBytes(report.sizeBytes)) + "</dd></div>" +
    "<div><dt>" + esc(t.responseTime) + '</dt><dd class="mono">' + report.responseMs + " ms</dd></div>" +
    "</dl>" +

    '<div class="redirects"><p style="font-weight:500">' + esc(t.redirects) + "</p>" + redirectsHtml + "</div>" +
    "</div>" +

    '<h2 class="sectiontitle">' + esc(t.findings) + "</h2>" +
    '<ul class="findings">' + findingsHtml + "</ul>" +

    '<details class="headersbox"><summary>' + esc(t.headers) + "</summary>" +
    '<dl class="headerslist mono">' + headersHtml + "</dl></details>" +
    "</section>";
}

function renderHistory(t) {
  var body;
  if (state.history.length === 0) {
    body = '<p class="historyempty">' + esc(t.historyEmpty) + "</p>";
  } else {
    body = '<ul class="historylist">' + state.history.map(function (item, index) {
      var previous = null;
      for (var i = index + 1; i < state.history.length; i++) {
        if (state.history[i].url === item.url) { previous = state.history[i]; break; }
      }
      var delta = previous ? item.score - previous.score : null;
      return '<li class="historyrow">' +
        '<button type="button" class="historyopen" data-action="open-history" data-id="' + esc(item.id) +
        '" aria-label="' + esc(t.openReport + ": " + item.finalUrl) + '">' +
        '<span class="historyurl mono">' + esc(item.finalUrl) + "</span>" +
        '<span class="historytime">' +
        esc(new Date(item.scannedAt).toLocaleString(state.lang === "zh" ? "zh-HK" : "en-GB")) +
        "</span></button>" +
        '<span class="historyscore"><span class="s">' + item.score +
        '<span class="g">' + esc(item.grade) + "</span></span>" +
        (delta !== null && delta !== 0
          ? '<span class="d" style="color:' + (delta > 0 ? "var(--pass)" : "var(--fail)") + '">' +
            (delta > 0 ? "▲ " : "▼ ") + Math.abs(delta) + "</span>"
          : "") +
        "</span>" +
        '<button type="button" class="historyexport" data-action="export-history" data-id="' + esc(item.id) +
        '" aria-label="' + esc(t.exportReport + ": " + item.finalUrl) + '">⬇ ' + esc(t.exportFromHistory) + "</button>" +
        '<button type="button" class="historydelete" data-action="delete-history" data-id="' + esc(item.id) +
        '" aria-label="' + esc(t.delete + ": " + item.finalUrl) + '">' + esc(t.delete) + "</button>" +
        "</li>";
    }).join("") + "</ul>";
  }
  return '<section class="history" aria-label="' + esc(t.history) + '">' +
    '<h2 class="sectiontitle" style="margin-top:0">' + esc(t.history) + "</h2>" + body + "</section>";
}

function renderPreview(t) {
  if (!state.preview) return "";
  var p = state.preview;
  return '<div class="modalbackdrop" role="dialog" aria-modal="true" aria-label="' +
    esc(t.previewTitle + " " + p.label) + '">' +
    '<div class="modal"><div class="modalhead">' +
    "<h2>" + esc(t.previewTitle) + " · " + esc(p.label) + "</h2>" +
    '<button type="button" class="closebtn" data-action="close-preview">' + esc(t.close) + "</button></div>" +
    '<p class="modalfile mono">' + esc(p.filename) + "</p>" +
    '<p class="modalhint">' + esc(t.previewHint) + "</p>" +
    '<textarea class="modaltext mono" readonly id="preview-text" aria-label="' +
    esc(t.previewTitle + " " + p.label) + '">' + esc(p.content) + "</textarea>" +
    (state.previewNotice
      ? '<p class="modalnotice" role="status">' + esc(state.previewNotice) + "</p>"
      : "") +
    '<div class="modalbtns">' +
    '<button type="button" class="modalcopy" data-action="preview-copy" aria-label="' +
    esc(t.copyContent + " " + p.label) + '">' + esc(t.copyContent) + "</button>" +
    '<button type="button" class="modalexport" data-action="preview-export" aria-label="' +
    esc(t.exportAction + " " + p.label) + '">' + esc(t.exportAction) + "</button>" +
    "</div></div></div>";
}

function render() {
  var t = UI[state.lang];
  document.documentElement.lang = state.lang === "zh" ? "zh-HK" : "en";
  document.title = t.title;
  // Pre-generate all five export formats so a Share tap can call
  // navigator.share synchronously inside the user gesture.
  exportContents = makeExportContents(state.report, state.lang);

  var presets = PRESETS.map(function (preset, i) {
    return '<button type="button" class="preset mono" data-action="preset" data-index="' + i + '"' +
      (state.scanning ? " disabled" : "") +
      ' aria-label="' + esc(t.scan + ": " + preset.url) + '">' + esc(preset.label) + "</button>";
  }).join("");

  document.getElementById("app").innerHTML =
    '<div class="toprow"><p class="apptitle">' + esc(t.title) + ' <span class="version">v20270101a</span></p>' +
    '<div class="langtoggle" role="group" aria-label="Language / 語言">' +
    '<button type="button" data-action="lang" data-lang="zh" aria-pressed="' + (state.lang === "zh") + '">中文</button>' +
    '<button type="button" data-action="lang" data-lang="en" aria-pressed="' + (state.lang === "en") + '">English</button>' +
    "</div></div>" +
    '<p class="subtitle">' + esc(t.subtitle) + "</p>" +

    '<section class="card">' +
    '<label class="fieldlabel" for="scan-url">' + esc(t.urlLabel) + "</label>" +
    '<input class="urlinput mono" id="scan-url" type="url" inputmode="url" autocapitalize="none" ' +
    'autocomplete="off" autocorrect="off" spellcheck="false" placeholder="' + esc(t.urlPlaceholder) +
    '" value="' + esc(state.url) + '">' +
    '<label class="authlabel"><input type="checkbox" id="authorized"' +
    (state.authorized ? " checked" : "") + "><span>" + esc(t.authorized) + "</span></label>" +
    (state.formError ? '<p class="formerror" role="alert">' + esc(state.formError) + "</p>" : "") +
    '<button type="button" class="scanbtn" data-action="scan"' + (state.scanning ? " disabled" : "") + ">" +
    (state.scanning
      ? '<span class="scanning-dot">●</span> ' + esc(t.scanning)
      : esc(t.scan)) +
    "</button>" +
    (state.scanning ? '<p class="scanhint">' + esc(t.scanningHint) + "</p>" : "") +
    '<p class="presetslabel">' + esc(t.presets) + "</p>" +
    '<div class="presets">' + presets + "</div>" +
    '<p class="privacy">' + esc(t.privacy) + "</p>" +
    "</section>" +

    '<p class="limits">' + esc(t.limits) + "</p>" +

    (state.scanError ? '<p class="errorbox" role="alert">' + esc(state.scanError) + "</p>" : "") +
    (state.report ? renderReport(t) : "") +
    renderHistory(t) +
    renderPreview(t);
}

// ------------------------------------------------------------------ actions

function switchLang(next) {
  state.lang = next;
  try { localStorage.setItem("dixonary-lang", next); localStorage.setItem("scanner-lang", next); } catch (e) { /* session only */ }
  render();
}

function startScan(target) {
  var t = UI[state.lang];
  if (state.scanning) return;
  if (!String(target || "").trim()) {
    state.formError = t.needUrl;
    render();
    return;
  }
  var entered = normalizeUrl(target);
  if (!entered) {
    state.formError = "";
    state.scanError = t.errors.invalid_url;
    render();
    return;
  }
  if (isPrivateHost(entered.hostname)) {
    state.formError = "";
    state.scanError = t.errors.blocked_private;
    render();
    return;
  }
  if (!state.authorized) {
    state.formError = t.needAuth;
    render();
    return;
  }
  state.formError = "";
  state.scanError = "";
  state.notice = null;
  state.preview = null;
  state.scanning = true;
  render();

  performScan(entered).then(function (report) {
    state.scanning = false;
    state.report = report;
    state.expanded = {};
    state.history = [report].concat(state.history.filter(function (s) { return s.id !== report.id; }));
    saveHistory();
    render();
  }, function (err) {
    state.scanning = false;
    var code = err && err.code ? err.code : "unknown";
    state.scanError = UI[state.lang].errors[code] || UI[state.lang].errors.unknown;
    render();
  });
}

function openPreview(format, message) {
  var exp = exportContents && exportContents[format];
  if (!exp) return;
  state.busyAction = null;
  state.notice = { tone: "warn", text: message };
  state.previewNotice = "";
  state.preview = {
    format: format,
    label: formatLabel(format),
    filename: exp.filename,
    content: exp.body
  };
  render();
}

// Share one format as a file. Natural MIME first; if canShare rejects it
// (common for .md/.json/.csv on iOS) or share() rejects with
// TypeError/NotAllowedError, retry once with the same filename/extension
// but type text/plain. Then text-share, then preview modal. User
// cancellation (AbortError) only shows a cancelled notice. No path is
// silent. navigator.share is invoked before any re-render so the user
// gesture is preserved.
function shareFormat(format) {
  var t = UI[state.lang];
  var exp = exportContents && exportContents[format];
  var report = state.report;
  if (!report || !exp) return;

  function done() {
    state.busyAction = null;
    state.notice = { tone: "ok", text: t.shareDone + " (" + formatLabel(format) + ")" };
    render();
  }
  function cancelled() {
    state.busyAction = null;
    state.notice = { tone: "warn", text: t.shareCancelled };
    render();
  }
  function isAbort(err) { return err && err.name === "AbortError"; }

  function textShareFallback() {
    if (!navigator.share || !exportContents) {
      openPreview(format, t.shareFailedPreview);
      return;
    }
    var promise;
    try {
      promise = navigator.share({
        title: t.reportTitle,
        text: t.reportTitle + "\n" + report.finalUrl + "\n" + t.score + ": " +
          report.score + "/100 (" + t.grade + " " + report.grade + ")\n\n" + exportContents.txt.body
      });
    } catch (e) {
      openPreview(format, t.shareFailedPreview);
      return;
    }
    markBusy();
    promise.then(done, function (err) {
      if (isAbort(err)) cancelled();
      else openPreview(format, t.shareFailedPreview);
    });
  }

  function attemptFileShare(file, isPlainRetry) {
    if (!navigator.share) { textShareFallback(); return; }
    var promise;
    try {
      promise = navigator.share({ files: [file], title: t.reportTitle });
    } catch (err) {
      onError(err);
      return;
    }
    markBusy();
    promise.then(done, onError);
    function onError(err) {
      if (isAbort(err)) { cancelled(); return; }
      var name = err && err.name ? err.name : "";
      if (!isPlainRetry && exp.mime !== "text/plain" &&
          (name === "TypeError" || name === "NotAllowedError")) {
        attemptFileShare(new File([exp.body], exp.filename, { type: "text/plain" }), true);
        return;
      }
      textShareFallback();
    }
  }

  var busyMarked = false;
  function markBusy() {
    if (busyMarked) return;
    busyMarked = true;
    state.busyAction = "export:" + format;
    state.notice = { tone: "ok", text: t.openingShare };
    render();
    // Safety: never leave buttons stuck disabled if the share promise
    // never settles in some webview.
    setTimeout(function () {
      if (state.busyAction === "export:" + format) {
        state.busyAction = null;
        render();
      }
    }, 20000);
  }

  if (!navigator.share) {
    openPreview(format, t.shareFailedPreview);
    return;
  }
  var naturalFile = new File([exp.body], exp.filename, { type: exp.mime });
  var canNatural;
  try {
    canNatural = navigator.canShare ? navigator.canShare({ files: [naturalFile] }) : undefined;
  } catch (e) { canNatural = false; }
  if (canNatural === false && exp.mime !== "text/plain") {
    var plainFile = new File([exp.body], exp.filename, { type: "text/plain" });
    var canPlain;
    try {
      canPlain = navigator.canShare ? navigator.canShare({ files: [plainFile] }) : undefined;
    } catch (e) { canPlain = false; }
    if (canPlain === false) { textShareFallback(); return; }
    attemptFileShare(plainFile, true);
    return;
  }
  if (canNatural === false) { textShareFallback(); return; }
  attemptFileShare(naturalFile, false);
}

// One merged 匯出/Export action per format: touch devices get the system
// share sheet; desktop downloads directly; iOS without Web Share gets the
// preview modal instead of a silently blocked download.
function exportFormat(format) {
  var t = UI[state.lang];
  var exp = exportContents && exportContents[format];
  if (!exp || state.busyAction) return;
  if (isTouchDevice() && typeof navigator.share === "function") {
    shareFormat(format);
    return;
  }
  if (isIOSDevice()) {
    openPreview(format, t.downloadFailedPreview);
    return;
  }
  try {
    downloadBlob(new Blob([exp.body], { type: exp.mime + ";charset=utf-8" }), exp.filename);
    state.busyAction = "export:" + format;
    state.notice = { tone: "ok", text: t.downloaded + ": " + exp.filename };
    render();
    setTimeout(function () {
      if (state.busyAction === "export:" + format) {
        state.busyAction = null;
        render();
      }
    }, 600);
  } catch (e) {
    if (typeof navigator.share === "function") shareFormat(format);
    else openPreview(format, t.downloadFailedPreview);
  }
}

function copyFormat(format) {
  var t = UI[state.lang];
  var exp = exportContents && exportContents[format];
  if (!exp || state.busyAction) return;
  var promise = copyTextRobust(exp.body);
  state.busyAction = "copy:" + format;
  render();
  promise.then(function (ok) {
    state.busyAction = null;
    if (ok) {
      state.notice = { tone: "ok", text: t.copiedFormat + " (" + formatLabel(format) + ")" };
      render();
    } else {
      openPreview(format, t.copyFailed);
    }
  });
}

function openHistoryReport(item, scrollToExport) {
  var t = UI[state.lang];
  state.report = item;
  state.url = item.url;
  state.scanError = "";
  state.expanded = {};
  state.notice = scrollToExport ? { tone: "ok", text: t.chooseFormat } : null;
  render();
  if (scrollToExport) {
    setTimeout(function () {
      var panel = document.getElementById("export-panel");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// ------------------------------------------------------------------- events

var app = document.getElementById("app");

app.addEventListener("click", function (event) {
  var btn = event.target.closest("[data-action]");
  if (!btn || btn.disabled) return;
  var action = btn.getAttribute("data-action");
  if (action === "lang") {
    switchLang(btn.getAttribute("data-lang"));
  } else if (action === "scan") {
    startScan(state.url);
  } else if (action === "preset") {
    var preset = PRESETS[Number(btn.getAttribute("data-index"))];
    state.url = preset.url;
    startScan(preset.url);
  } else if (action === "rescan") {
    if (state.report) {
      state.url = state.report.url;
      startScan(state.report.url);
    }
  } else if (action === "export") {
    exportFormat(btn.getAttribute("data-format"));
  } else if (action === "copy") {
    copyFormat(btn.getAttribute("data-format"));
  } else if (action === "toggle-finding") {
    var id = btn.getAttribute("data-id");
    var f = state.report && state.report.findings.filter(function (x) { return x.id === id; })[0];
    var isOpen = id in state.expanded ? state.expanded[id] : (f && f.status === "fail");
    state.expanded[id] = !isOpen;
    render();
  } else if (action === "open-history" || action === "export-history") {
    var item = state.history.filter(function (s) { return s.id === btn.getAttribute("data-id"); })[0];
    if (item) openHistoryReport(item, action === "export-history");
  } else if (action === "delete-history") {
    var delId = btn.getAttribute("data-id");
    state.history = state.history.filter(function (s) { return s.id !== delId; });
    saveHistory();
    render();
  } else if (action === "close-preview") {
    state.preview = null;
    state.previewNotice = "";
    render();
  } else if (action === "preview-copy") {
    if (!state.preview) return;
    var preview = state.preview;
    copyTextRobust(preview.content).then(function (ok) {
      state.previewNotice = ok
        ? UI[state.lang].copiedFormat + " (" + preview.label + ")"
        : UI[state.lang].previewHint;
      render();
    });
  } else if (action === "preview-export") {
    if (!state.preview) return;
    try {
      downloadBlob(
        new Blob([state.preview.content], { type: "text/plain;charset=utf-8" }),
        state.preview.filename
      );
    } catch (e) { /* notice below still shows */ }
    state.previewNotice = UI[state.lang].downloadAttempted;
    render();
  }
});

app.addEventListener("input", function (event) {
  if (event.target.id === "scan-url") state.url = event.target.value;
});

app.addEventListener("change", function (event) {
  if (event.target.id === "authorized") state.authorized = event.target.checked;
});

app.addEventListener("keydown", function (event) {
  if (event.target.id === "scan-url" && event.key === "Enter") {
    event.preventDefault();
    startScan(state.url);
  }
});

app.addEventListener("focusin", function (event) {
  if (event.target.id === "preview-text") event.target.select();
});

render();
    

/* Font size control: small / medium / large, remembered in localStorage. */
(function(){
  var KEY="font-size", sizes=["small","medium","large"];
  function apply(size){
    if(sizes.indexOf(size)<0) size="medium";
    document.documentElement.setAttribute("data-font-size",size);
    var btns=document.querySelectorAll(".font-size-control button");
    for(var i=0;i<btns.length;i++)
      btns[i].setAttribute("aria-pressed",btns[i].getAttribute("data-size")===size?"true":"false");
    return size;
  }
  var saved=null;
  try{
    var shared={s:"small",m:"medium",l:"large"}[localStorage.getItem("dixonary-font-size")];
    saved=shared || localStorage.getItem(KEY) || "medium";
    localStorage.setItem("dixonary-font-size",{small:"s",medium:"m",large:"l"}[saved] || "m");
  }catch(e){}
  var control=document.createElement("div");
  control.className="font-size-control";
  control.setAttribute("role","group");
  control.setAttribute("aria-label","字體大小 Font size");
  [["small","小","Small"],["medium","中","Medium"],["large","大","Large"]].forEach(function(item){
    var b=document.createElement("button");
    b.type="button";
    b.textContent=item[1];
    b.title=item[2];
    b.setAttribute("data-size",item[0]);
    b.setAttribute("aria-label","字體"+item[1]+" Font size "+item[2].toLowerCase());
    b.addEventListener("click",function(){
      apply(item[0]);
      try{
        localStorage.setItem("dixonary-font-size",{small:"s",medium:"m",large:"l"}[item[0]]);
        localStorage.setItem(KEY,item[0]);
      }catch(e){}
    });
    control.appendChild(b);
  });
  document.body.appendChild(control);
  apply(saved);
})();

/* PWA (GitHub version): installable + offline shell cache. */
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
