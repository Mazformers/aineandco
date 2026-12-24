import { addAnalytics } from './analytics.js';
import { mountCarousel } from './carousel.js';
import { mountSignup } from './signup.js';
import { mountEnquiry } from './enquiry.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

document.documentElement.classList.add('js');
mountCarousel(document.querySelector('.gallery'));
mountSignup(document.querySelector('.signup'), { url: SUPABASE_URL, key: SUPABASE_KEY });
mountEnquiry(document.querySelector('.enquiry'), { url: SUPABASE_URL, key: SUPABASE_KEY });
addAnalytics();
