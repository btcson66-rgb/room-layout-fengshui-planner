/**
 * Automated gates must not look like visitors.
 *
 * The browser and Lighthouse gates load real pages every six hours and on every
 * push. Until 2026-12-22 each of those page loads was recorded as a GA4 session
 * and could request AdSense ads: 28 days of GA4 showed 571 "Direct" US sessions,
 * mostly at 800×600 and 390×844, on exactly the routes these gates visit.
 *
 * The loaders (gtag.js, adsbygoogle.js) are still fetched and executed, so the
 * error and performance gates keep measuring what readers download. Only the
 * endpoints that record a visit or serve an ad are cut off.
 */

const rootMatches = (hostname, root) => hostname === root || hostname.endsWith(`.${root}`);

export function isLiveMeasurementUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const { hostname, pathname } = url;

  // Google Analytics hits: /g/collect, /j/collect, /collect, regional hosts included.
  if (rootMatches(hostname, 'google-analytics.com') || hostname === 'analytics.google.com') {
    return /\/collect$/.test(pathname);
  }
  // Google Ads / signals hits: www.google.com/ads/ga-audiences, /pagead/…; www.google.com.tw too.
  // gtag.js also sends the same GA4 hit to www.google.com/g/collect (and /ccm/collect for
  // consent mode) when google-analytics.com cannot be reached, which is exactly what this
  // gate causes. Until 2026-12-24 that second copy still reached the live property.
  if (/(?:^|\.)google\.[a-z.]+$/.test(hostname)) return /^\/(?:(?:ads|pagead)\/|(?:g|j|ccm|rmkt)\/collect)/.test(pathname);
  // Ad requests, ad frames, impression and click beacons.
  if (rootMatches(hostname, 'doubleclick.net')) return true;
  if (rootMatches(hostname, 'adtrafficquality.google')) return true;
  if (rootMatches(hostname, 'googlesyndication.com')) {
    // Keep the static loader scripts; block everything that asks for or reports an ad.
    return !/^\/pagead\/(?:managed\/)?js\//.test(pathname);
  }
  return false;
}

/**
 * Lighthouse has no request handler, so the same rule is split in two.
 * `--blocked-url-patterns` does not reach cross-origin ad frames (checked on
 * 2026-12-22: googleads.g.doubleclick.net still answered 200), so hosts that only
 * ever record visits or serve ads are made unresolvable for the whole browser…
 */
const MEASUREMENT_ONLY_HOSTS = Object.freeze([
  'google-analytics.com',
  'analytics.google.com',
  'doubleclick.net',
  'adtrafficquality.google',
]);
export const LIGHTHOUSE_HOST_RESOLVER_RULES = MEASUREMENT_ONLY_HOSTS
  .flatMap((host) => [`MAP ${host} ~NOTFOUND`, `MAP *.${host} ~NOTFOUND`])
  .join(', ');

/** …and hosts that also serve the loader scripts are blocked by path. */
export const LIGHTHOUSE_BLOCKED_URL_PATTERNS = Object.freeze([
  '*googlesyndication.com/pagead/ads*',
  '*googlesyndication.com/pagead/gen_204*',
  '*googlesyndication.com/pagead/ping*',
  '*googlesyndication.com/getconfig/*',
  '*.google.com/ads/*',
  '*.google.com/pagead/*',
  '*.google.*/g/collect*',
  '*.google.*/j/collect*',
  '*.google.*/ccm/collect*',
  '*.google.*/rmkt/collect*',
]);

/**
 * Installs the block on a Playwright browser context. Requests are aborted, not
 * faked: an empty stand-in reply makes show_ads_impl.js throw "Unexpected end of
 * JSON input", which the error gates then report as ours.
 */
export async function blockLiveMeasurement(context) {
  await context.route((url) => isLiveMeasurementUrl(url.href), (route) => route.abort('blockedbyclient'));
  return context;
}

/**
 * Wraps a Playwright browser so that every page and context it opens is covered.
 * Wrapping once at launch means a page added to a gate later cannot be forgotten.
 */
export function withoutLiveMeasurement(browser) {
  const newContext = browser.newContext.bind(browser);
  const newPage = browser.newPage.bind(browser);
  browser.newContext = async (options) => blockLiveMeasurement(await newContext(options));
  browser.newPage = async (options) => {
    const page = await newPage(options);
    await blockLiveMeasurement(page.context());
    return page;
  };
  return browser;
}
