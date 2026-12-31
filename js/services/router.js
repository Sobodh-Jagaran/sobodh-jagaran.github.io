import site from '../../content/site.json';

/**
 * Clean URLs on GitHub Pages.
 *
 * This is a user site (sobodh-jagaran.github.io), served at "/". BASE_URL is
 * still read rather than hardcoded so a future move to a project Pages path
 * does not silently break every route.
 */
const BASE = import.meta.env.BASE_URL || '/';

/** "/repo" for a base of "/repo/". "" for a base of "/". */
const basePrefix = BASE === '/' ? '' : BASE.replace(/\/$/, '');

export const ROUTE_META = {
  landing: {
    path: '/',
    title: site.title,
  },
  services: {
    path: '/services',
    title: site.pages.services.title,
  },
  work: {
    path: '/work',
    title: site.pages.work.title,
  },
  about: {
    path: '/about',
    title: site.pages.about.title,
  },
};

/** Strip the configured base from a pathname before matching a route. */
export const stripBase = (pathname = window.location.pathname) => {
  if (!basePrefix) return pathname || '/';
  if (pathname === basePrefix) return '/';
  if (pathname.startsWith(`${basePrefix}/`)) {
    return pathname.slice(basePrefix.length) || '/';
  }
  return pathname || '/';
};

/** Add the configured base to a site-relative path. */
export const withBase = (path = '/') => {
  if (typeof path !== 'string') return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path)) return path;
  if (/^(?:mailto|tel|sms|data):/i.test(path)) return path;
  if (!path.startsWith('/')) return path;

  const [pathname, suffix] = path.split(/(?=[?#])/);
  const joined = `${basePrefix}${pathname === '/' ? '/' : pathname}`;
  return `${joined}${suffix || ''}`;
};

export const getRoute = () => {
  const path = stripBase().toLowerCase().replace(/\/+$/, '') || '/';

  if (path === '/services') return 'services';
  if (path === '/about') return 'about';
  if (path === '/work') return 'work';
  return 'landing';
};

export const routeTitle = (route) => ROUTE_META[route]?.title || site.title;

export const navigateTo = (path, { replace = false } = {}) => {
  const target = withBase(path);
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === target) {
    window.scrollTo(0, 0);
    return;
  }

  if (replace) window.history.replaceState({}, '', target);
  else window.history.pushState({}, '', target);

  window.dispatchEvent(new CustomEvent('appnavigation'));
};

/** Mark the current route in the persistent shell nav. */
export const markActiveNav = (route = getRoute()) => {
  const meta = ROUTE_META[route];
  document.querySelectorAll('header [data-nav]:not(.brand), footer [data-nav]').forEach((anchor) => {
    const isActive = meta && anchor.getAttribute('data-nav') === meta.path;
    anchor.classList.toggle('nav-active', Boolean(isActive));
    if (isActive) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  });
};
