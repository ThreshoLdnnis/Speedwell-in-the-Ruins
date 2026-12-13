// Each loaded document reports its own path. The boarding page embeds the
// first destination, so its ?page= wrapper must not count as another view.
if (location.hostname === 'speedwell.yaobii.com') {
  const tracker = document.createElement('script');
  tracker.src = 'https://analytics.yaobii.com/script.js';
  tracker.dataset.websiteId = 'e327bf21-1dc6-4cba-88a1-ac191b4a27c4';
  tracker.dataset.domains = location.hostname;
  tracker.dataset.autoTrack = 'false';
  tracker.dataset.excludeSearch = tracker.dataset.excludeHash = 'true';
  const view = () => {
    if (document.querySelector('iframe.destination')) return;
    window.umami?.track(data => ({ ...data, url: location.origin + location.pathname }));
  };
  tracker.onload = () => {
    view();
    window.addEventListener('pageshow', event => { if (event.persisted) view(); });
    window.addEventListener('boarding-transition', view);
  };
  document.addEventListener('DOMContentLoaded', () => document.head.append(tracker), { once: true });
}
