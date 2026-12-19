// node demo.js    Invented names only; the app's own list is not part of this repository.
const assert = require("assert");
const Search = require("./search.js");

const rows = Search.index([
  { type: "page", id: "a", name: "Green leaf beetle", sci: "Exempla viridis", aliases: ["leaf beetle"] },
  { type: "page", id: "b", name: "Phantom scale", sci: "Exempla alba", aliases: [] },
  { type: "page", id: "c", name: "Striped moth", sci: "Exempla lineata", aliases: ["stripe moth"] },
]);

for (const typed of ["gre", "beetle", "fantom skale", "stripd moth", "elephant"]) {
  const hits = Search.find(rows, typed, 3).list;
  console.log(typed.padEnd(14), hits.map((h) => `${h.entry.name} (${h.how})`).join(", ") || "no match");
}

assert.equal(Search.find(rows, "gre", 3).list[0].entry.id, "a");
assert.equal(Search.find(rows, "fantom skale", 3).list[0].entry.id, "b");
assert.equal(Search.find(rows, "stripd moth", 3).list[0].how, "fuzzy");
assert.equal(Search.find(rows, "elephant", 3).list.length, 0);
console.log("checks passed");
