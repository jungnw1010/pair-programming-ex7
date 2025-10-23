// server.js
const http = require("http");
const url = require("url");
const fs = require("fs");
const path = require("path");
const PORT = 3000;
const DB_FILE = path.join(__dirname, "students.json");
const INDEX = path.join(__dirname, "views", "index.html");
function ensureDB() {
if (!fs.existsSync(DB_FILE)) {
fs.writeFileSync(DB_FILE, JSON.stringify({ items: [], nextId: 1 }, null,
2));
}
}
function loadDB() {
ensureDB();
const raw = fs.readFileSync(DB_FILE, "utf8");
const data = JSON.parse(raw);
return { items: data.items || [], nextId: data.nextId || 1 };
}
function saveDB(items, nextId) {
fs.writeFileSync(DB_FILE, JSON.stringify({ items, nextId }, null, 2),
"utf8");
}
const server = http.createServer((req, res) => {
const parsed = url.parse(req.url, true);
if (parsed.pathname === "/") {
const html = fs.readFileSync(INDEX, "utf8");
res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
res.end(html);
return;
}
if (parsed.pathname === "/data.js") {
const db = loadDB();
const js = "const students = " + JSON.stringify(db.items, null, 2) + ";";
res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
res.end(js);
return;
}
if (parsed.pathname === "/add") {
const { name, score } = parsed.query;
const sc = Number(score);
if (!name || !Number.isFinite(sc)) {
res.writeHead(400, { "Content-Type": "text/plain" });
res.end("Bad request");
return;
}
const db = loadDB();
db.items.push({ id: db.nextId, name, score: sc });
saveDB(db.items, db.nextId + 1);
res.writeHead(302, { Location: "/" });
res.end();
return;
}
res.writeHead(404, { "Content-Type": "text/plain" });
res.end("Not found");
});
server.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));