// Static equivalent of mbiXsite@e667a74 src/js/version-loader.js.
// mbiX-hub also publishes ScrapeX, so /releases/latest can point to another product.
(() => {
  const repo = 'muhammadbayoumi/mbiX-hub';
  const path = 'Xadd-in/json/version.json';
  const status = document.querySelector('[data-notes] p');

  async function getJSON(url, headers) {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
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
    if (typeof notes !== 'string' || !notes.trim()) {
      status.textContent = 'No notes were published for this version.';
      return;
    }
    const changes = document.querySelector('[data-version-notes]');
    for (const line of notes.trim().split(/\r?\n/).filter(Boolean)) {
      const item = document.createElement('li');
      item.textContent = line.replace(/^[-*]\s+/, '');
      changes.append(item);
    }
    status.hidden = true;
    changes.hidden = false;
  }

  // Both endpoints serve the same X-addin manifest, without listing releases.
  async function loadLatest() {
    status.textContent = 'Loading release notes…';
    const manifest = 'https://raw.githubusercontent.com/' + repo + '/main/' + path;
    const backup = 'https://api.github.com/repos/' + repo + '/contents/' + path + '?ref=main';
    for (const [url, headers] of [
      [manifest + '?t=' + Math.floor(Date.now() / 60000)],
      [backup, { Accept: 'application/vnd.github.raw+json' }],
    ]) {
      try {
        const data = await getJSON(url, headers);
        if (isPackage(data.version, data.url)) return showDownload(data);
      } catch {
        // The verified ZIP in the HTML still works if neither endpoint responds.
      }
    }
    status.textContent = 'Release notes are unavailable.';
  }

  // Sample timestamps for the Windows Properties illustration [MBIX-INSTALL install.html:190-216].
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { dateStyle: 'long' });
  const stamp = now.toLocaleDateString('en-US', { dateStyle: 'full' }) + ', ' + now.toLocaleTimeString('en-US');
  document.querySelectorAll('[data-zip-time]').forEach(el => { el.textContent = stamp; });
  document.querySelectorAll('[data-zip-date]').forEach(el => { el.textContent = 'Today, ' + date; });

  loadLatest();
})();
