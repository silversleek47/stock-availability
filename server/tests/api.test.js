// Runs against a separate database called parts-stock-test, which it clears first.
import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import app from "../app.js";
import { connectDB } from "../config/db.js";
import Movement from "../models/Movement.js";
import Part from "../models/Part.js";
import User from "../models/User.js";

let server, url, manager, staff;

async function call(method, path, body, cookie) {
  const res = await fetch(url + path, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json(), cookie: res.headers.get("set-cookie") };
}
const signUp = (name) => call("POST", "/auth/register", { name, email: `${name}@test.com`, password: "password123" });

let next = 0;
async function newPart(stock = 0, reorderLevel = 0) {
  const res = await call("POST", "/parts", { partNumber: `t-${++next}`, name: `Part ${next}`, category: "Test", reorderLevel }, manager);
  assert.equal(res.status, 201);
  if (stock) await move(res.body._id, "received", stock);
  return res.body._id;
}
const move = (partId, type, quantity) => call("POST", "/movements", { partId, type, quantity }, staff);
const stockOf = async (id) => (await Part.findById(id)).quantity;

before(async () => {
  await connectDB({ dbName: "parts-stock-test" });
  await Promise.all([User.deleteMany(), Part.deleteMany(), Movement.deleteMany()]);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://127.0.0.1:${server.address().port}/api`;
  manager = (await signUp("manager")).cookie;
  staff = (await signUp("staff")).cookie;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
});

test("the first account is the manager, later ones are staff", async () => {
  assert.equal((await call("GET", "/auth/me", null, manager)).body.user.role, "manager");
  const me = (await call("GET", "/auth/me", null, staff)).body.user;
  assert.equal(me.role, "staff");
  assert.equal(me.password, undefined);
  const sneaky = await call("POST", "/auth/register", { name: "x", email: "x@test.com", password: "password123", role: "manager" });
  assert.equal(sneaky.body.user.role, "staff");
});

test("login refuses wrong passwords, query objects and duplicate emails", async () => {
  assert.match(manager, /HttpOnly/);
  assert.equal((await call("POST", "/auth/login", { email: "manager@test.com", password: "password123" })).status, 200);
  assert.equal((await call("POST", "/auth/login", { email: "manager@test.com", password: "wrong" })).status, 401);
  assert.equal((await call("POST", "/auth/login", { email: { $ne: "" }, password: "password123" })).status, 401);
  assert.equal((await call("POST", "/auth/login", { email: "manager@test.com", password: { toString: 1 } })).status, 401);
  assert.equal((await call("POST", "/auth/login")).status, 401);
  assert.equal((await signUp("staff")).status, 409);
});

test("broken cookies and awkward emails are refused quickly", async () => {
  const badJson = "token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e2JhZA.x";
  assert.equal((await call("GET", "/auth/me", null, badJson)).body.user, null);
  const started = Date.now();
  for (const email of ["@.".repeat(3000) + " a", "a@b", "a b@c.com", "a@@b.com", "a@b..com"]) {
    assert.equal((await call("POST", "/auth/register", { name: "x", email, password: "password123" })).status, 400);
  }
  assert.ok(Date.now() - started < 2000);
});

test("parts need a login, and only a manager can change them", async () => {
  assert.equal((await call("GET", "/parts")).status, 401);
  assert.equal((await call("GET", "/parts", null, "token=fake")).status, 401);
  const id = await newPart();
  const fields = { partNumber: "no", name: "No", category: "No" };
  assert.equal((await call("POST", "/parts", fields, staff)).status, 403);
  assert.equal((await call("PUT", `/parts/${id}`, fields, staff)).status, 403);
  assert.equal((await call("DELETE", `/parts/${id}`, null, staff)).status, 403);
});

test("parts are checked before saving", async () => {
  const add = (fields) => call("POST", "/parts", { partNumber: "DUP-1", name: "A", category: "B", ...fields }, manager);
  assert.equal((await add({ name: "" })).status, 400);
  assert.equal((await add({ reorderLevel: -1 })).status, 400);
  assert.equal((await add({ reorderLevel: 1.5 })).status, 400);
  assert.equal((await add({ name: { $gt: "" } })).status, 400);
  const added = await add({ quantity: 50 });
  assert.equal(added.status, 201);
  assert.equal(added.body.quantity, 0);
  assert.equal((await add({ partNumber: "dup-1" })).status, 409);
  assert.equal((await call("GET", "/parts/not-an-id", null, staff)).status, 404);
});

test("editing a part never changes its quantity", async () => {
  const id = await newPart(5);
  const res = await call("PUT", `/parts/${id}`, { partNumber: "ED-1", name: "New name", category: "Test", reorderLevel: 9, quantity: 500 }, manager);
  assert.equal(res.body.name, "New name");
  assert.equal(res.body.quantity, 5);
  assert.equal(res.body.status, "low");
});

test("stock goes up and down, and every change is in the history", async () => {
  const id = await newPart(10, 4);
  const sold = await move(id, "sold", 6);
  assert.equal(sold.status, 201);
  assert.equal(sold.body.part.quantity, 4);
  assert.equal(sold.body.part.status, "low");
  await move(id, "used", 4);
  const refused = await move(id, "sold", 1);
  assert.equal(refused.status, 409);
  assert.equal(refused.body.message, "Only 0 in stock");
  const history = (await call("GET", `/movements?part=${id}`, null, staff)).body;
  assert.deepEqual(history.map((m) => [m.type, m.quantity, m.stockAfter]), [["used", 4, 0], ["sold", 6, 4], ["received", 10, 10]]);
});

test("ten people selling the last 3 parts at once: only 3 succeed", async () => {
  const id = await newPart(3);
  const results = await Promise.all(Array.from({ length: 10 }, () => move(id, "sold", 1)));
  assert.equal(results.filter((r) => r.status === 201).length, 3);
  assert.equal(await stockOf(id), 0);
  assert.equal(await Movement.countDocuments({ part: id, type: "sold" }), 3);
});

test("bad movements change nothing", async () => {
  const id = await newPart(5);
  for (const quantity of [0, -2, 1.5, "3", null, 100001]) assert.equal((await move(id, "sold", quantity)).status, 400);
  assert.equal((await move(id, "stolen", 1)).status, 400);
  assert.equal((await move("nope", "sold", 1)).status, 400);
  assert.equal((await move("0123456789abcdef01234567", "sold", 1)).status, 404);
  assert.equal((await call("POST", "/movements", { partId: id, type: "sold", quantity: 1, note: "x".repeat(201) }, staff)).status, 400);
  assert.equal(await stockOf(id), 5);
});

test("if the history cannot be saved, the quantity is put back", async (t) => {
  const id = await newPart(5);
  t.mock.method(console, "error", () => {});
  t.mock.method(Movement.prototype, "save", async () => { throw new Error("disk full"); });
  assert.equal((await move(id, "sold", 2)).status, 500);
  assert.equal(await stockOf(id), 5);
});

test("search, filters and the summary", async () => {
  await call("POST", "/parts", { partNumber: "S-(1)", name: "Mirror (left)", category: "Body", reorderLevel: 2 }, manager);
  const find = async (query) => (await call("GET", `/parts?${query}`, null, staff)).body.parts.map((p) => p.name);
  assert.deepEqual(await find("search=mirror%20("), ["Mirror (left)"]);
  assert.deepEqual(await find("search=s-(1"), ["Mirror (left)"]);
  assert.deepEqual(await find("category=Body&stock=out"), ["Mirror (left)"]);
  assert.deepEqual(await find("category=Body&stock=low"), []);
  assert.deepEqual(await find("search=.*zzz"), []);
  assert.deepEqual(await find("search=mirror%00"), ["Mirror (left)"]);
  const { body } = await call("GET", "/parts/summary", null, staff);
  assert.equal(body.totalParts, await Part.countDocuments());
  assert.equal(body.reorder.length, body.low + body.out);
});

test("a part with stock cannot be deleted, an empty one can", async () => {
  const id = await newPart(1);
  assert.equal((await call("DELETE", `/parts/${id}`, null, manager)).status, 409);
  await move(id, "used", 1);
  assert.equal((await call("DELETE", `/parts/${id}`, null, manager)).status, 200);
  assert.equal((await call("GET", `/movements?part=${id}`, null, staff)).body.length, 2);
  assert.equal((await call("DELETE", `/parts/${id}`, null, manager)).status, 404);
});
