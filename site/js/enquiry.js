// The enquiry form. An optional photo goes first to the private commission-files bucket,
// under inspiration/, then the brief goes to submit_brief, which opens a commission in the back office.
export const validEmail = (s) => {
  const v = String(s ?? '').trim();
  return v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
};

export const PRIVACY = 'We use these details only to reply about your commission. We never share them.';
const FAILED = 'That did not send. Please try again, or message us on Instagram.';
const PHOTO_FAILED = 'The photo did not upload. Please try again, or send without it.';
const MAX_BYTES = 20 * 1024 * 1024;

export function checkPhoto(file) {
  if (!file) return '';
  if (!/^image\//.test(file.type || '')) return 'Please choose a photo (JPEG, PNG or HEIC).';
  if (file.size > MAX_BYTES) return 'That photo is too large. Please choose one under 20 MB.';
  return '';
}

// "Start a commission like this" on a piece's page links to /?like=<slug>#start.
const LIKE = {
  debel: { shape: 'oval', setting: 'hidden-halo', metal: '18k-yellow', notes: 'Something like Debel.' },
  rmeish: { shape: 'emerald', setting: 'bezel', metal: '18k-yellow', notes: 'Something like Rmeish, the bracelet.' },
};
export function presetFor(search) {
  const like = new URLSearchParams(search || '').get('like');
  return Object.hasOwn(LIKE, like ?? '') ? { ...LIKE[like] } : null;
}

const clean = (v, n) => String(v ?? '').trim().slice(0, n);

export function createEnquiry({ fetchImpl = (...a) => fetch(...a), url, key, newId = () => crypto.randomUUID() }) {
  return {
    async submit(fields, photo) {
      if (fields.website) return { ok: true }; // a bot filled the hidden field
      const name = clean(fields.name, 120);
      const email = clean(fields.email, 200);
      if (!name) return { ok: false, error: 'Please add your name.', field: 'name' };
      if (!validEmail(email)) return { ok: false, error: 'Please check your email address.', field: 'email' };

      const payload = { name, email };
      for (const [from, to, n] of [['shape', 'shape', 200], ['metal', 'metal', 200], ['setting', 'setting', 200], ['timeline', 'date', 200], ['notes', 'notes', 1000]]) {
        const v = clean(fields[from], n);
        if (v) payload[to] = v;
      }

      try {
        if (photo) {
          const path = `inspiration/${newId()}.jpg`;
          const up = await fetchImpl(`${url}/storage/v1/object/commission-files/${path}`, {
            method: 'POST',
            headers: { apikey: key, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' },
            body: photo,
          });
          if (!up || !up.ok) return { ok: false, error: PHOTO_FAILED };
          payload.photo = path;
        }
        const res = await fetchImpl(`${url}/rest/v1/rpc/submit_brief`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key },
          body: JSON.stringify({ payload }),
        });
        return res && res.ok ? { ok: true } : { ok: false, error: FAILED };
      } catch {
        return { ok: false, error: FAILED };
      }
    },
  };
}

/** In the browser: any photo becomes a JPEG no wider or taller than 2000 px. */
export async function toJpeg(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('jpeg'))), 'image/jpeg', 0.85));
}

export function mountEnquiry(form, { url, key }) {
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button[type="submit"]');
  const input = form.elements.photo;
  const chosen = form.querySelector('.photo-name');
  const enquiry = createEnquiry({ url, key });
  const say = (text, bad) => { status.textContent = text; status.classList.toggle('is-error', !!bad); };
  const preset = presetFor(location.search);
  if (preset) {
    for (const [k, v] of Object.entries(preset)) form.elements[k].value = v;
    form.querySelector('.ideas').open = true;
  }

  input.addEventListener('change', () => {
    const file = input.files[0];
    const problem = checkPhoto(file);
    if (problem) { input.value = ''; chosen.textContent = ''; say(problem, true); return; }
    chosen.textContent = file ? file.name : '';
    say('');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    say('Sending…');
    let photo = null;
    const file = input.files[0];
    if (file) {
      try { photo = await toJpeg(file); } catch {
        say('That photo could not be read. Please try a JPEG or PNG, or send without it.', true);
        button.disabled = false;
        return;
      }
    }
    const f = form.elements;
    const result = await enquiry.submit({
      name: f.name.value, email: f.email.value, shape: f.shape.value, metal: f.metal.value,
      setting: f.setting.value, timeline: f.timeline.value, notes: f.notes.value, website: f.website.value,
    }, photo);
    if (result.ok) {
      form.classList.add('is-done');
      say('Thank you. Your brief is with us, and we will reply by email.');
      form.reset();
      form.querySelector('.ideas').open = false;
      chosen.textContent = '';
    } else {
      say(result.error, true);
      button.disabled = false;
      if (result.field) f[result.field].focus();
    }
  });
}
