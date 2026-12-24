import { addAnalytics } from './analytics.js';
import { mountSignup } from './signup.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

document.documentElement.classList.add('js');
const signup = document.querySelector('.signup');
if (signup) mountSignup(signup, { url: SUPABASE_URL, key: SUPABASE_KEY });
addAnalytics();
