// Browser checks on a small mock of Instagram's mobile site. All requests are
// answered locally, so nothing is ever sent to Instagram.
// Usage: node tests/browser.js webkit|chromium
const { webkit, chromium, devices } = require("playwright");
const { source, withSettings } = require("./script");
const engine = process.argv[2] || "webkit";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ic = (l) => `<svg aria-label="${l}" width="24" height="24"></svg>`;
const slot = (h) => `<div class="slot">${h}</div>`;
const bar =
  `<div id="bar" style="position:fixed;bottom:0;left:0;right:0;height:50px;background:#fff"><div id="row" style="display:flex;justify-content:space-around;height:50px">` +
  slot(
    `<div style="display:flex;align-items:center"><span style="display:flex;width:48px"><a id="home" href="/"><div style="display:flex;justify-content:center;width:48px">${ic("Startseite")}</div></a></span></div>`,
  ) +
  slot(`<a id="explore" href="/explore/">${ic("Entdecken")}</a>`) +
  slot(`<a id="reels" href="/reels/">${ic("Reels")}</a>`) +
  slot(`<div id="create" role="button" tabindex="0">${ic("Neuer Beitrag")}</div>`) +
  slot(`<a id="dm" href="/direct/inbox/">${ic("Messenger")}</a>`) +
  slot(`<a id="me" href="/anna/">P</a>`) +
  `</div></div>`;
const post = (i) =>
  `<article id="p${i}" style="height:420px"><a href="/user${i}/">user${i}</a><div style="height:340px"></div><a href="/p/X${i}/">comments</a></article>`;
const feed = `<main id="feed">${[...Array(12).keys()].map(post).join("")}</main>`;
const msg = (id, inner, o = "") =>
  `<div class="grp" style="margin:10px 0"><div style="display:flex"><div id="${id}" role="article" style="width:200px"><div role="button" onclick="W('wrap-${id}')" style="touch-action:manipulation">${inner}</div></div><div role="group" style="opacity:0;pointer-events:none"><div role="button" aria-label="${o || "Reagiere auf die Nachricht von x"}" onclick="W('react-${id}');setTimeout(()=>{document.body.insertAdjacentHTML('beforeend','<div role=dialog id=pick style=position:fixed;top:0;left:0><div role=button onclick=&quot;W(\\'heart\\');document.querySelector(\\'#pick\\').remove()&quot;>❤️</div><div role=button onclick=&quot;W(\\'laugh\\')&quot;>😂</div></div>')},150)">r</div></div></div></div>`;
const chat = `<script>window.LOG=[];window.W=(x)=>LOG.push(x)</script><div>${msg("txt", '<div style="height:40px">hello</div>')}${msg("reel", `<div role="button" onclick="W('open-reel')" style="height:200px;background:#ccc"></div>`)}${msg("voice", `<div style="height:60px"><button id="play" onclick="event.stopPropagation();W('play')" style="height:20px">p</button></div>`)}${msg("link", `<div style="height:60px"><a id="ext" href="https://example.com/x" onclick="event.preventDefault();event.stopPropagation();W('link')" style="display:block;height:50px">l</a></div>`)}${msg("en", '<div style="height:40px">en</div>', "React to message from x")}<div id="plain" onclick="W('plain')" style="height:40px">x</div><div contenteditable="true" role="textbox" style="height:40px"></div></div>`;
const act = (l) =>
  `<span style="display:flex;flex-direction:inherit;flex:inherit;width:inherit;min-width:inherit"><div><div role="button" aria-label="${l}" onclick="LOG.push('${l.slice(0, 4)}')" style="display:flex;justify-content:center;align-items:center;width:24px;height:24px;padding:8px;box-sizing:border-box;border-radius:50%"><div style="display:flex"><svg aria-label="${l}" width="16" height="16"></svg></div></div></div></span>`;
const row = (id, own, inner, style) =>
  `<div style="padding:1px 0 1px 16px"><div id="${id}" style="display:flex;justify-content:${own ? "flex-end" : "flex-start"};margin:4px 0">${own ? "" : '<div style="width:36px;flex:0 0 auto"></div>'}<div style="display:flex;align-items:center;flex-direction:${own ? "row-reverse" : "row"};min-width:0"><div role="article" style="${style}">${inner}</div><div class="bx" style="width:96px;flex:0 0 auto;padding:0 8px;box-sizing:border-box;display:flex;flex-direction:column"><div role="group" aria-label="Message actions" style="width:80px"><div style="display:flex;flex:0 0 auto;flex-direction:row-reverse">${act("Reagiere auf die Nachricht von x")}${act("Antworte auf die Nachricht von x")}${act("Sieh dir mehr Optionen an")}</div></div></div></div><div style="width:16px;flex:0 0 auto"></div></div></div>`;
const long = "Das ist ein ziemlich langer Text, der ueber mehrere Zeilen geht und die Breite ganz ausnutzt. ";
const pages = {
  "/direct/t/10/": `<script>window.LOG=[]</script>${row("oreel", 1, '<div style="height:355px"></div>', "width:200px;flex:0 0 auto")}${row("treel", 0, '<div style="height:355px"></div>', "width:200px;flex:0 0 auto")}${row("oshort", 1, '<div style="height:35px;width:100px"></div>', "")}${row("olong", 1, long, "")}${row("tlong", 0, long, "")}`,
  "/direct/t/9/": chat,
  "/chatlike/": chat,
  "/": `<div id="app">${feed}${bar}</div>`,
  "/direct/t/1/": `<div id="thread" style="position:fixed;inset:0"><a href="/direct/inbox/">back</a><div id="msgs" style="height:640px"><a id="store" href="https://l.instagram.com/?u=https%3A%2F%2Fapps.apple.com%2Fapp%2Fid1">look at this app</a></div><div id="low"><div id="m1"><a href="/p/AA/">shared 1</a></div><div id="m2"><a href="/reel/BB/">shared 2</a></div></div><div contenteditable="true" role="textbox">msg</div></div>`,
  "/reel/A/": `<div id="viewer" style="position:fixed;inset:0"><video id="v" style="width:100%;height:600px"></video><button id="open">App öffnen</button></div>`,
  "/anna/": `<main><a id="thumb" href="/anna/reel/ZZ/">${ic("Reels")}<div style="height:100px;width:100px"></div></a></main>${bar}`,
  "/late/": `<div id="viewer" style="position:fixed;inset:0"><button id="open">App öffnen</button></div><script>setTimeout(()=>document.querySelector('#viewer').insertAdjacentHTML('beforeend','<video id=v style="height:300px"></video>'),400)</script>`,
  "/modal/": `${feed}<div id="dlg" role="dialog" style="position:fixed;inset:0"><button>Zur App wechseln</button><button>Nicht jetzt</button></div>${bar}`,
  "/direct/t/2/": `<div id="card" role="button">${ic("Reels")}<img width=100 height=100></div>`,
  "/direct/t/3/": `<div id="wrap" style="position:fixed;inset:0;height:100vh;overflow-y:auto"><div id="view" style="height:100%;overflow-y:auto;scroll-snap-type:y mandatory">${[0, 1, 2].map((i) => `<div style="height:100%;scroll-snap-align:start"><video style="width:100%;height:100%;display:block"></video></div>`).join("")}</div></div>`,
  "/vfeed/": `<main id="vf">${[0, 1, 2, 3].map((i) => `<article><video style="width:393px;height:640px;display:block"></video><p>text</p></article>`).join("")}</main>${bar}`,
  "/me/": `<header style="position:fixed;top:0;left:0;right:0;height:44px;display:flex"><div style="display:flex;width:100%;justify-content:space-between"><div><a href="/accounts/settings/?entrypoint=profile">${ic("Optionen")}</a></div><h1>me</h1><div id="right" style="display:flex;width:64px;justify-content:flex-end"><span><div><a id="t3" aria-label="Threads" href="#" role="link">${ic("")}</a></div></span></div></div></header>${bar}`,
  "/story/": `<div id="story" style="position:fixed;inset:0"><video></video><textarea></textarea><a href="https://l.instagram.com/?u=https%3A%2F%2Fapps.apple.com%2Fx">Link</a></div>`,
  "/banner/": `${feed}<div id="banner" style="position:fixed;bottom:50px;left:0;right:0;height:60px"><button>Instagram öffnen</button><button>x</button></div><div id="top" style="position:sticky;top:0"><a href="/">${ic("Startseite")}</a><button id="use">App verwenden</button></div><a id="th" href="https://www.threads.com/@x">T</a><a id="th2" aria-label="Threads" href="#" role="link"><svg aria-label="" width="24" height="24"></svg></a>${bar}`,
  "/explore/search/": `<main id="s"><input></main>${bar}`,
};
(async () => {
  const b = await { webkit, chromium }[engine].launch();
  const open = async (path, delay = 0, code = source) => {
    let hits = 0;
    const c = await b.newContext({ ...devices["iPhone 14 Pro"], locale: "de-DE", serviceWorkers: "block" });
    await c.addInitScript({ content: code });
    await c.route("**/*", async (r) => {
      const u = new URL(r.request().url());
      if (u.pathname === "/") {
        hits++;
        if (delay) await wait(delay);
      }
      r.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><meta name="apple-itunes-app" content="app-id=1"><style>body{margin:0}</style></head><body>${pages[u.pathname] || "<p>" + u.pathname + "</p>"}</body></html>`,
      }).catch(() => {});
    });
    const p = await c.newPage();
    p.errs = [];
    p.hits = () => hits;
    p.on("pageerror", (e) => p.errs.push(String(e)));
    await p.goto("https://www.instagram.com" + path, { waitUntil: "commit" }).catch(() => {});
    await wait(700);
    return p;
  };
  let bad = 0;
  const ok = (n, v, x = "") => {
    if (!v) bad++;
    console.log((v ? "PASS " : "FAIL ") + n + (x !== "" ? "  [" + x + "]" : ""));
  };
  const shown = (p, s) =>
    p.evaluate((s) => {
      const e = document.querySelector(s);
      return !!e && e.getClientRects().length > 0;
    }, s);
  const path = (p) => p.evaluate(() => location.pathname);
  const T = {
    // Self-check: quiet while all is well, a note after three failures in a row.
    async selfcheck() {
      const fast = (code) =>
        [
          ["CHECK_EVERY_MS = 2000", "CHECK_EVERY_MS = 50"],
          ["MISSING_AFTER_MS = 8000", "MISSING_AFTER_MS = 200"],
          ["FAILURE_GAP_MS = 10 * 60 * 1000", "FAILURE_GAP_MS = 0"],
        ].reduce((c, [from, to]) => {
          if (!c.includes(from)) throw new Error("not found: " + from);
          return c.replace(from, to);
        }, code);
      const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("noreels-check") || "{}"));
      const visit = async (p, url) => {
        await p.evaluate(() => history.pushState({}, "", "/pause/"));
        await wait(200);
        await p.evaluate((u) => history.pushState({}, "", u), url);
        await wait(600);
      };
      for (const url of ["/", "/direct/t/9/", "/direct/t/3/", "/me/", "/direct/t/1/", "/reel/A/"]) {
        const p = await open(url, 0, fast(source));
        await wait(700);
        ok(
          "self-check: quiet on " + url,
          !(await shown(p, "#noreels-note")) && !Object.keys(await store(p)).length,
          JSON.stringify(await store(p)),
        );
      }
      let p = await open("/", 0, fast(source));
      await p.evaluate(() => document.querySelector("#bar").remove());
      await wait(600);
      await visit(p, "/");
      ok(
        "self-check: two failures stay silent",
        (await store(p)).bottomBar.failures === 2 && !(await shown(p, "#noreels-note")),
        JSON.stringify(await store(p)),
      );
      await visit(p, "/");
      ok(
        "self-check: third failure shows the note",
        await shown(p, "#noreels-note"),
        await p.evaluate(() => document.querySelector("#noreels-note")?.textContent),
      );
      await p.click("#noreels-note");
      await visit(p, "/");
      ok(
        "self-check: tap closes it, not shown again the same day",
        !(await shown(p, "#noreels-note")) && (await store(p)).bottomBar.failures === 4,
      );
      p = await open("/direct/t/9/", 0, fast(source));
      const label = (name) =>
        p.evaluate(
          (n) =>
            document
              .querySelectorAll('[aria-label*="Nachricht"],[aria-label*="message"],[aria-label="Neues Label"]')
              .forEach((b) => b.setAttribute("aria-label", n)),
          name,
        );
      await label("Neues Label");
      await wait(600);
      const failed = (await store(p)).chat?.failures;
      await label("Reagiere auf die Nachricht von x");
      await wait(300);
      ok(
        "self-check: chat change noticed, one success starts over",
        failed === 1 && (await store(p)).chat.failures === 0,
        failed + " -> " + (await store(p)).chat?.failures,
      );
      ok("self-check: no script errors", !p.errs.length, p.errs.join());
      p = await open("/", 0, fast(withSettings({ breakageNotice: false })));
      await p.evaluate(() => document.querySelector("#bar").remove());
      await wait(700);
      ok("off: breakageNotice", !Object.keys(await store(p)).length);
    },
    // Every setting can be switched off on its own; the others keep working.
    async settings() {
      const off = (name, path, delay = 0) => open(path, delay, withSettings({ [name]: false }));
      let p = await off("hideReelsTab", "/");
      ok("off: hideReelsTab", await shown(p, "#reels"));
      p = await off("blockReelsFeed", "/reels/");
      ok("off: blockReelsFeed", (await path(p)) === "/reels/");
      p = await off("blockReelSwiping", "/direct/t/3/");
      ok(
        "off: blockReelSwiping (viewer)",
        (await p.evaluate(() => getComputedStyle(document.querySelector("#view")).overflowY)) === "auto",
      );
      await p.evaluate(() => history.pushState({}, "", "/reel/A/"));
      await wait(400);
      await p.evaluate(() => history.pushState({}, "", "/reel/B/"));
      await wait(800);
      ok("off: blockReelSwiping (address)", (await path(p)) === "/reel/B/");
      p = await off("searchWithoutExplore", "/explore/");
      ok("off: searchWithoutExplore", (await path(p)) === "/explore/");
      p = await off("centerBottomBar", "/");
      ok(
        "off: centerBottomBar",
        (await p.evaluate(() => getComputedStyle(document.querySelector("#row")).justifyContent)) === "space-around",
      );
      p = await off("hideAppPrompts", "/banner/");
      ok("off: hideAppPrompts", (await shown(p, "#banner")) && !(await shown(p, "#th")));
      p = await off("hideThreads", "/banner/");
      ok("off: hideThreads", (await shown(p, "#th")) && !(await shown(p, "#banner")));
      p = await off("qrCodeButton", "/me/");
      ok("off: qrCodeButton", !(await shown(p, "#noreels-qr")) && !(await shown(p, "#t3")));
      p = await off("biggerMessageButtons", "/direct/t/10/");
      ok(
        "off: biggerMessageButtons",
        (await p.evaluate(() => document.querySelector("#oreel [role=button]").getBoundingClientRect().width)) === 24,
      );
      p = await off("doubleTapHeart", "/direct/t/9/");
      const [x, y] = await p.evaluate(() => {
        const r = document.querySelector("#reel").getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
      await p.touchscreen.tap(x, y);
      await wait(60);
      await p.touchscreen.tap(x, y);
      await wait(900);
      const l = await p.evaluate(() => LOG.join());
      ok("off: doubleTapHeart", l === "open-reel,wrap-reel,open-reel,wrap-reel", l);
    },
    async big() {
      const p = await open("/direct/t/10/");
      const c = await b.newContext({ ...devices["iPhone 14 Pro"] });
      const q = await c.newPage();
      await q.setContent(
        '<meta name="viewport" content="width=device-width"><style>body{margin:0}</style>' + pages["/direct/t/10/"],
      );
      const m = (p, id) =>
        p.evaluate((id) => {
          const e = document.getElementById(id),
            r = (x) => {
              const r = x.getBoundingClientRect();
              return [r.left, r.top, r.width, r.height].map((v) => Math.round(v));
            };
          return {
            line: r(e),
            msg: r(e.querySelector("[role=article]")),
            btn: [...e.querySelectorAll("[role=button]")].map(r),
            svg: r(e.querySelector("svg")),
            sw: document.documentElement.scrollWidth,
          };
        }, id);
      for (const id of ["oreel", "treel", "oshort", "olong", "tlong"]) {
        const n = await m(p, id),
          o = await m(q, id);
        const roomy = !/long/.test(id);
        const w = n.btn[0][2];
        ok(
          "buttons " + id + ": bigger, message and line unchanged",
          (id === "treel" ? w >= 40 : roomy ? w >= 44 : w > 24) &&
            n.btn.every((x) => x[3] === 44) &&
            n.svg[2] === 24 &&
            String(n.msg.slice(2)) === String(o.msg.slice(2)) &&
            n.msg[0] === o.msg[0] &&
            n.line[3] === o.line[3] &&
            n.sw <= 393,
          `width ${w}, message ${n.msg} / before ${o.msg}, line ${n.line[3]}/${o.line[3]}`,
        );
        const L = n.btn.map((x) => x[0]).sort((a, c) => a - c);
        ok(
          "buttons " + id + ": no overlap with each other, message or edge",
          L[0] >= 0 &&
            L[1] - L[0] >= w &&
            L[2] - L[1] >= w &&
            (id[0] === "o" ? L[2] + w <= n.msg[0] + 1 : L[0] >= n.msg[0] + n.msg[2] - 1 && L[2] + w <= 393),
          L.join(),
        );
      }
      const f = await m(p, "oreel");
      await wait(700);
      ok("buttons: size stays stable", JSON.stringify(f) === JSON.stringify(await m(p, "oreel")));
      await p.touchscreen.tap(f.btn[1][0] + 4, f.btn[1][1] + 4);
      await wait(300);
      ok(
        "buttons: tap near the corner hits reply",
        (await p.evaluate(() => LOG.join())) === "Antw",
        await p.evaluate(() => LOG.join()),
      );
      ok("buttons: no script errors", !p.errs.length, p.errs.join());
    },
    async ios() {
      // iPhone: a tap that reveals the options produces no click; the next tap does, unless touchend was cancelled
      const p = await open("/direct/t/9/");
      const log = async () => {
        await wait(900);
        return p.evaluate(() => LOG.splice(0).join());
      };
      await p.evaluate(() => {
        window.T = (sel, { dx = 0, hold = 0 } = {}) => {
          const el = document.querySelector(sel),
            r = el.getBoundingClientRect(),
            x = r.left + r.width / 2,
            y = r.top + r.height / 2;
          const tg = document.elementFromPoint(x, y);
          const fire = (type, x) => {
            const e = new Event(type, { bubbles: true, cancelable: true });
            const t = { clientX: x, clientY: y, target: tg };
            Object.defineProperty(e, "touches", { value: type === "touchstart" ? [t] : [] });
            Object.defineProperty(e, "changedTouches", { value: [t] });
            tg.dispatchEvent(e);
            return e.defaultPrevented;
          };
          fire("touchstart", x);
          return new Promise((r) => setTimeout(() => r(fire("touchend", x + dx)), hold || 20));
        };
      });
      const T = (s, o) => p.evaluate(([s, o]) => T(s, o), [s, o]);
      // Two taps, timed inside the page so that a busy machine can't stretch the gap.
      const T2 = (s, gap, o) =>
        p.evaluate(
          async ([s, gap, o]) => {
            const first = await window.T(s, o);
            await new Promise((r) => setTimeout(r, gap));
            return [first, await window.T(s, o)];
          },
          [s, gap, o],
        );
      let l, c;
      let c2;
      [c, c2] = await T2("#reel", 120);
      l = await log();
      ok(
        "iPhone: double-tap sends a heart although the first tap is no click",
        l === "react-reel,heart" && !c && c2,
        l + " / second click cancelled: " + c2,
      );
      await T2("#txt", 120);
      l = await log();
      ok("iPhone: same for text messages", l === "react-txt,heart", l);
      c = await T("#reel");
      l = await log();
      ok("iPhone: single tap left to Safari (shows the options)", l === "" && !c, l);
      [, c] = await T2("#reel", 700);
      l = await log();
      ok("iPhone: slow second tap still opens the reel", l === "" && !c, "cancelled: " + c);
      [, c] = await T2("#reel", 60, { dx: 60 });
      l = await log();
      ok("iPhone: swiping sends no heart", l === "" && !c, l);
      [, c] = await T2("#reel", 60, { hold: 500 });
      l = await log();
      ok("iPhone: long press sends no heart", l === "" && !c, l);
      [, c] = await T2("#play", 60);
      l = await log();
      ok("iPhone: voice message play button untouched", l === "" && !c, l);
      ok("iPhone: no script errors", !p.errs.length, p.errs.join());
    },
    async dm() {
      const log = (p) => p.evaluate(() => LOG.splice(0).join());
      const mid = (p, s) =>
        p.evaluate((s) => {
          const r = document.querySelector(s).getBoundingClientRect();
          return [r.left + r.width / 2, r.top + r.height / 2];
        }, s);
      const tap = async (p, s, n = 1, gap = 60) => {
        const [x, y] = await mid(p, s);
        for (let i = 0; i < n; i++) {
          if (i) await wait(gap);
          await p.touchscreen.tap(x, y);
        }
        await wait(900);
        return log(p);
      };
      let p = await open("/direct/t/9/"),
        l;
      l = await tap(p, "#reel");
      ok("chat: single tap still opens the reel", l === "open-reel,wrap-reel", l);
      l = await tap(p, "#reel", 2);
      ok("chat: double-tap on a reel sends a heart and does not open it", l === "react-reel,heart", l);
      l = await tap(p, "#txt", 2);
      ok("chat: double-tap on a text message sends a heart", l === "react-txt,heart", l);
      l = await tap(p, "#txt");
      ok("chat: single tap on text passes through", l === "wrap-txt", l);
      l = await tap(p, "#en", 2);
      ok("chat: works with English labels", l === "react-en,heart", l);
      l = await tap(p, "#reel", 2, 600);
      ok("chat: two slow taps are two normal taps", l === "open-reel,wrap-reel,open-reel,wrap-reel", l);
      l = await tap(p, "#play", 2);
      ok("chat: voice message play button untouched", l === "play,play", l);
      l = await tap(p, "#ext", 2);
      ok("chat: links untouched", l === "link,link", l);
      l = await tap(p, "#plain", 2);
      ok("chat: outside messages untouched", l === "plain,plain", l);
      const a = await mid(p, "#txt"),
        b = await mid(p, "#en");
      await p.touchscreen.tap(...a);
      await wait(60);
      await p.touchscreen.tap(...b);
      await wait(900);
      l = await log(p);
      ok("chat: quick taps on two messages send no heart", l === "wrap-txt,wrap-en", l);
      ok("chat: no script errors", !p.errs.length, p.errs.join());
      p = await open("/chatlike/");
      l = await tap(p, "#txt", 2);
      ok("outside chats: nothing changes", l === "wrap-txt,wrap-txt", l);
    },
    async bar() {
      const p = await open("/");
      ok("home: Reels hidden, magnifier visible", !(await shown(p, "#reels")) && (await shown(p, "#explore")));
      const g = await p.evaluate(() =>
        [...document.querySelectorAll("#row>.slot")]
          .filter((e) => e.getClientRects().length)
          .map((e) => {
            const r = e.getBoundingClientRect();
            return Math.round(r.left) + "+" + Math.round(r.width);
          }),
      );
      const w = g.map((x) => +x.split("+")[1]);
      ok(
        "home: 5 evenly wide tabs, no gaps",
        g.length === 5 && Math.max(...w) - Math.min(...w) <= 1 && w.reduce((a, c) => a + c, 0) > 380,
        g.join(" "),
      );
      const hc = await p.evaluate(() => {
        const s = document.querySelector("#home svg").getBoundingClientRect(),
          r = document.querySelector("#row>.slot").getBoundingClientRect();
        return Math.abs((s.left + s.right) / 2 - (r.left + r.right) / 2);
      });
      ok("home: Home icon centered in its slot", hc <= 1, hc);
      const f = await p.evaluate(() =>
        [
          getComputedStyle(document.querySelector("#app")).display,
          getComputedStyle(document.querySelector("#feed")).display,
          document.querySelector("#feed").getBoundingClientRect().width,
        ].join(","),
      );
      ok("home: feed layout untouched", f === "block,block,393", f);
      await p.evaluate(() => scrollTo(0, 900));
      await wait(400);
      const f2 = await p.evaluate(
        () =>
          getComputedStyle(document.querySelector("#app")).display +
          "," +
          [...document.querySelectorAll("article")].filter((a) => a.style.display).length,
      );
      ok("home: still untouched after scrolling", f2 === "block,0", f2);
      ok("home: smart app banner meta removed", await p.evaluate(() => !document.querySelector("meta[name=apple-itunes-app]")));
      ok("no script errors", !p.errs.length, p.errs.join());
    },
    async redirect() {
      for (const x of ["/reels/", "/explore/"]) {
        const p = await open(x);
        await wait(500);
        ok(x + " redirects home", (await path(p)) === "/");
      }
      const m = await open("/");
      await m.evaluate(() =>
        document.addEventListener("click", (e) => {
          if (e.target.closest("#explore")) {
            e.preventDefault();
            history.pushState({}, "", "/explore/");
          }
        }),
      );
      await m.click("#explore");
      await wait(900);
      ok("magnifier opens search, not the grid", (await path(m)) === "/explore/search/", await path(m));
      const s = await open("/explore/search/");
      ok("/explore/search/ stays", (await path(s)) === "/explore/search/");
      const p = await open("/reels/", 1500);
      await wait(4500);
      ok(
        "redirect works on slow network (1.5 s)",
        (await path(p).catch(() => "?")) === "/",
        (await path(p).catch(() => "?")) + ", requests: " + p.hits(),
      );
    },
    async reel() {
      let p = await open("/direct/t/1/");
      const push = (u, f = "pushState") => p.evaluate(([u, f]) => history[f]({}, "", u), [u, f]);
      await push("/reel/A/");
      await wait(600);
      ok("reel opened from DM stays", (await path(p)) === "/reel/A/");
      await push("/reels/B/");
      await wait(1500);
      ok("swipe (pushState) returns to first reel", (await path(p)) === "/reel/A/", await path(p));
      await push("/reels/C/");
      await wait(1500);
      ok("second swipe also undone", (await path(p)) === "/reel/A/", await path(p));
      p = await open("/direct/t/1/");
      await push("/reel/A/");
      await wait(600);
      await push("/reels/A/", "replaceState");
      await wait(800);
      ok("same reel, /reel/A -> /reels/A is not a swipe", (await path(p)) === "/reels/A/", await path(p));
      p = await open("/direct/t/1/");
      await push("/reel/A/");
      await wait(600);
      await push("/reels/B/", "replaceState");
      await wait(2500);
      ok("swipe (replaceState) leaves reel B", !(await path(p)).includes("B"), await path(p));
      p = await open("/reel/A/");
      await push("/reels/B/", "replaceState");
      await wait(3000);
      ok("swipe (replaceState), no history: leaves reel B", !(await path(p)).includes("B"), await path(p));
      p = await open("/anna/");
      await push("/anna/reel/A/");
      await wait(600);
      await push("/anna/reel/B/");
      await wait(1500);
      ok("swipe on /user/reel/ID undone", (await path(p)) === "/anna/reel/A/", await path(p));
      p = await open("/");
      await p.evaluate(() => {
        history.pushState({}, "", "/reels/");
        document.body.append("x");
        setTimeout(() => {
          history.pushState({}, "", "/reels/Q/");
          document.body.append("y");
        }, 60);
      });
      await wait(1500);
      ok("in-app jump /reels/ -> /reels/Q in 60 ms blocked", (await path(p)) === "/", await path(p));
      p = await open("/reel/A/");
      ok("reel page: video visible, app button gone", (await shown(p, "#v")) && !(await shown(p, "#open")));
    },
    async content() {
      let p = await open("/direct/t/1/");
      ok("DM with App Store link: thread visible", await shown(p, "#msgs"));
      const d = await p.evaluate(() =>
        [...document.querySelectorAll("#thread,#low,#msgs")].map((e) => getComputedStyle(e).display).join(),
      );
      ok("DM: message layout untouched", d === "block,block,block", d);
      p = await open("/direct/t/3/");
      ok(
        "DM viewer: swipe list locked",
        (await p.evaluate(() => getComputedStyle(document.querySelector("#view")).overflowY)) === "hidden",
      );
      ok(
        "DM viewer: outer layer left alone",
        (await p.evaluate(() => getComputedStyle(document.querySelector("#wrap")).overflowY)) === "auto",
      );
      p = await open("/vfeed/");
      const y = await p.evaluate(async () => {
        scrollTo(0, 700);
        await new Promise((r) => setTimeout(r, 500));
        return (
          scrollY +
          "," +
          getComputedStyle(document.documentElement).overflowY +
          "," +
          getComputedStyle(document.querySelector("#vf")).overflowY
        );
      });
      ok("home feed with tall videos still scrolls", y === "700,visible,visible", y);
      p = await open("/me/");
      await p.evaluate(() => document.body.append("x"));
      await wait(400);
      ok(
        "own profile: exactly one QR button, Threads gone",
        (await p.evaluate(() => document.querySelectorAll("#noreels-qr").length)) === 1 &&
          (await shown(p, "#noreels-qr")) &&
          !(await shown(p, "#t3")),
      );
      await p.click("#noreels-qr");
      await wait(600);
      ok("QR button opens /qr/", (await path(p)) === "/qr/", await path(p));
      p = await open("/anna/");
      ok("other pages: no QR button", !(await shown(p, "#noreels-qr")));
      p = await open("/story/");
      ok("story with App Store link: visible", await shown(p, "#story"));
      p = await open("/late/");
      await wait(500);
      ok("reel video that loads late stays visible", (await shown(p, "#v")) && !(await shown(p, "#open")));
      p = await open("/modal/");
      ok("full-screen app dialog hidden, feed stays", !(await shown(p, "#dlg")) && (await shown(p, "#feed")));
      p = await open("/direct/t/2/");
      ok("DM: shared reel card visible", await shown(p, "#card"));
      p = await open("/anna/");
      ok("profile: reel thumbnail visible", await shown(p, "#thumb"));
      p = await open("/banner/");
      ok("app banner hidden", !(await shown(p, "#banner")));
      ok("nav header kept, its app button hidden", (await shown(p, "#top a")) && !(await shown(p, "#use")));
      ok("Threads link hidden", !(await shown(p, "#th")));
      ok("Threads icon on own profile hidden", !(await shown(p, "#th2")));
    },
  };
  const run = async (k) => {
    try {
      await T[k]();
    } catch (e) {
      ok(k + " crashed", false, e.message.split("\n")[0]);
    }
  };
  // Groups with quick taps run one by one, because a busy browser would delay the taps.
  const timed = ["ios", "dm", "settings"];
  for (const k of timed) await run(k);
  await Promise.all(
    Object.keys(T)
      .filter((k) => !timed.includes(k))
      .map(run),
  );
  console.log(bad ? bad + " failed" : "All checks passed in " + engine);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
