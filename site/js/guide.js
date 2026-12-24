import { addAnalytics } from './analytics.js';
import { mountSignup } from './signup.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

document.documentElement.classList.add('js');
mountSignup(document.querySelector('.signup'), { url: SUPABASE_URL, key: SUPABASE_KEY });
addAnalytics();
