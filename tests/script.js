// Finds the userscript (the only *.user.js file in this folder) and its settings.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const files = fs.readdirSync(root).filter((name) => name.endsWith(".user.js"));
if (files.length !== 1) throw new Error("Expected exactly one *.user.js file, found: " + files.join(", "));

const file = path.join(root, files[0]);
const source = fs.readFileSync(file, "utf8");

// { hideReelsTab: true, ... } as written in the script.
function readSettings(code = source) {
  const block = /const SETTINGS = \{([\s\S]*?)\n\s*\};/.exec(code);
  if (!block) throw new Error("SETTINGS block not found");
  return Object.fromEntries(
    Array.from(block[1].matchAll(/^\s*(\w+): (true|false),/gm), (m) => [m[1], m[2] === "true"])
  );
}

// The script with some settings changed, for the tests.
function withSettings(changes) {
  return Object.entries(changes).reduce((code, [name, value]) => {
    const line = new RegExp(`(\\n\\s*${name}: )(true|false),`);
    if (!line.test(code)) throw new Error("Unknown setting: " + name);
    return code.replace(line, `$1${value},`);
  }, source);
}

module.exports = { file, source, readSettings, withSettings };
