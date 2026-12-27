// ==UserScript==
// @name         Instagram Without Reels
// @description  Instagram in Safari without the endless Reels and Explore feeds. Single shared reels still open. Also: no "use the app" banners, no Threads buttons, plain search, a QR code button and handier chats.
// @match        *://*.instagram.com/*
// @run-at       document-start
// @inject-into  content
// ==/UserScript==

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // SETTINGS: change true to false to switch something off, save the file, then
  // close the Instagram tab and open it again.
  // ---------------------------------------------------------------------------
  const SETTINGS = {
    hideReelsTab: true,          // remove the Reels button from the bottom bar
    blockReelsFeed: true,        // send the endless Reels feed (/reels/) to the home page
    blockReelSwiping: true,      // a single reel opens, but you can't swipe to the next one
    searchWithoutExplore: true,  // magnifier opens plain search, the Explore grid is blocked
    centerBottomBar: true,       // spread the remaining bottom buttons evenly
    hideAppPrompts: true,        // remove "use the app" banners and buttons
    hideThreads: true,           // remove links and buttons to Threads
    qrCodeButton: true,          // QR code button at the top right of your own profile
    doubleTapHeart: true,        // double-tap a chat message to react with a heart
    biggerMessageButtons: true,  // larger options / reply / react buttons in chats
    breakageNotice: true,        // small note if Instagram changed and a part above stopped working
  };

  // Path rules (language-independent).
  const isReelFeed    = (p) => /^\/reels\/?$/.test(p);          // endless Reels tab
  const isExploreHome = (p) => /^\/explore\/?$/.test(p);        // Explore grid (search stays allowed)

  // ID of a single reel: /reel/ID, /reels/ID or /username/reel/ID. Otherwise null.
  function reelId(p) {
    const m = /^(?:\/[^/]+)?\/reels?\/([^/]+)\/?$/.exec(p || "");
    return m ? m[1] : null;
  }

  const BUTTONS = 'a, [role="link"], [role="button"], [role="tab"]';

  const SEARCH_PATH = "/explore/search/";  // search field and results, no Explore grid

  // Button texts of the "use the app" prompts (English + German).
  const APP_PROMPT_TEXTS = [
    "use the app", "use app", "open app", "open the app", "open instagram",
    "get the app", "open in app", "switch to the app", "see this in the app",
    "app verwenden", "app nutzen", "app öffnen", "in der app öffnen",
    "instagram öffnen", "app holen", "zur app wechseln",
  ];

  function pathOf(href) {
    try { return new URL(href, location.origin).pathname; } catch (e) { return ""; }
  }

  function hide(el) {
    if (el) el.style.setProperty("display", "none", "important");
  }

  function isVisible(el) {
    return el.getClientRects().length > 0;
  }

  // Thumbnails and shared reels can carry a "Reels" icon too. Those must stay.
  function isReelPreview(button) {
    const p = pathOf(button.getAttribute("href") || "");
    return /\/(p|reels?)\/[^/]+/.test(p) || !!button.querySelector("img, video");
  }

  // 1) Hide the Reels tab button.
  function hideTabs() {
    document.querySelectorAll("a[href]").forEach((a) => {
      const p = pathOf(a.getAttribute("href"));
      if (isReelFeed(p)) hide(a);
    });
    // "Reels" is the icon label in every language.
    document.querySelectorAll('svg[aria-label="Reels"]').forEach((svg) => {
      const button = svg.closest(BUTTONS);
      if (button && !isReelPreview(button)) hide(button);
    });
  }

  // 1a) The Explore tab (magnifier) stays, but opens the search page instead of
  // the Explore grid. Runs before Instagram's own click handler.
  function openSearchInstead(event) {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || !isExploreHome(pathOf(link.getAttribute("href")))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (location.pathname !== SEARCH_PATH) location.assign(SEARCH_PATH);
  }

  // 1b) Hide Threads links, buttons and badges.
  function hideThreads() {
    document.querySelectorAll('a[href*="threads.net"], a[href*="threads.com"]').forEach(hide);
    // The label sits on the icon or, on your own profile, on the link itself.
    document.querySelectorAll('svg[aria-label="Threads"], a[aria-label="Threads"], [role="button"][aria-label="Threads"]').forEach((el) => {
      hide(el.closest('a, [role="link"], [role="button"]') || el);
    });
  }

  // 1c) QR code button at the top right of your own profile (where Threads was).
  // Only your own profile has the settings gear in its header.
  const QR_ICON =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:block">' +
    '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3M21 21h-3v-1M14 21h1"/></svg>';

  function addQrButton() {
    const gear = document.querySelector('header a[href^="/accounts/settings"]');
    if (!gear) return;
    const header = gear.closest("header");
    if (header.querySelector("#noreels-qr")) return;
    const row = header.firstElementChild;
    const rightSide = row && row.lastElementChild;
    if (!rightSide || rightSide.contains(gear)) return;

    const link = document.createElement("a");
    link.id = "noreels-qr";
    link.href = "/qr/";
    link.setAttribute("aria-label", "QR-Code");
    link.style.cssText = "display:block;color:inherit";
    link.innerHTML = QR_ICON;
    rightSide.appendChild(link);
  }

  // 1d) Re-center the bottom tab bar after tabs are removed.
  // Starts at the Home (or Messages) tab at the bottom of the screen, so links in
  // the feed or in chats are never mistaken for tabs.
  function findBottomBar() {
    const tab = Array.from(document.querySelectorAll("a[href]")).find((a) => {
      const p = pathOf(a.getAttribute("href"));
      if (p !== "/" && !/^\/direct\/inbox\/?$/.test(p)) return false;
      const r = a.getBoundingClientRect();
      return r.height > 0 && r.top > window.innerHeight * 0.75 && r.top < window.innerHeight;
    });
    if (!tab) return null;

    // Climb while the parent is still a low strip; anything taller is page content.
    let bar = tab;
    while (bar.parentElement && bar.parentElement !== document.body &&
           bar.parentElement.getBoundingClientRect().height <= 120) {
      bar = bar.parentElement;
    }
    return bar;
  }

  function centerBottomBar() {
    const bar = findBottomBar();
    if (!bar) return;
    const links = Array.from(bar.querySelectorAll("a[href]")).filter(isVisible);
    if (links.length < 2) return;

    // Row = smallest element containing the first and last visible bottom tab.
    const last = links[links.length - 1];
    let row = links[0].parentElement;
    while (!row.contains(last)) row = row.parentElement;

    // Drop slots that only hold hidden tabs.
    Array.from(row.children).forEach((slot) => {
      const tabs = Array.from(slot.querySelectorAll(BUTTONS));
      if (tabs.length && !tabs.some(isVisible)) hide(slot);
    });

    row.style.setProperty("display", "flex", "important");
    row.style.setProperty("justify-content", "space-evenly", "important");
    Array.from(row.children).forEach((slot) => {
      if (slot.style.display === "none") return;
      slot.style.setProperty("flex", "1 1 0", "important");
      // Some tabs (Home) sit left-aligned inside their slot, so center those too.
      let node = Array.from(slot.querySelectorAll(BUTTONS)).find(isVisible);
      while (node && node !== row) {
        node.style.setProperty("justify-content", "center", "important");
        node = node.parentElement;
      }
    });
  }

  // 2) Hide "use the app" banners and buttons.
  // Finds the prompt's button, then hides the floating bar around it,
  // unless it also holds the normal navigation or real content such as a reel,
  // a story or a chat (then only the button goes).
  function floatingContainer(el) {
    let node = el;
    for (let i = 0; i < 10 && node && node !== document.body; i++) {
      const pos = getComputedStyle(node).position;
      if (pos === "fixed" || pos === "sticky") return node;
      node = node.parentElement;
    }
    return null;
  }

  function holdsNavigation(el) {
    return !!el.querySelector('a[href^="/direct"], a[href="/"], svg[aria-label="Home"], svg[aria-label="Startseite"]');
  }

  function holdsContent(el) {
    if (el.querySelector('main, article, video, textarea, [contenteditable="true"], [role="textbox"]')) return true;
    // A tall layer that is not a dialog is a page that may still be loading.
    const isDialog = el.matches('[role="dialog"]') || !!el.querySelector('[role="dialog"]');
    return !isDialog && el.getBoundingClientRect().height > window.innerHeight * 0.6;
  }

  // Real App Store / app links only. Links people share run through
  // l.instagram.com and merely mention the store in their address.
  function isAppLink(href) {
    try {
      const u = new URL(href, location.origin);
      return ["apps.apple.com", "itunes.apple.com"].includes(u.hostname) ||
             ["instagram:", "itms-apps:"].includes(u.protocol);
    } catch (e) { return false; }
  }

  function hideAppPrompts() {
    const candidates = document.querySelectorAll(
      'a, button, [role="button"], [role="link"]'
    );
    candidates.forEach((el) => {
      const text = (el.textContent || "").trim().toLowerCase();
      const isAppText = text.length < 40 && APP_PROMPT_TEXTS.includes(text);
      if (!isAppText && !isAppLink(el.getAttribute("href") || "")) return;

      const bar = floatingContainer(el);
      if (bar && !holdsNavigation(bar) && !holdsContent(bar)) hide(bar);
      else hide(el);
    });

    // Safari's own "Open in App Store" banner is triggered by this tag.
    document.querySelectorAll('meta[name="apple-itunes-app"]').forEach((m) => m.remove());
  }

  // 3) Keep the opened reel in place.
  // Reels opened from a chat (and /reels/ID) sit on top of an endless list of
  // suggestions, and the address does not change while swiping. The list is a
  // scroll area whose videos fill its full height; switch its scrolling off.
  // The home feed scrolls the page itself, so it is not affected.
  function lockReelViewer() {
    document.querySelectorAll("video").forEach((video) => {
      const height = video.getBoundingClientRect().height;
      if (height < window.innerHeight * 0.6) return;
      let node = video.parentElement;
      while (node && node !== document.body) {
        if (node.style.getPropertyPriority("overflow-y") === "important") return;  // already locked
        if (/auto|scroll/.test(getComputedStyle(node).overflowY) &&
            node.clientHeight > window.innerHeight * 0.6) {
          if (height >= node.clientHeight * 0.9) {
            node.style.setProperty("overflow-y", "hidden", "important");
          }
          return;
        }
        node = node.parentElement;
      }
    });
  }

  // 3b) Double-tap a chat message to react with a heart, like in the app.
  // Uses Instagram's own buttons: the message's hidden "react" button, then the
  // heart in the small picker. A second double-tap takes the heart away again.
  const REACT_LABEL = /^(Reagiere|React)\b/;
  const DOUBLE_TAP_MS = 350;

  // The message at this element, or null if the tap belongs to something else.
  function messageAt(target) {
    if (!location.pathname.startsWith("/direct/")) return null;
    const message = target.closest('[role="article"]');
    if (!message) return null;
    // Links and small controls (play button of a voice message ...) work as usual.
    const control = target.closest("button, input, textarea, " + BUTTONS);
    if (control && message.contains(control)) {
      const isOutsideLink = control.matches("a[href]") &&
        new URL(control.href, location.origin).host !== location.host;
      const isSmall = control.getBoundingClientRect().height < message.getBoundingClientRect().height * 0.5;
      if (isOutsideLink || isSmall || control.target === "_blank") return null;
    }
    return reactButton(message) ? message : null;
  }

  function reactButton(message) {
    // Climb to the row of this message, never into the neighbouring ones.
    for (let row = message.parentElement; row; row = row.parentElement) {
      if (row.querySelectorAll('[role="article"]').length > 1) return null;
      const button = Array.from(row.querySelectorAll('[role="button"][aria-label], button[aria-label]'))
        .find((b) => REACT_LABEL.test(b.getAttribute("aria-label")));
      if (button) return button;
    }
    return null;
  }

  function findHeart() {
    return Array.from(document.querySelectorAll('[role="dialog"] [role="button"], [role="dialog"] button'))
      .find((b) => isVisible(b) && b.textContent.trim().replace("\uFE0F", "") === "\u2764");
  }

  function reactWithHeart(message) {
    const button = reactButton(message);
    if (!button || findHeart()) return;
    button.click();
    // The picker needs a moment. If the heart never shows up, the picker simply stays open.
    let tries = 0;
    const timer = setInterval(() => {
      const heart = findHeart();
      if (heart) heart.click();
      if (!heart && ++tries <= 30) return;
      clearInterval(timer);
      if (heart) reportFound("heart"); else reportMissing("heart");
    }, 50);
  }

  // Finger taps are counted here and not as clicks: on iPhone the first tap on a
  // message only shows its options (reply, react) and never becomes a click.
  let touchStart = null;
  let lastTouch = null;
  let ignoreClicksUntil = 0;

  function onTouchStart(event) {
    const t = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: t.clientX, y: t.clientY, time: Date.now() } : null;
  }

  function onTouchEnd(event) {
    const t = event.changedTouches[0];
    const start = touchStart;
    touchStart = null;
    const isTap = start && Date.now() - start.time < 300 &&   // no long press, no scrolling
                  Math.hypot(t.clientX - start.x, t.clientY - start.y) < 12;
    const message = isTap && event.target instanceof Element ? messageAt(event.target) : null;
    const previous = lastTouch;
    lastTouch = message && { message, time: Date.now() };
    if (!message || !previous || previous.message !== message ||
        Date.now() - previous.time > DOUBLE_TAP_MS) return;

    lastTouch = null;
    if (heldTap) clearTimeout(heldTap.timer);
    heldTap = null;
    event.preventDefault();  // the second tap must not open the reel
    ignoreClicksUntil = Date.now() + 500;
    reactWithHeart(message);
  }

  // The first click is held back briefly, because it would open a shared reel or
  // photo at once. Without a second tap it is passed on as normal.
  let heldTap = null;

  function onMessageTap(event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;  // our own clicks pass
    const target = event.target;
    const message = messageAt(target);
    if (message && Date.now() < ignoreClicksUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    const first = heldTap;
    if (first) {
      clearTimeout(first.timer);
      heldTap = null;
      if (first.message !== message) first.target.click();
    }
    if (!message) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (first && first.message === message) {
      reactWithHeart(message);
      return;
    }
    const timer = setTimeout(() => {
      heldTap = null;
      if (target.isConnected) target.click();
    }, DOUBLE_TAP_MS);
    heldTap = { message, target, timer };
  }

  // 3c) Bigger buttons next to a chat message (options, reply, react), further
  // apart. They only use free space, so messages never get narrower.
  const ACTION_SIZE = 48;  // Instagram uses 24

  function enlargeMessageActions() {
    if (!location.pathname.startsWith("/direct/")) return;
    document.querySelectorAll('[role="group"] [role="button"][aria-label]').forEach((react) => {
      if (!REACT_LABEL.test(react.getAttribute("aria-label"))) return;
      const group = react.closest('[role="group"]');
      const box = group.parentElement;      // reserves the space for the buttons
      const pair = box.parentElement;       // message + buttons
      const line = pair && pair.parentElement;  // full width of the chat
      if (!line || !pair.querySelector('[role="article"]') || box.querySelector('[role="article"]')) return;

      const width = (el) => el.getBoundingClientRect().width;
      const others = (parent, skip) => Array.from(parent.children)
        .reduce((sum, el) => sum + (el === skip ? 0 : width(el)), 0);
      const free = Math.floor(line.clientWidth - others(line, pair) - others(pair, box));
      const buttons = Array.from(group.querySelectorAll('[role="button"]'));
      const size = Math.min(ACTION_SIZE, Math.floor(free / buttons.length));
      if (size <= 24 || box.dataset.noreelsSize === size + "x" + buttons.length) return;
      box.dataset.noreelsSize = size + "x" + buttons.length;

      const set = (el, styles) => Object.keys(styles).forEach((k) => el.style.setProperty(k, styles[k], "important"));
      const total = size * buttons.length + "px";
      // The negative margin keeps the line as low as before.
      set(box, { width: total, padding: "0", margin: "-10px 0" });
      set(group, { width: total });
      buttons.forEach((button) => {
        // The wrappers copy the width of the row around them, so size them too.
        for (let el = button.parentElement; el !== group && !buttons.some((b) => b !== button && el.contains(b)); el = el.parentElement) {
          set(el, { width: size + "px" });
        }
        // Round buttons would ignore taps near their corners.
        set(button, { width: size + "px", height: "44px", padding: "0", "box-sizing": "border-box", "border-radius": "8px" });
        button.querySelectorAll("svg").forEach((svg) => set(svg, { width: "24px", height: "24px" }));
      });
    });
  }

  // 4) Redirects and swipe blocking by address.
  let lastPath = null;
  let leavingUntil = 0;  // a page load is under way; repeating it would restart it
  let undoSince = 0;     // when history.back() was called for the current swipe

  function leaveTo(path) {
    leavingUntil = Date.now() + 10000;
    location.replace(path);
  }

  function checkPath() {
    const p = location.pathname;
    if (Date.now() < leavingUntil) return;

    if ((SETTINGS.blockReelsFeed && isReelFeed(p)) ||
        (SETTINGS.searchWithoutExplore && isExploreHome(p))) {
      leaveTo("/");
      return;
    }
    // Reel -> different reel = swiping. Undo it.
    // (/reel/ID -> /reels/ID is the same reel, so compare the IDs.)
    const from = reelId(lastPath);
    const to = reelId(p);
    if (SETTINGS.blockReelSwiping && from && to && from !== to) {
      if (!undoSince) {
        undoSince = Date.now();
        history.back();
      } else if (Date.now() - undoSince > 1500) {
        leaveTo(lastPath);  // going back had no effect, so reload the first reel
      }
      return;
    }
    undoSince = 0;
    lastPath = p;
  }

  // 5) Self-check: notices when Instagram changed and a part of this script no
  // longer finds what it needs. Looks at the open page only and sends nothing.
  // The counters are kept in this browser (localStorage).
  const CHECK_EVERY_MS = 2000;
  const MISSING_AFTER_MS = 8000;           // missing this long counts as one failure ...
  const FAILURE_GAP_MS = 10 * 60 * 1000;   // ... at most one per page visit and 10 minutes
  const FAILURES_UNTIL_NOTE = 3;           // in a row; one success starts over
  const NOTE_GAP_MS = 24 * 60 * 60 * 1000; // the same note at most once a day
  const CHECK_STORE = "noreels-check";

  // test: true = found, false = missing, null = this page can't tell.
  const CHECKS = {
    bottomBar: {
      text: "the bottom bar",
      on: () => SETTINGS.centerBottomBar || SETTINGS.hideReelsTab,
      test: () => onLoadedFeed() ? !!findBottomBar() : null,
    },
    reelsTab: {
      text: "hiding the Reels button",
      on: () => SETTINGS.hideReelsTab,
      test: () => {
        const bar = onLoadedFeed() && findBottomBar();
        if (!bar) return null;
        return !!bar.querySelector('svg[aria-label="Reels"]') ||
          Array.from(bar.querySelectorAll("a[href]")).some((a) => isReelFeed(pathOf(a.getAttribute("href"))));
      },
    },
    search: {
      text: "the search button",
      on: () => SETTINGS.searchWithoutExplore,
      test: () => {
        const bar = onLoadedFeed() && findBottomBar();
        if (!bar) return null;
        return Array.from(bar.querySelectorAll("a[href]")).some((a) => pathOf(a.getAttribute("href")).startsWith("/explore/"));
      },
    },
    chat: {
      text: "double-tap and bigger buttons in chats",
      on: () => SETTINGS.doubleTapHeart || SETTINGS.biggerMessageButtons,
      test: () => {
        if (!location.pathname.startsWith("/direct/t/")) return null;
        const messages = Array.from(document.querySelectorAll('[role="article"]')).filter(isVisible);
        return messages.length ? messages.some(reactButton) : null;
      },
    },
    heart: {  // reported by reactWithHeart
      text: "double-tap to react with a heart",
      on: () => SETTINGS.doubleTapHeart,
      test: () => null,
    },
    reelSwiping: {
      text: "blocking the next reel",
      on: () => SETTINGS.blockReelSwiping,
      test: () => {
        if (!location.pathname.startsWith("/direct/") && !reelId(location.pathname)) return null;
        // Several screen-high videos = a reel with more reels below it.
        const videos = Array.from(document.querySelectorAll("video"))
          .filter((v) => v.getBoundingClientRect().height > window.innerHeight * 0.6);
        if (videos.length < 2) return null;
        for (let node = videos[0].parentElement; node; node = node.parentElement) {
          if (node.style.getPropertyPriority("overflow-y") === "important") return true;
        }
        return false;
      },
    },
    qrCode: {
      text: "the QR code button on your profile",
      on: () => SETTINGS.qrCodeButton,
      test: () => {
        if (document.getElementById("noreels-qr")) return true;
        // Only your own profile has an "edit profile" button.
        return document.querySelector('main a[href^="/accounts/edit"]') &&
          !location.pathname.startsWith("/accounts/") ? false : null;
      },
    },
  };

  function onLoadedFeed() {
    return location.pathname === "/" && !!document.querySelector("article");
  }

  function readStore() {
    try { return JSON.parse(localStorage.getItem(CHECK_STORE)) || {}; } catch (e) { return {}; }
  }

  function writeStore(store) {
    try { localStorage.setItem(CHECK_STORE, JSON.stringify(store)); } catch (e) { /* private mode */ }
  }

  function reportFound(id) {
    const store = readStore();
    if (!store[id] || !store[id].failures) return;
    store[id].failures = 0;
    writeStore(store);
  }

  function reportMissing(id) {
    if (!SETTINGS.breakageNotice) return;
    const now = Date.now();
    const store = readStore();
    const entry = store[id] || (store[id] = { failures: 0, last: 0, noted: 0 });
    if (now - entry.last < FAILURE_GAP_MS) return;
    entry.failures++;
    entry.last = now;
    if (entry.failures >= FAILURES_UNTIL_NOTE && now - entry.noted > NOTE_GAP_MS) {
      entry.noted = now;
      showNote(CHECKS[id].text);
    }
    writeStore(store);
  }

  function showNote(text) {
    if (document.getElementById("noreels-note")) return;
    const note = document.createElement("div");
    note.id = "noreels-note";
    note.textContent = "Instagram Without Reels: " + text + " may have stopped working. " +
      "Instagram probably changed its website. Tap to close.";
    note.style.cssText = "position:fixed;left:12px;right:12px;bottom:80px;z-index:2147483647;" +
      "padding:12px 14px;border-radius:12px;background:#262626;color:#fff;" +
      "font:14px/1.4 -apple-system,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.4)";
    note.addEventListener("click", () => note.remove());
    document.body.appendChild(note);
  }

  let checkedPath = null;
  let missingSince = {};
  let reported = {};

  function selfCheck() {
    if (location.pathname !== checkedPath || document.visibilityState !== "visible" || !navigator.onLine) {
      checkedPath = location.pathname;
      missingSince = {};
      reported = {};
      return;
    }
    Object.keys(CHECKS).forEach((id) => {
      if (!CHECKS[id].on()) return;
      const found = CHECKS[id].test();
      if (found !== false) {
        delete missingSince[id];
        if (found) reportFound(id);
        return;
      }
      if (!missingSince[id]) missingSince[id] = Date.now();
      if (reported[id] || Date.now() - missingSince[id] < MISSING_AFTER_MS) return;
      reported[id] = true;
      reportMissing(id);
    });
  }

  function cleanPage() {
    if (SETTINGS.hideReelsTab) hideTabs();
    if (SETTINGS.hideThreads) hideThreads();
    if (SETTINGS.qrCodeButton) addQrButton();
    if (SETTINGS.hideAppPrompts) hideAppPrompts();
    if (SETTINGS.blockReelSwiping) lockReelViewer();
    if (SETTINGS.biggerMessageButtons) enlargeMessageActions();
    if (SETTINGS.centerBottomBar) centerBottomBar();
  }

  function tick() {
    checkPath();
    cleanPage();
  }

  // Instagram is a single-page app and redraws often, so re-check regularly.
  // Bursts of changes are bundled into one run per frame.
  let queued = false;
  function queueTick() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; tick(); });
  }

  if (SETTINGS.searchWithoutExplore) window.addEventListener("click", openSearchInstead, true);
  if (SETTINGS.doubleTapHeart) {
    window.addEventListener("click", onMessageTap, true);
    window.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    window.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
  }
  tick();
  setInterval(tick, 250);
  if (SETTINGS.breakageNotice) setInterval(selfCheck, CHECK_EVERY_MS);
  new MutationObserver(queueTick).observe(document, { childList: true, subtree: true });
})();
