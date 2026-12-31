// Muhammad Bayoumi — personal site.
// Behaviour sources are cited as [ID]; the IDs are defined in DESIGN.md → "Source registry".

// ── Content counters (site content, not design) ──
// <span data-years-since="2019">7</span>: the HTML carries a fallback number.
const thisYear = new Date().getFullYear();
document.querySelectorAll('[data-years-since]').forEach(el => {
  const start = parseInt(el.getAttribute('data-years-since'), 10);
  if (!Number.isNaN(start) && thisYear > start) el.textContent = String(thisYear - start);
});
document.querySelectorAll('[data-current-year]').forEach(el => {
  el.textContent = String(thisYear);
});

// ── Theme ──
// The pre-paint script restores the saved choice [EXT-NEXT-THEMES].
// A native toggle button supports click, Space and Enter [EXT-APG-BUTTON].
const themeButton = document.getElementById('theme-trigger');
const root = document.documentElement;
const updateThemeButton = () => {
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
};

const applyTheme = theme => {
  // Suspend transitions for one frame [EXT-NEXT-THEMES disableTransitionOnChange].
  const style = document.createElement('style');
  style.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.appendChild(style);
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  updateThemeButton();
  window.getComputedStyle(document.body);
  requestAnimationFrame(() => style.remove());
};

updateThemeButton();
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('theme', theme); } catch { /* Storage unavailable. */ }
});

// Keep other open pages in sync with the saved choice [EXT-NEXT-THEMES].
window.addEventListener('storage', event => {
  if (event.key === 'theme') applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
});

// ── Printing ──
// Paper is printed in the light theme, then the chosen theme comes back
// [EXT-MDN-BEFOREPRINT]. Supabase ships no print theme — see DESIGN.md → Deviations.
let themeBeforePrint = null;
window.addEventListener('beforeprint', () => {
  themeBeforePrint = document.documentElement.getAttribute('data-theme');
  document.documentElement.setAttribute('data-theme', 'light');
  document.documentElement.style.colorScheme = 'light';
});
window.addEventListener('afterprint', () => {
  if (!themeBeforePrint) return;
  document.documentElement.setAttribute('data-theme', themeBeforePrint);
  document.documentElement.style.colorScheme = themeBeforePrint;
  themeBeforePrint = null;
});

// ── Sticky header offset ──
// `scroll-mt-(--header-height)` needs the real header height [SB-DOC-SKIP skip-to-content.mdx "Usage"].
const header = document.getElementById('site-header');
const setHeaderHeight = () =>
  document.documentElement.style.setProperty('--header-height', (header?.offsetHeight ?? 0) + 'px');
setHeaderHeight();
if (header) new ResizeObserver(setHeaderHeight).observe(header);

// ── Section tabs ──
// NavMenuItem shows data-state="active" [SB-UI-NAVMENU NavMenu/index.tsx:33-34]; the link
// carries aria-current instead of aria-selected [EXT-MDN-ARIA-CURRENT] — see Deviations.
// Only local anchors track scrolling. A separate page keeps its own aria-current="page".
const tabLinks = [...document.querySelectorAll('.sb-navmenu-item > a[href^="#"]')];
const sections = tabLinks.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);

// Scroll only the tab row sideways; scrollIntoView() would also move the page
// and cut short a smooth scroll that is under way.
const tabList = document.querySelector('.sb-navmenu-list');
const keepTabVisible = li => {
  const start = li.getBoundingClientRect().left - tabList.getBoundingClientRect().left + tabList.scrollLeft;
  const end = start + li.offsetWidth;
  if (start < tabList.scrollLeft) tabList.scrollLeft = start;
  else if (end > tabList.scrollLeft + tabList.clientWidth) tabList.scrollLeft = end - tabList.clientWidth;
};

const setActive = id => {
  tabLinks.forEach(link => {
    const li = link.parentElement;
    const active = link.hash === '#' + id;
    li.setAttribute('data-state', active ? 'active' : 'inactive');
    if (active) {
      link.setAttribute('aria-current', 'true');
      keepTabVisible(li);
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => observer.observe(s));
}

// ── Document pages: "On this page" ──
// A section is active once its heading reaches the top fifth of the viewport,
// the zone the design-system TOC watches with rootMargin "0% 0% -80% 0%"
// [SB-DS-TOC apps/design-system/components/toc.tsx:44-54]. It is measured on
// scroll instead of by an IntersectionObserver, which misses headings that a
// fast scroll or a jump skips over (see Deviations). The matching link takes
// NavigationItem's active state [SB-DS-SIDENAV-ITEM side-navigation-item.tsx:33-35].
const tocLinks = [...document.querySelectorAll('[data-toc] a[href^="#"]')];
if (tocLinks.length) {
  const ids = [...new Set(tocLinks.map(a => a.getAttribute('href').slice(1)))];
  const headings = ids.map(id => document.getElementById(id)).filter(Boolean);
  const setTocActive = id => {
    tocLinks.forEach(a => {
      const active = a.getAttribute('href') === '#' + id;
      a.setAttribute('data-state', active ? 'active' : 'inactive');
      if (active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  let tocFrame = 0;
  const updateToc = () => {
    tocFrame = 0;
    const limit = window.innerHeight * 0.2;
    let current = headings[0];
    for (const h of headings) {
      if (h.getBoundingClientRect().top <= limit) current = h;
      else break;
    }
    setTocActive(current.id);
  };
  updateToc();
  window.addEventListener('scroll', () => { if (!tocFrame) tocFrame = requestAnimationFrame(updateToc); }, { passive: true });
  window.addEventListener('resize', updateToc);
}

// On phones the list sits in an accordion; picking a section closes it.
document.querySelectorAll('details.doc-toc-mobile a').forEach(a => {
  a.addEventListener('click', () => a.closest('details').removeAttribute('open'));
});

// Print buttons print the page itself [EXT-MDN-PRINT]; the beforeprint handler
// above switches to the light theme first.
document.querySelectorAll('[data-print]').forEach(button => {
  button.addEventListener('click', () => window.print());
});
