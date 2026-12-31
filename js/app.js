import { clear, el, refreshIcons } from './utils/dom.js';
import {
  getRoute,
  markActiveNav,
  navigateTo,
  routeTitle,
  withBase,
} from './services/router.js';
import { renderLanding } from './views/landing.js';
import { renderServices } from './views/services.js';
import { renderAbout } from './views/about.js';

const publicViews = {
  landing: renderLanding,
  services: renderServices,
  about: renderAbout,
};

let renderSequence = 0;

const viewRoot = () => document.getElementById('view');

const renderError = (message) => {
  const root = viewRoot();
  if (!root) return;
  clear(root);
  root.appendChild(el('div', { class: 'wrap loading-view' }, [
    el('h1', { style: { fontSize: '1.5rem', marginBottom: '10px' } }, 'Something went wrong'),
    el('p', {}, message),
    el('p', { style: { marginTop: '18px' } }, el('a', {
      class: 'btn btn-ghost btn-sm',
      href: withBase('/'),
      'data-nav': '/',
    }, 'Back to home')),
  ]));
};

/**
 * Admin is the only route allowed to touch Firebase. Loading its modules with
 * dynamic import keeps firebase/auth and the CMS editor out of the public
 * bundle — and out of the customer's network tab.
 */
const renderAdminRoute = async (route, root) => {
  const { initializeFirebaseAndAuth, loadResume, loadConfig } = await import('./services/data.js');
  const { auth } = await initializeFirebaseAndAuth();

  if (route === 'login') {
    const { renderLoginView } = await import('./components/login.js');
    renderLoginView(root);
    return;
  }

  const { onAuthStateChanged } = await import('firebase/auth');
  const user = await new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      unsubscribe();
      resolve(currentUser);
    });
  });

  // A slow auth response must not paint into a view the user already left.
  if (getRoute() !== 'admin') return;
  if (!user) {
    navigateTo('/admin/login', { replace: true });
    return;
  }

  const [{ initAdmin }, [resume, config]] = await Promise.all([
    import('./components/admin.js'),
    Promise.all([loadResume(), loadConfig()]),
  ]);
  if (getRoute() !== 'admin') return;
  initAdmin(root, { resume, config });
};

const renderApp = async () => {
  const sequence = ++renderSequence;
  const root = viewRoot();
  if (!root) return;

  const route = getRoute();
  document.title = routeTitle(route);
  markActiveNav(route);
  clear(root);
  root.className = '';

  try {
    if (route === 'admin' || route === 'login') {
      await renderAdminRoute(route, root);
    } else {
      const nodes = publicViews[route]();
      if (sequence !== renderSequence) return;
      nodes.forEach((node) => root.appendChild(node));
    }
  } catch (error) {
    console.error('[app] route render failed:', error);
    renderError('The page could not be loaded. The site header and contact links still work.');
    return;
  }

  if (sequence !== renderSequence) return;

  refreshIcons();

  const hash = window.location.hash.slice(1);
  const target = hash ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else window.scrollTo(0, 0);
};

/**
 * The shell is static HTML, so its links are not built by link(). Catch them
 * here, once, instead of attaching a listener to every anchor.
 */
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a[data-nav]');
  if (!anchor || event.defaultPrevented) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (anchor.target === '_blank') return;

  const path = anchor.getAttribute('data-nav');
  if (!path) return;

  event.preventDefault();
  navigateTo(path);
});

window.addEventListener('popstate', renderApp);
window.addEventListener('appnavigation', renderApp);
window.addEventListener('load', refreshIcons, { once: true });

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderApp, { once: true });
} else {
  renderApp();
}
