import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSignup, validEmail, CONSENT } from '../site/js/signup.js';

const URL_ = 'https://abc.supabase.co';
const KEY = 'sb_publishable_test';

test('email check', () => {
  assert.equal(validEmail(' sam@example.com '), true);
  assert.equal(validEmail('sam@'), false);
  assert.equal(validEmail(''), false);
  assert.equal(validEmail(`${'a'.repeat(250)}@x.co`), false);
});

test('a good email is sent to the waiting list with the consent shown', async () => {
  const seen = [];
  const s = createSignup({ fetchImpl: (u, o) => { seen.push([u, o]); return Promise.resolve({ ok: true, status: 204 }); }, url: URL_, key: KEY });
  assert.deepEqual(await s.submit({ email: ' Sam@Example.com ', website: '' }), { ok: true });
  const [u, o] = seen[0];
  assert.equal(u, 'https://abc.supabase.co/rest/v1/rpc/join_waitlist');
  assert.equal(o.method, 'POST');
  assert.equal(o.headers.apikey, KEY);
  assert.equal(o.headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(o.body), { p_email: 'Sam@Example.com', p_consent: CONSENT });
  assert.equal(CONSENT, 'We will email you once, when commissions open. Unsubscribe any time.');
});

test('a bot that fills the hidden field gets a thank you and sends nothing', async () => {
  let calls = 0;
  const s = createSignup({ fetchImpl: () => { calls += 1; return Promise.resolve({ ok: true }); }, url: URL_, key: KEY });
  assert.deepEqual(await s.submit({ email: 'bot@spam.test', website: 'http://spam' }), { ok: true });
  assert.equal(calls, 0);
});

test('a bad email is caught before sending', async () => {
  let calls = 0;
  const s = createSignup({ fetchImpl: () => { calls += 1; return Promise.resolve({ ok: true }); }, url: URL_, key: KEY });
  assert.deepEqual(await s.submit({ email: 'nope', website: '' }), { ok: false, error: 'Please check your email address.' });
  assert.equal(calls, 0);
});

test('a failure says so plainly', async () => {
  const down = createSignup({ fetchImpl: () => Promise.reject(new Error('offline')), url: URL_, key: KEY });
  assert.deepEqual(await down.submit({ email: 'sam@example.com', website: '' }), { ok: false, error: 'That did not send. Please try again.' });
  const refused = createSignup({ fetchImpl: () => Promise.resolve({ ok: false, status: 400 }), url: URL_, key: KEY });
  assert.deepEqual(await refused.submit({ email: 'sam@example.com', website: '' }), { ok: false, error: 'That did not send. Please try again.' });
});
