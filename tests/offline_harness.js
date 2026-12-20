// Runs static/offline.js under Node for tests/test_offline_engine.py: argv[2] is the
// corpus file, stdin a JSON list of API paths; prints a JSON list of {status, body}.
"use strict";
const fs = require("fs");
const path = require("path");
const engine = require(path.join(__dirname, "..", "static", "offline.js"));

const corpus = new engine.Corpus(JSON.parse(fs.readFileSync(process.argv[2], "utf8")));
const paths = JSON.parse(fs.readFileSync(0, "utf8"));
process.stdout.write(JSON.stringify(paths.map((p) => engine.answer(corpus, p))));
