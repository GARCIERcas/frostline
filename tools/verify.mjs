// Контрольные суммы сняты с оригинала до разделения проекта.
import "./build.mjs";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";

const hash = (data) => createHash("sha256").update(data).digest("hex");
const built = readFileSync("dist/Frostline.html", "utf8");
const expected = {
  assets: "5ba76fbed5acc0f67a1c0178ba868f43d877f119972ce0cb6f0ed92478c0bbab",
  html: "4ae8c27e184823071a31b1b8abafc39e5f6351e8779c5a6c60d40098fdd1a33a",
  fonts: [
    "139b82dba2311af90b6e1423dab83f1be46aadd23e001c79cdd5c08f3b228bd3",
    "dbbf6b8c64822a5fc245b36b0c4857f0cf780381c1a0fb1e32231243a4a9728b",
    "89ed3b6a3c96d2b8b928f73eb89769c422b018f8babe5b42c59312f0d22fe05f",
    "76db0472cb28663c4655985ab626f588b118bd9fca78fa05db75910f7db2a443",
  ],
  cabin: [
    "0c4581ae9dd73be4b889a096136fd962b3be7d2042d7f7c6615ce7e8ebde1911",
    "e77d738391227b93402e8c0ce71ca2a2fe325b6c5f6d9956aefe28ddbf70396c",
    "9c2c4b1970a622248b5d3a5b4fbc37e2b4c60bcbe8a6bb8dbfb2efdf56cd794a",
  ],
};

function extract(page) {
  const block = page.match(/<script>window\.ASSETS=(.*?)<\/script>/s)[1];
  const fonts = [...page.matchAll(/data:font\/woff2;base64,([\w+/=]+)/g)];
  const cabin = [...page.matchAll(/Qr\("(H4sI[\w+/=]+)"\)/g)];
  return {
    assets: hash(block),
    html: hash(page.split("<body>")[1].split("<script>")[0].trim()),
    fonts: fonts.map((m) => hash(m[1])),
    cabin: cabin.map((m) => hash(m[1])),
  };
}

const result = extract(built);
assert.deepEqual(result, expected, "Различаются разметка, ресурсы, освещение или шрифты.");
assert.equal(result.fonts.length, 4);
assert.equal(result.cabin.length, 3);

const meshes = JSON.parse(readFileSync("assets/models/meshes.json", "utf8"));
const geometry = gunzipSync(readFileSync("assets/models/geometry.bin.gz"));
const bytes = meshes.reduce((sum, [, , vertices, indices]) =>
  sum + 16 * vertices + 2 * (indices + indices % 2), 0);
assert.equal(geometry.length, bytes, "Размер геометрии расходится с таблицей мешей.");
assert.equal(hash(built), "fa3b2df7b4e03290d13abfbe6bf87ee6eff5b2c9bc79dc2a1e3880ac4d181c62",
  "Сборка отличается от первой проверенной версии. После правок это ожидаемо.");
console.log("Сверка с оригиналом и первой проверенной сборкой пройдена.");
