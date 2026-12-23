import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { deliverLead, type Lead, type LeadStore } from "./lead-delivery";

const LEAD: Lead = {
  name: "Test Person",
  email: "test@example.com",
  company: "Example Co",
  message: "We need help with our CRM.",
  industry: "manufacturing",
  topic: "CRM implementation",
  sourcePath: "/industries/manufacturing/",
};
const URL_WITH_KEY = "https://flow.example.com/run?sig=top-secret-key";

let logs: string[] = [];
const realError = console.error;
beforeEach(() => {
  logs = [];
  console.error = (...args: unknown[]) => void logs.push(args.map(String).join(" "));
});
afterEach(() => {
  console.error = realError;
});

function fakeFetch(status: number) {
  const bodies: Record<string, unknown>[] = [];
  const fetchFn = (async (_url: unknown, init?: RequestInit) => {
    bodies.push(JSON.parse(String(init?.body)));
    return new Response(null, { status });
  }) as typeof fetch;
  return { fetchFn, bodies };
}

function fakeStore(overrides: Partial<LeadStore> = {}) {
  const forwarded: string[] = [];
  const store: LeadStore = {
    save: async () => "saved-1",
    markForwarded: async (id) => void forwarded.push(id),
    ...overrides,
  };
  return { store, forwarded };
}

test("webhook alone delivers the lead with every field mapped", async () => {
  const { fetchFn, bodies } = fakeFetch(202);
  assert.equal(await deliverLead(LEAD, { store: null, webhookUrl: URL_WITH_KEY, fetchFn }), true);
  assert.equal(bodies.length, 1);
  const { submissionId, submittedAt, text, ...fields } = bodies[0];
  assert.deepEqual(fields, LEAD);
  assert.match(String(submissionId), /^[0-9a-f-]{36}$/);
  assert.ok(!Number.isNaN(Date.parse(String(submittedAt))));
  assert.match(String(text), /Test Person \(Example Co\) <test@example\.com>/);
});

test("without a database, a failing webhook is reported to the visitor", async () => {
  const { fetchFn } = fakeFetch(500);
  assert.equal(await deliverLead(LEAD, { store: null, webhookUrl: URL_WITH_KEY, fetchFn }), false);
});

test("nothing configured never pretends the lead was received", async () => {
  assert.equal(await deliverLead(LEAD, { store: null, webhookUrl: undefined }), false);
  assert.equal(await deliverLead(LEAD, { store: null, webhookUrl: "  " }), false);
});

test("a saved lead survives a failing webhook and stays un-forwarded", async () => {
  const { store, forwarded } = fakeStore();
  const { fetchFn } = fakeFetch(500);
  assert.equal(await deliverLead(LEAD, { store, webhookUrl: URL_WITH_KEY, fetchFn }), true);
  assert.deepEqual(forwarded, []);
});

test("a saved and forwarded lead keeps one id in both places", async () => {
  const { store, forwarded } = fakeStore();
  const { fetchFn, bodies } = fakeFetch(202);
  assert.equal(await deliverLead(LEAD, { store, webhookUrl: URL_WITH_KEY, fetchFn }), true);
  assert.equal(bodies[0].submissionId, "saved-1");
  assert.deepEqual(forwarded, ["saved-1"]);
});

test("a database outage still delivers through the webhook", async () => {
  const { store, forwarded } = fakeStore({
    save: async () => {
      throw new Error("database is down");
    },
  });
  const { fetchFn, bodies } = fakeFetch(202);
  assert.equal(await deliverLead(LEAD, { store, webhookUrl: URL_WITH_KEY, fetchFn }), true);
  assert.equal(bodies.length, 1);
  assert.deepEqual(forwarded, []);
});

test("the webhook key never reaches the logs", async () => {
  const fetchFn = (async (url: unknown) => {
    throw new TypeError(`Failed to parse URL from ${url}`);
  }) as typeof fetch;
  assert.equal(await deliverLead(LEAD, { store: null, webhookUrl: URL_WITH_KEY, fetchFn }), false);
  assert.ok(logs.length > 0);
  assert.ok(!logs.join("\n").includes("top-secret-key"));
});
