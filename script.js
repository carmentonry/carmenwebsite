document.documentElement.classList.add('js');

// Keep the footer year current.
document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });

const nav = document.querySelector('.nav');

const hero = document.querySelector('.hero');
if (hero) {
  const update = () => nav.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - nav.offsetHeight);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Live Instagram posts via a Behold.so JSON feed; the static photos stay if the feed is unset or fails.
const ig = document.querySelector('.ig[data-feed]');
if (ig && ig.dataset.feed) {
  fetch(ig.dataset.feed)
    .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
    .then((feed) => {
      const posts = (feed.posts || []).slice(0, 6);
      if (!posts.length) return;
      const grid = ig.querySelector('.ig-grid');
      grid.replaceChildren(...posts.map((post) => {
        const link = document.createElement('a');
        link.className = 'ig-post';
        if (post.mediaType === 'VIDEO') link.classList.add('is-video');
        link.href = post.permalink;
        link.target = '_blank';
        link.rel = 'noopener';

        const img = document.createElement('img');
        const size = post.sizes && (post.sizes.medium || post.sizes.small);
        img.src = (size && size.mediaUrl) || post.thumbnailUrl || post.mediaUrl;
        img.alt = post.altText || (post.prunedCaption || 'Instagram post').slice(0, 120);
        img.loading = 'lazy';
        link.appendChild(img);
        return link;
      }));
    })
    .catch(() => {});
}

// Cal.com booking calendars (free chat + 1-hour call), each loaded the first time it's shown.
const booking = document.getElementById('booking');
if (booking) {
  const loaded = new Set();
  const showCal = (slug) => {
    booking.querySelectorAll('[data-cal]').forEach((btn) => {
      const on = btn.dataset.cal === slug;
      btn.classList.toggle('primary', on);
      btn.setAttribute('aria-pressed', on);
    });
    booking.querySelectorAll('.booking-embed').forEach((el) => {
      el.hidden = el.id !== `cal-${slug}`;
    });
    document.getElementById('cal-fallback').href = `https://cal.com/carmenscamera/${slug}`;
    if (loaded.has(slug)) return;
    loaded.add(slug);
    const ns = slug.replace(/-/g, '');
    Cal('init', ns, { origin: 'https://cal.com' });
    Cal.ns[ns]('inline', {
      elementOrSelector: `#cal-${slug}`,
      calLink: `carmenscamera/${slug}`,
      config: { layout: 'month_view' },
    });
    Cal.ns[ns]('ui', { layout: 'month_view' });
  };
  booking.querySelectorAll('[data-cal]').forEach((btn) => {
    btn.addEventListener('click', () => showCal(btn.dataset.cal));
  });
  booking.addEventListener('toggle', () => {
    if (!booking.open || window.Cal) return;
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
    showCal(booking.querySelector('[data-cal].primary').dataset.cal);
  });
}

// Open a collapsible section (like #trips) when a link points to it.
const openFromHash = () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target && target.tagName === 'DETAILS') {
    target.open = true;
    target.scrollIntoView({ block: 'start' });
  }
};
window.addEventListener('hashchange', openFromHash);
openFromHash();
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  const target = document.getElementById(link.getAttribute('href').slice(1));
  if (target && target.tagName === 'DETAILS') {
    link.addEventListener('click', () => { target.open = true; });
  }
});
