#!/usr/bin/env node
/**
 * Privacy and order checks for the Christmas meal page.
 * Run from this folder: node check.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const page = fs.readFileSync(path.join(root, "christmas-meal/index.html"), "utf8");
const orders = JSON.parse(fs.readFileSync(path.join(root, "christmas-meal/orders.json"), "utf8"));
const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
let failed = 0;

function assert(ok, message) {
  if (!ok) {
    failed += 1;
    console.error("FAIL " + message);
  }
}

const names = orders.guests.map((guest) => guest.name);
assert(
  names.join(",") === "Darren,Nial,Karim,James,Liam,Chris,Jason,Matt",
  "guest list"
);
for (const guest of orders.guests) {
  assert(/^[A-Za-z]+$/.test(guest.name), "first name only: " + guest.name);
  assert(!guest.gag, "no gag on " + guest.name);
}
const byName = Object.fromEntries(orders.guests.map((guest) => [guest.name, guest]));
assert(byName.Darren.starter === "Soup" && byName.Darren.main === "Turkey" && byName.Darren.pudding === "Dark chocolate brownie", "Darren");
assert(byName.Nial.starter === "Sourdough" && byName.Nial.main === "Beef" && byName.Nial.pudding === "Dark chocolate brownie", "Nial");
assert(byName.Karim.starter === "Soup" && byName.Karim.main === "Turkey" && byName.Karim.pudding === "Christmas pudding", "Karim");
assert(byName.James.starter === "Soup" && byName.James.main === "Beef" && byName.James.pudding === "Clementine posset", "James");
assert(byName.Liam.starter === "Soup" && byName.Liam.main === "Turkey" && byName.Liam.pudding === "Clementine posset", "Liam");
assert(byName.Chris.starter === "Croquettes" && byName.Chris.main === "Turkey" && byName.Chris.pudding === "Dark chocolate brownie", "Chris");
assert(byName.Jason.starter === "Soup" && byName.Jason.main === "Turkey" && byName.Jason.pudding === "Clementine posset", "Jason");
assert(byName.Matt.unknown === true && !byName.Matt.starter && !byName.Matt.main && !byName.Matt.pudding, "Matt unknown");

const blob = page + "\n" + JSON.stringify(orders);
assert(/noindex,\s*nofollow/.test(page), "noindex");
assert(robots.includes("Disallow: /christmas-meal"), "robots disallow");
assert(!home.includes("christmas-meal"), "not linked from the home page");
assert(page.includes("Happy Christmas."), "welcome");
assert(page.includes("Matty's done a cracking job organising this."), "shout-out");
assert(page.includes("Saturday 19 December 2026, 5:30pm"), "date from the existing page");
assert(!page.includes("Sat 19 Dec"), "abbreviated date not used");
assert(page.includes("Riverside (off Water Lane), Richmond, Surrey") && page.includes("TW9 1TH"), "address");
assert(page.includes("Menu (PDF)") && page.includes("Directions") && page.includes(">Website<"), "buttons");
assert(page.includes("google.com/maps/search/"), "directions link");
assert(page.includes("https://www.thewhitecrossrichmond.com/wp-content/uploads/sites/181/2026/09/Cross-Feast.pdf"), "menu pdf");
assert(page.includes("https://www.thewhitecrossrichmond.com"), "website");
assert(page.includes("Fairytale of New York") && page.includes("The Pogues"), "singalong");
assert(page.includes("Dance Around the Yak") && page.includes("The Heston Lads"), "yak song");
assert(page.includes("Order unknown, TBC"), "unknown order");
assert(page.includes("<details") && page.includes("<summary>"), "collapsible orders");
assert(!/<details[^>]*\sopen/.test(page), "orders collapsed by default");
assert(page.includes("5:30's quite late, so what are we doing all day?"), "day heading");
assert(page.includes(">The Library pub</li>"), "library pub as plain text");
assert(page.includes('href="https://librarypot.uk/"'), "library pot link");
assert(page.includes("if (guest.unknown) return;"), "unknown left out of totals");
assert(page.includes(">Totals<"), "tally heading");
assert(page.includes('escapeHtml(item.name) + " x" + item.count'), "tally format");
assert(page.includes("prefers-reduced-motion"), "reduced motion");
assert(!/sort code|iban|account number|monzo|revolut|paypal|020 8940|07930|@[a-z0-9.-]+\.[a-z]{2,}/i.test(blob), "no bank or contact details");
assert(!/not ordered/i.test(blob), "no not-ordered wording");
assert(!/naughty|come on lads|bonio|reading glasses|dad joke|home turf|humming|young gentlemen/i.test(blob), "jokey copy removed");
assert(!/it was christmas eve babe|the boys of the nypd|i could have been someone/i.test(page), "no quoted lyrics");

if (failed) {
  console.error(failed + " failed");
  process.exit(1);
}
console.log("ok");
