// Static equivalent of mbiXsite@e667a74 src/js/version-loader.js.
// mbiX-hub also publishes ScrapeX, so /releases/latest can point to another product.
(() => {
  const repo = 'muhammadbayoumi/mbiX-hub';
  const manifest = 'https://raw.githubusercontent.com/' + repo + '/main/Xadd-in/json/version.json';
  const releases = 'https://api.github.com/repos/' + repo + '/releases?per_page=50';
  const history = document.querySelector('[data-releases]');
  const list = document.querySelector('[data-releases-list]');

  async function getJSON(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }

  // The release job publishes v<version>/<version>.zip. Only use a matching
  // asset on the official repository, even when the manifest is malformed.
  function isPackage(version, url) {
    return /^\d+(\.\d+)+$/.test(version) &&
      url === 'https://github.com/' + repo + '/releases/download/v' + version + '/' + version + '.zip';
  }

  function showDownload({ version, url, notes }) {
    document.querySelector('[data-version]').textContent = version;
    document.querySelectorAll('[data-version-url]').forEach(link => {
      link.href = url;
      if (link.dataset.versionUrl === 'filename') {
        link.querySelector('.sb-btn-label').textContent = version + '.zip';
      }
    });
    if (typeof notes !== 'string' || !notes.trim()) return;
    const changes = document.querySelector('[data-version-notes]');
    for (const line of notes.trim().split(/\r?\n/).filter(Boolean)) {
      const item = document.createElement('li');
      item.textContent = line.replace(/^[-*]\s+/, '');
      changes.append(item);
    }
    document.querySelector('[data-notes]').hidden = false;
  }

  // Share one request between fallback and history. Normally the API is only
  // queried on first expansion, preserving GitHub's anonymous request quota.
  let packages;
  function loadPackages() {
    if (!packages) {
      packages = getJSON(releases).then(rows => {
        const results = [];
        for (const release of rows) {
          if (release.draft || release.prerelease || !release.tag_name.startsWith('v')) continue;
          const version = release.tag_name.slice(1);
          const asset = release.assets.find(a => isPackage(version, a.browser_download_url));
          if (asset) results.push({ version, url: asset.browser_download_url, date: release.published_at });
        }
        return results.slice(0, 10);
      });
    }
    return packages;
  }

  async function loadLatest() {
    try {
      const data = await getJSON(manifest + '?t=' + Math.floor(Date.now() / 60000));
      if (isPackage(data.version, data.url)) return showDownload(data);
    } catch {
      // The releases API is independent of raw.githubusercontent.com.
    }
    try {
      const [latest] = await loadPackages();
      if (latest) showDownload(latest);
    } catch {
      // The static links to GitHub also work with JavaScript disabled.
    }
  }

  async function showHistory() {
    if (!history.open) return;
    history.removeEventListener('toggle', showHistory);
    list.textContent = 'Loading releases…';
    try {
      const rows = await loadPackages();
      if (!rows.length) {
        list.textContent = 'No recent X-addin packages found.';
        return;
      }
      list.replaceChildren(...rows.map(({ version, url, date }) => {
        const row = document.createElement('div');
        row.className = 'site-wrap';
        const link = document.createElement('a');
        link.className = 'sb-text-link sb-focus-ring';
        link.href = url;
        link.textContent = version + '.zip';
        row.append(link);
        if (date) {
          const time = document.createElement('time');
          time.dateTime = date;
          time.textContent = new Date(date).toLocaleDateString('en-GB', { dateStyle: 'medium' });
          row.append(time);
        }
        return row;
      }));
    } catch {
      list.textContent = 'Could not load release history. Use the GitHub link below.';
    }
  }

  // Sample timestamps for the Windows Properties illustration [MBIX-INSTALL install.html:190-216].
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { dateStyle: 'long' });
  const stamp = now.toLocaleDateString('en-US', { dateStyle: 'full' }) + ', ' + now.toLocaleTimeString('en-US');
  document.querySelectorAll('[data-zip-time]').forEach(el => { el.textContent = stamp; });
  document.querySelectorAll('[data-zip-date]').forEach(el => { el.textContent = 'Today, ' + date; });

  history.addEventListener('toggle', showHistory);
  loadLatest();
})();
