// Quick checks without a browser: syntax, header, settings, no forbidden calls.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { file, source, readSettings } = require("./script");

let failed = 0;
function check(name, passed) {
  console.log((passed ? "PASS " : "FAIL ") + name);
  if (!passed) failed++;
}

let syntaxOk = true;
try { execFileSync(process.execPath, ["--check", file], { stdio: "inherit" }); } catch (e) { syntaxOk = false; }
check("syntax", syntaxOk);

const header = source.slice(0, source.indexOf("// ==/UserScript=="));
check("header is at the very top", source.startsWith("// ==UserScript=="));
check("header: runs on instagram.com only",
  (header.match(/@match .*/g) || []).join() === "@match        *://*.instagram.com/*");
check("header: @run-at document-start", /@run-at\s+document-start/.test(header));
check("header: @inject-into content", /@inject-into\s+content/.test(header));

const forbidden = /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|eval|importScripts)\b|\bGM[_.]|\bconsole\./;
check("no network requests, GM functions, eval or console output", !forbidden.test(source));

const settings = readSettings();
const names = Object.keys(settings);
check("settings: every one is on by default", names.length > 0 && names.every((n) => settings[n]));
check("settings: every one is used", names.every((n) => source.includes("SETTINGS." + n)));
const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
check("settings: every one is explained in the README", names.every((n) => readme.includes("`" + n + "`")));
check("README names the script file", readme.includes(path.basename(file)));

console.log(failed ? failed + " failed" : "All static checks passed");
process.exit(failed ? 1 : 0);
