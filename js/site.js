// jayneborras.com — small progressive enhancements.
// Everything works without this file: video and photo links open the file or
// YouTube directly, and the mobile menu is a native popover.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const isPlainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/* ---------- Light dismiss for <dialog closedby="any"> where unsupported ---------- */
if (!('closedBy' in HTMLDialogElement.prototype)) {
  // Test the pointer position, not event.target: the dialog is also the target for its own padding.
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of $$('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (!pressedOutside || !outside(e, dialog)) return;
      // Route through `cancel` so the lightbox can animate its close.
      if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
    });
  }
}

/* ---------- Mobile menu: close the popover after choosing a section ---------- */
const menu = $('#site-menu');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
});

/* ---------- Video facades: YouTube loads only after a click ---------- */
const videoDialog = $('#video-dialog');
const videoFrame = $('.video-frame', videoDialog);
const videoTitle = $('#video-dialog-title');

// Any link with data-video-id opens the player: the video cards and inline links alike.
for (const link of $$('a[data-video-id]')) {
  link.addEventListener('click', (e) => {
    if (!isPlainClick(e)) return; // let "open in new tab" work
    e.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.videoId)}?autoplay=1&rel=0`;
    iframe.title = `YouTube video: ${link.dataset.videoTitle}`;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    videoTitle.textContent = link.dataset.videoTitle;
    videoFrame.replaceChildren(iframe);
    videoDialog.showModal();
  });
}
// Stop playback by removing the player when the dialog closes.
videoDialog.addEventListener('close', () => videoFrame.replaceChildren());

/* ---------- Gallery lightbox with View Transitions ---------- */
const lightbox = $('#lightbox');
const lbImg = $('.lightbox-img', lightbox);
const lbSource = $('source', lightbox);
const lbCaption = $('.lightbox-caption', lightbox);
const galleryLinks = $$('.gallery-item');
const VT_NAME = 'gallery-photo';
let current = -1;

const canTransition = () => 'startViewTransition' in document && !reducedMotion.matches;
const thumbOf = (i) => $('img', galleryLinks[i]);
const inViewport = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};

function fill(i) {
  const link = galleryLinks[i];
  lbSource.srcset = link.dataset.avif;
  lbImg.srcset = link.dataset.webp;
  lbImg.src = link.getAttribute('href');
  lbImg.width = Number(link.dataset.width);
  lbImg.height = Number(link.dataset.height);
  lbImg.alt = thumbOf(i).alt;
  lbCaption.textContent = `Photo ${i + 1} of ${galleryLinks.length}`;
  current = i;
}

async function decoded() {
  try { await lbImg.decode(); } catch { /* show it anyway */ }
}

async function openPhoto(i) {
  fill(i);
  const thumb = thumbOf(i);
  if (!canTransition()) {
    lightbox.showModal();
    return;
  }
  await decoded();
  thumb.style.viewTransitionName = VT_NAME;
  const transition = document.startViewTransition(() => {
    thumb.style.viewTransitionName = '';
    lbImg.style.viewTransitionName = VT_NAME;
    lightbox.showModal();
  });
  transition.finished.finally(() => { lbImg.style.viewTransitionName = ''; });
}

function closePhoto() {
  if (!lightbox.open) return;
  const thumb = thumbOf(current);
  if (!canTransition() || !inViewport(thumb)) {
    lightbox.close();
    return;
  }
  lbImg.style.viewTransitionName = VT_NAME;
  const transition = document.startViewTransition(() => {
    lbImg.style.viewTransitionName = '';
    thumb.style.viewTransitionName = VT_NAME;
    lightbox.close();
  });
  transition.finished.finally(() => { thumb.style.viewTransitionName = ''; });
}

function step(delta) {
  const next = (current + delta + galleryLinks.length) % galleryLinks.length;
  if (canTransition()) {
    document.startViewTransition(async () => { fill(next); await decoded(); });
  } else {
    fill(next);
  }
}

galleryLinks.forEach((link, i) => {
  link.addEventListener('click', (e) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    openPhoto(i);
  });
});

// Close button, Esc and light dismiss all animate back to the thumbnail.
$('.lightbox-close-form', lightbox).addEventListener('submit', (e) => {
  e.preventDefault();
  closePhoto();
});
lightbox.addEventListener('cancel', (e) => {
  e.preventDefault();
  closePhoto();
});
lightbox.addEventListener('close', () => {
  lbImg.style.viewTransitionName = '';
  // Return focus to the photo being shown, which may differ from the one first opened.
  galleryLinks[current]?.focus();
});
$('.lightbox-prev', lightbox).addEventListener('click', () => step(-1));
$('.lightbox-next', lightbox).addEventListener('click', () => step(1));
lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/* ---------- Copy email ---------- */
const copyTimers = new WeakMap();
let lastMessage = '';

function report(button, ok) {
  const tip = button.nextElementSibling; // the role="status" bubble
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastMessage) message += ' '; // so VoiceOver announces a repeat
  lastMessage = message;
  tip.textContent = '';
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => { tip.textContent = message; });
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2000));
}

async function copy(button, target) {
  const text = target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    report(button, false);
  }
}

if ('CommandEvent' in window) {
  // `command` events do not bubble: listen in the capture phase.
  document.addEventListener('command', (e) => {
    if (e.command === '--copy') copy(e.source, e.target);
  }, true);
} else {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    const button = e.target.closest('button[command="--copy"]');
    const target = button && document.getElementById(button.getAttribute('commandfor'));
    if (target) copy(button, target);
  });
}

/* ---------- Active nav link ---------- */
const navLinks = $$('.site-menu a');

if (CSS.supports('scroll-target-group: auto')) {
  // CSS highlights the link (:target-current); mirror it for assistive technology.
  const sync = () => {
    const active = $('.site-menu a:target-current');
    for (const link of navLinks) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };
  // :target-current settles a frame or two after scrolling stops.
  const syncSoon = () => requestAnimationFrame(() => requestAnimationFrame(sync));
  syncSoon();
  addEventListener('scrollend', syncSoon);
  menu?.addEventListener('toggle', syncSoon);
} else {
  // Fallback: highlight the section crossing the middle of the viewport.
  const linkFor = new Map(navLinks.map((link) => [link.hash.slice(1), link]));
  linkFor.set('top', null);    // nothing is active over the hero
  linkFor.set('glance', null); // or the at-a-glance intro

  const setActive = (active) => {
    for (const link of navLinks) {
      link.classList.toggle('is-current', link === active);
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) setActive(linkFor.get(entry.target.id) ?? null);
    }
  }, { rootMargin: '-50% 0px -50% 0px' });

  for (const id of linkFor.keys()) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }
}
