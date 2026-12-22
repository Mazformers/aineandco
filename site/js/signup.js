// The waiting list sign-up. Sends one email to Supabase's add-only join_waitlist function.

export const CONSENT = 'We will email you once, when commissions open. Unsubscribe any time.';
const BAD = 'Please check your email address.';
const FAILED = 'That did not send. Please try again.';

export const validEmail = (s) => {
  const v = String(s ?? '').trim();
  return v.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
};

export function createSignup({ fetchImpl = (...a) => fetch(...a), url, key }) {
  return {
    async submit({ email, website }) {
      if (website) return { ok: true }; // a bot filled the hidden field: thank it and send nothing
      if (!validEmail(email)) return { ok: false, error: BAD };
      try {
        const res = await fetchImpl(`${url}/rest/v1/rpc/join_waitlist`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key },
          body: JSON.stringify({ p_email: email.trim(), p_consent: CONSENT }),
        });
        return res && res.ok ? { ok: true } : { ok: false, error: FAILED };
      } catch {
        return { ok: false, error: FAILED };
      }
    },
  };
}

export function mountSignup(form, { url, key }) {
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button[type="submit"]');
  const signup = createSignup({ url, key });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    status.textContent = '';
    status.classList.remove('is-error');
    const result = await signup.submit({ email: form.elements.email.value, website: form.elements.website.value });
    if (result.ok) {
      form.classList.add('is-done');
      status.textContent = 'Thank you. We will be in touch when commissions open.';
      form.elements.email.value = '';
    } else {
      status.textContent = result.error;
      status.classList.add('is-error');
      button.disabled = false;
      form.elements.email.focus();
    }
  });
}
