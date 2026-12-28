// After a save, how publishing is going, until the site is live with the change: a quiet card at the bottom of the
// page, or in the editor only a thin bar across the top of the screen (admin.css), so it never covers the form.
//
// Sveltia commits each save to the repo and Cloudflare Pages rebuilds the site, usually in about 40 seconds; Sveltia
// shows that only in its editorial workflow, which the sites don't use. Each build carries /admin/build.json
// (index.js) with the time of the commit it was built from, and the save is live once that time reaches the moment
// Save was pressed. Both times come from servers (GitHub's commit, this site's Date header), so a wrong clock on the
// client's computer doesn't matter, and a slower build of an earlier save doesn't count. No build.json (the demo, or
// `astro dev`) means no status. The status survives a reload or a closed tab: it picks up again on the next visit.
import CMS from '@sveltia/cms';
import { forgetHomepages } from './preview';
import { drawPublished } from './thumbnail';

const url = '/admin/build.json';
const key = 'morfoworks-cms.publishing';
const firstCheck = 15_000; // no build is faster
const every = 3_000;
const slowAfter = 3 * 60_000;
const giveUpAfter = 15 * 60_000;

const words = {
  el: {
    publishing: ['Δημοσίευση στον ιστότοπο…', 'Περίπου ένα λεπτό. Μπορείτε να κλείσετε τη σελίδα.'],
    slow: ['Η δημοσίευση αργεί λίγο', 'Οι αλλαγές σας είναι αποθηκευμένες και θα εμφανιστούν σύντομα.'],
    done: ['Δημοσιεύτηκε', 'Οι αλλαγές φαίνονται πλέον στον ιστότοπο.', 'Προβολή'],
    unconfirmed: ['Η δημοσίευση δεν επιβεβαιώθηκε', 'Οι αλλαγές σας είναι αποθηκευμένες. Αν δεν εμφανιστούν σύντομα στον ιστότοπο, επικοινωνήστε μαζί μας.', 'Εντάξει'],
  },
  en: {
    publishing: ['Publishing to your website…', 'About a minute. You can close this page.'],
    slow: ['Publishing is taking longer', 'Your changes are saved and will appear soon.'],
    done: ['Published', 'Your changes are now on your website.', 'View'],
    unconfirmed: ['Publishing not confirmed', "Your changes are saved. If they don't appear on your website soon, get in touch.", 'OK'],
  },
};
type State = keyof typeof words.el;

// since: the server's time when Save was pressed, in seconds. savedAt: this browser's time after the save, for the bar.
type Publishing = { since: number; savedAt: number };
const stored = (): Publishing | null => {
  try {
    return JSON.parse(localStorage.getItem(key)!);
  } catch {
    return null;
  }
};

const fetchBuild = () => fetch(`${url}?${Date.now()}`, { cache: 'no-store' });
// The server's time now, or null when the site has no build.json (Pages may answer a missing file with the homepage).
const serverNow = async () => {
  const response = await fetchBuild();
  if (!response.ok || typeof (await response.json()).committedAt !== 'number') return null;
  return Math.floor(Date.parse(response.headers.get('date') ?? '') / 1000) || Math.floor(Date.now() / 1000);
};
const builtFrom = async (): Promise<number | undefined> => (await (await fetchBuild()).json()).committedAt;

const card = document.querySelector<HTMLElement>('#publish')!;
const bar = card.querySelector<HTMLElement>('.bar > div')!;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

// Only on a change of state, or screen readers would read the card out again at every check.
const show = (state: State) => {
  if (!card.hidden && card.dataset.state === state) return;
  const [title, text, action] = words[document.documentElement.lang.startsWith('en') ? 'en' : 'el'][state];
  card.dataset.state = state;
  card.querySelector('strong')!.textContent = title;
  card.querySelector('p')!.textContent = text;
  card.querySelector('a')!.textContent = action ?? '';
  card.querySelector('button')!.textContent = action ?? '';
  card.hidden = false;
  clearTimeout(hideTimer);
};
const hide = () => {
  card.hidden = true;
};
// Moves towards the end quickly at first, then ever slower, never quite reaching it before the site is live:
// about 70% at 40 seconds, 90% at a minute and a half.
const progress = (elapsed: number) => {
  bar.style.transform = `scaleX(${0.95 * (1 - Math.exp(-elapsed / 30_000))})`;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let tracking = false;
const track = async () => {
  if (tracking) return;
  tracking = true;
  for (let publishing = stored(); publishing; publishing = stored()) {
    const elapsed = Date.now() - publishing.savedAt;
    const late = elapsed > giveUpAfter;
    if (!late) show(elapsed > slowAfter ? 'slow' : 'publishing');
    // The bar glides to where it should be by the next check.
    progress(elapsed + every);
    let committedAt: number | undefined;
    if (elapsed >= firstCheck) {
      committedAt = await builtFrom().catch(() => undefined);
      // Another save may have come in while this one was checked: that one decides.
      const latest = stored();
      if (committedAt !== undefined && latest && committedAt >= latest.since) {
        localStorage.removeItem(key);
        // Found live on a later visit: old news.
        if (late) break;
        bar.style.transitionDuration = '0.3s'; // until the next save clears it
        bar.style.transform = 'scaleX(1)';
        await sleep(300);
        show('done');
        forgetHomepages();
        drawPublished();
        const fade = () => (card.matches(':hover, :focus-within') ? (hideTimer = setTimeout(fade, 1000)) : hide());
        hideTimer = setTimeout(fade, 6000);
        break;
      }
    }
    // A check that failed (no connection, say) tells nothing: try again.
    if (late && committedAt !== undefined) {
      localStorage.removeItem(key);
      show('unconfirmed');
      break;
    }
    await sleep(every);
  }
  tracking = false;
  // A save that came in while the last one was finishing.
  if (stored()) track();
};

card.querySelector('button')!.addEventListener('click', hide);

// Asked on preSave, which Sveltia awaits and which fails the save if it throws, so it only starts the request.
let pressed: Promise<number | null> | undefined;
try {
  CMS.registerEventListener({
    name: 'preSave',
    handler: () => {
      pressed = serverNow().catch(() => null);
    },
  });
  CMS.registerEventListener({
    name: 'postSave',
    handler: async () => {
      const since = await pressed;
      pressed = undefined;
      if (since == null) return;
      localStorage.setItem(key, JSON.stringify({ since, savedAt: Date.now() } satisfies Publishing));
      bar.style.transition = 'none';
      progress(0);
      bar.offsetWidth;
      bar.style.transition = '';
      track();
    },
  });
} catch (error) {
  console.error('Publishing status unavailable', error);
}

// A save from an earlier visit: carry on if it is still publishing, and say so if it never went live.
track();
