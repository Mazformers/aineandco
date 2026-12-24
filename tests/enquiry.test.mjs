import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiry, checkPhoto, PRIVACY, validEmail } from '../site/js/enquiry.js';

const URL_ = 'https://abc.supabase.co';
const KEY = 'sb_publishable_test';
const ID = '3f2b8c1e-9a4d-4b6e-8f10-2c3d4e5f6a7b';
const good = { name: ' Zane ', email: ' zane@example.com ', shape: 'oval', metal: '14k-yellow', setting: 'bezel', timeline: 'Within 3 months', notes: ' Thin band ', website: '' };

function recorder(responses = []) {
  const seen = [];
  const fetchImpl = (u, o) => { seen.push([u, o]); return Promise.resolve(responses.shift() ?? { ok: true, status: 200 }); };
  return { seen, fetchImpl };
}
const make = (fetchImpl) => createEnquiry({ fetchImpl, url: URL_, key: KEY, newId: () => ID });

test('a brief without a photo goes straight to submit_brief', async () => {
  const { seen, fetchImpl } = recorder();
  assert.deepEqual(await make(fetchImpl).submit(good, null), { ok: true });
  assert.equal(seen.length, 1);
  const [u, o] = seen[0];
  assert.equal(u, 'https://abc.supabase.co/rest/v1/rpc/submit_brief');
  assert.equal(o.method, 'POST');
  assert.equal(o.headers.apikey, KEY);
  assert.equal(o.headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(o.body), { payload: { name: 'Zane', email: 'zane@example.com', shape: 'oval', metal: '14k-yellow', setting: 'bezel', date: 'Within 3 months', notes: 'Thin band' } });
});

test('empty choices are left out rather than sent blank', async () => {
  const { seen, fetchImpl } = recorder();
  await make(fetchImpl).submit({ ...good, shape: '', metal: '', setting: '', timeline: '', notes: '' }, null);
  assert.deepEqual(JSON.parse(seen[0][1].body), { payload: { name: 'Zane', email: 'zane@example.com' } });
});

test('a photo is uploaded first under inspiration/, then named in the brief', async () => {
  const { seen, fetchImpl } = recorder();
  const photo = { type: 'image/jpeg', size: 1000 };
  assert.deepEqual(await make(fetchImpl).submit(good, photo), { ok: true });
  assert.equal(seen.length, 2);
  const [u, o] = seen[0];
  assert.equal(u, `https://abc.supabase.co/storage/v1/object/commission-files/inspiration/${ID}.jpg`);
  assert.equal(o.method, 'POST');
  assert.equal(o.headers.apikey, KEY);
  assert.equal(o.headers['Content-Type'], 'image/jpeg');
  assert.equal(o.headers['x-upsert'], 'false');
  assert.equal(o.body, photo);
  assert.equal(JSON.parse(seen[1][1].body).payload.photo, `inspiration/${ID}.jpg`);
});

test('if the photo fails to upload, nothing else is sent and it says so', async () => {
  const { seen, fetchImpl } = recorder([{ ok: false, status: 400 }]);
  assert.deepEqual(await make(fetchImpl).submit(good, { type: 'image/jpeg', size: 10 }), { ok: false, error: 'The photo did not upload. Please try again, or send without it.' });
  assert.equal(seen.length, 1);
});

test('name and email are checked before anything is sent', async () => {
  const { seen, fetchImpl } = recorder();
  const e = make(fetchImpl);
  assert.deepEqual(await e.submit({ ...good, name: ' ' }, null), { ok: false, error: 'Please add your name.', field: 'name' });
  assert.deepEqual(await e.submit({ ...good, email: 'nope' }, null), { ok: false, error: 'Please check your email address.', field: 'email' });
  assert.equal(seen.length, 0);
});

test('a bot that fills the hidden field is thanked and nothing is sent', async () => {
  const { seen, fetchImpl } = recorder();
  assert.deepEqual(await make(fetchImpl).submit({ ...good, website: 'spam' }, { type: 'image/jpeg', size: 1 }), { ok: true });
  assert.equal(seen.length, 0);
});

test('a refused or failed send says so plainly', async () => {
  const refused = make(recorder([{ ok: false, status: 400 }]).fetchImpl);
  assert.deepEqual(await refused.submit(good, null), { ok: false, error: 'That did not send. Please try again, or message us on Instagram.' });
  const down = make(() => Promise.reject(new Error('offline')));
  assert.deepEqual(await down.submit(good, null), { ok: false, error: 'That did not send. Please try again, or message us on Instagram.' });
});

test('only pictures under 20 MB are taken', () => {
  assert.equal(checkPhoto({ type: 'image/png', size: 5_000_000 }), '');
  assert.equal(checkPhoto({ type: 'image/heic', size: 5_000_000 }), '');
  assert.equal(checkPhoto({ type: 'application/pdf', size: 100 }), 'Please choose a photo (JPEG, PNG or HEIC).');
  assert.equal(checkPhoto({ type: 'image/jpeg', size: 21_000_000 }), 'That photo is too large. Please choose one under 20 MB.');
});

test('the privacy line says what happens to their details', () => {
  assert.equal(PRIVACY, 'We use these details only to reply about your commission. We never share them.');
});

test('email check', () => {
  assert.equal(validEmail(' sam@example.com '), true);
  assert.equal(validEmail('sam@'), false);
  assert.equal(validEmail(''), false);
  assert.equal(validEmail(`${'a'.repeat(250)}@x.co`), false);
});
