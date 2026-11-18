(() => {
  const measurementId = 'G-HR4DCM714F';
  const preferenceKey = 'analytics-opt-out';
  const status = document.getElementById('analytics-preference-status');

  if (location.origin !== 'https://anthony0727.github.io') {
    if (status) status.textContent = 'This preview is already excluded. Open this page on the published site to exclude this browser there.';
    return;
  }

  function isExcluded() {
    try {
      if (localStorage.getItem(preferenceKey) === '1') return true;
    } catch { /* Storage can be restricted independently of cookies. */ }
    try {
      return document.cookie.split(/;\s*/).includes(preferenceKey + '=1');
    } catch {
      return false;
    }
  }

  if (status) {
    const resume = document.getElementById('resume-analytics');
    function setExcluded(exclude) {
      try {
        if (exclude) localStorage.setItem(preferenceKey, '1');
        else localStorage.removeItem(preferenceKey);
      } catch { /* The cookie can still save the preference. */ }
      try {
        document.cookie = preferenceKey + (exclude ? '=1; Max-Age=34560000' : '=; Max-Age=0') + '; Path=/; SameSite=Lax; Secure';
      } catch { /* Some browsers allow only local storage. */ }
      const excluded = isExcluded();
      resume.hidden = !excluded;
      if (excluded !== exclude) {
        status.textContent = 'This browser could not save the change. Check its site-data settings and reopen this page.';
      } else {
        status.textContent = excluded ? 'Your visits from this browser are excluded.' : 'Your visits from this browser will be counted again.';
      }
    }

    setExcluded(true);
    resume.addEventListener('click', () => setExcluded(false));

    // Show a pre-existing GA client ID locally for matching past visits in User explorer.
    try {
      const match = document.cookie.match(/(?:^|;\s*)_ga=GA\d+\.\d+\.(\d+\.\d+)(?:;|$)/);
      if (match) {
        document.getElementById('analytics-device-id').textContent = match[1];
        document.getElementById('past-visits').hidden = false;
      }
    } catch { /* The preference also works without a readable GA cookie. */ }
    return;
  }

  const disableFlag = 'ga-disable-' + measurementId;
  function refreshPreference() {
    window[disableFlag] = isExcluded();
  }
  window.addEventListener('pageshow', refreshPreference);
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey) refreshPreference();
  });
  refreshPreference();
  if (window[disableFlag]) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId);
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(tag);
})();
