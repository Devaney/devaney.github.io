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
  names.join(",") === "Matt,Nial,James,Karim,Darren,Jason,Liam,Chris",
  "guest list"
);
for (const guest of orders.guests) {
  assert(/^[A-Za-z]+$/.test(guest.name), "first name only: " + guest.name);
}
const byName = Object.fromEntries(orders.guests.map((guest) => [guest.name, guest]));
assert(byName.Liam.starter === "Soup" && byName.Liam.main === "Turkey" && byName.Liam.pudding === "Clementine posset", "Liam's order");
assert(byName.Chris.starter === "Croquettes" && byName.Chris.main === "Turkey" && byName.Chris.pudding === "Brownie", "Chris's order");
assert(byName.Chris.gag && byName.Chris.gag.line === "Brownie, not a Bonio", "Chris gag");
for (const name of ["Matt", "Nial", "James", "Karim", "Darren", "Jason"]) {
  const guest = byName[name];
  assert(!guest.starter && !guest.main && !guest.pudding, name + " not ordered");
}

const blob = page + "\n" + JSON.stringify(orders);
assert(/noindex,\s*nofollow/.test(page), "noindex");
assert(robots.includes("Disallow: /christmas-meal"), "robots disallow");
assert(!home.includes("christmas-meal"), "not linked from the home page");
assert(page.includes("8 of us confirmed"), "confirmed line");
assert(page.includes("Matty's done a cracking job organising this."), "shout-out");
assert(page.includes("£10 deposit"), "deposit");
assert(page.includes("Yak dancing optional but encouraged"), "yak");
assert(page.includes("Fairytale of New York") && page.includes("The Pogues"), "singalong");
assert(page.includes("thewhitecrossrichmond.com") && page.includes("Cross-Feast.pdf"), "links");
assert(page.includes("prefers-reduced-motion"), "reduced motion");
assert(!/sort code|iban|account number|monzo|revolut|paypal|@[a-z0-9.-]+\.[a-z]{2,}/i.test(blob), "no bank or contact details");
assert(!/it was christmas eve babe|the boys of the nypd|i could have been someone/i.test(page), "no quoted lyrics");

if (failed) {
  console.error(failed + " failed");
  process.exit(1);
}
console.log("ok");
