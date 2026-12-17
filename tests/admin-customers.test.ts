import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { ObjectId } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";

// A throwaway database in memory: never the one in .env.local.
let server: MongoMemoryServer;
let close: () => Promise<void>;

before(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri();
  process.env.MONGODB_DB = "customers_test";
  const { collections, getClient, getDb } = await import("../src/lib/db/mongo");
  // Indexes are built in the background on a new database; "once per ref" needs its unique one.
  const db = await getDb();
  await db.collection(collections.creditLedger).createIndex({ ref: 1 }, { unique: true, partialFilterExpression: { ref: { $type: "string" } } });
  await db.collection(collections.billingEvents).createIndex({ eventId: 1 }, { unique: true });
  close = async () => (await getClient()).close();
});
after(async () => {
  await close();
  await server.stop();
});

describe("admin customer credits", () => {
  it("accepts only whole numbers from 1 to 1000", async () => {
    const { parseAdjustAmount } = await import("../src/lib/credits/rules");
    assert.equal(parseAdjustAmount(" 25 "), 25);
    assert.equal(parseAdjustAmount("1000"), 1000);
    for (const bad of ["0", "-5", "1.5", "1001", "1e3", "", "abc", null, 5]) assert.equal(parseAdjustAmount(bad), null, String(bad));
  });

  it("gives and removes credits once each, never below zero, and blocks with sign-out", async () => {
    const { collections, getDb } = await import("../src/lib/db/mongo");
    const { adjustCredits, creditBalance, spendCredit } = await import("../src/lib/credits");
    const { customerHistory, getCustomer, listCustomers, setCustomerBlocked } = await import("../src/lib/admin/services/customers");
    const db = await getDb();
    const userId = new ObjectId();
    const now = new Date();
    await db.collection(collections.users).insertOne({ _id: userId, googleSub: "test", email: "sam@example.com", name: "Sam (Test)", status: "active", credits: 10, createdAt: now, lastLoginAt: now });
    await db.collection(collections.userSessions).insertOne({ userId, tokenHash: "x", createdAt: now, expiresAt: new Date(now.getTime() + 60_000) });
    const base = { userId, adminEmail: "admin@example.com", note: "sorry" };

    assert.equal(await adjustCredits({ ...base, amount: 5, ref: "a" }), "applied");
    assert.equal(await adjustCredits({ ...base, amount: 5, ref: "a" }), "repeat");
    assert.equal(await creditBalance(userId), 15);
    assert.equal(await adjustCredits({ ...base, amount: -16, ref: "b" }), "not_enough");
    assert.equal(await creditBalance(userId), 15);
    assert.equal(await adjustCredits({ ...base, amount: -15, ref: "c" }), "applied");
    assert.equal(await creditBalance(userId), 0);
    assert.equal(await adjustCredits({ ...base, amount: 2, ref: "d" }), "applied");
    assert.ok(await spendCredit(userId));

    const id = userId.toHexString();
    const customer = await getCustomer(id);
    assert.equal(customer?.credits, 1);
    assert.equal(customer?.used, 1);
    assert.equal((await customerHistory(id)).length, 4, "the refused removal leaves no row");
    assert.equal((await listCustomers({ q: "sam (", page: 1, pageSize: 10 })).total, 1);
    assert.equal((await listCustomers({ q: ".*", page: 1, pageSize: 10 })).total, 0);
    assert.equal(await getCustomer("nope"), null);

    assert.equal(await setCustomerBlocked(id, true), true);
    assert.equal((await getCustomer(id))?.status, "blocked");
    assert.equal(await db.collection(collections.userSessions).countDocuments({ userId }), 0);
  });
});
