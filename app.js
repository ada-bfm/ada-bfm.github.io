// Media stays unloaded until it becomes visible or is explicitly requested.
const resolveAsset = path => typeof assetUrl === 'function' ? assetUrl(path) : path;
async function loadVideo(video) {
  if (video.getAttribute('src')) return;
  if (video._loading) return video._loading;
  video._loading = (async () => {
    const path = video.dataset.src;
    const url = typeof mediaAssetUrl === 'function' ? await mediaAssetUrl(path) : path;
    if (!video.isConnected) return;
    video.src = url;
    for (const track of video.querySelectorAll('track[data-src]')) track.src = resolveAsset(track.dataset.src);
  })().finally(() => { video._loading = null; });
  return video._loading;
}
const clips = [
  { id: 'obstacle', title: 'Step over an obstacle', domain: 'terrain', duration: 4, description: 'The terrain-interaction policy negotiates a raised obstacle using whole-body coordination.' },
  { id: 'step-up', title: 'Step up and jump down', domain: 'terrain', duration: 5, description: 'The shared terrain-interaction model steps up and jumps down. Excerpt from the final v18 demo.' },
  { id: 'curbs', title: 'Step over curbs', domain: 'terrain', duration: 46, description: 'The terrain-interaction policy repeatedly steps across curbs, including a misstep and recovery.' },
  { id: 'slope', title: 'Ascend a slope', domain: 'terrain', duration: 11, description: 'The terrain-interaction policy climbs an inclined surface.' },
  { id: 'ascend', title: 'Ascend stairs', domain: 'terrain', duration: 11, description: 'The shared terrain-interaction model ascends stairs. Excerpt from the final v18 demo.' },
  { id: 'descend', title: 'Descend stairs', domain: 'terrain', duration: 13, description: 'The same terrain-interaction policy descends a staircase.' },
  { id: 'heavy-box', title: 'Lift a heavy box (over 3 kg of water inside)', domain: 'object', duration: 10, description: 'The object-interaction policy lifts a box containing over 3 kg of water, as annotated in the final demonstration film. This excerpt retains the edited timing, including the initial 3× speed segment.' },
  { id: 'carry', title: 'Walking while holding a box', domain: 'object', duration: 8, description: 'The object-interaction policy coordinates locomotion while carrying a box.' },
  { id: 'turn', title: '1080° turn while holding a box', domain: 'object', duration: 20, description: 'The object-interaction policy performs a rapid 1080-degree turn while holding a box.' },
  { id: 'repeat-lift', title: 'Lift a box repeatedly', domain: 'object', duration: 13, description: 'Side-by-side demonstrations of repeated lifting with the same object-interaction policy.' },
  { id: 'diverse-objects', title: 'Lift diverse objects', domain: 'object', duration: 7, description: 'A multi-view demonstration of lifting objects with different shapes and materials. The complete source frame is preserved.' },
  { id: 'push', title: 'Push a box', domain: 'object', duration: 5, description: 'The object-interaction policy pushes a box across the floor.' },
  { id: 'kick', title: 'Kick a box', domain: 'object', duration: 5, description: 'The same object-interaction policy kicks a box.' },
];
const figures = {
  'bones-categories': { title: 'Retention by motion category', description: 'Figure 5. BONES success-rate drops relative to the frozen pretrained BFM, in percentage points. n is the number of clips.' },
  architecture: { title: 'The Ada-BFM architecture', description: 'Figure 2. Frozen Transformer backbone and trainable, depth-conditioned gated adapters.' },
  effectiveness: { title: 'Scene-interaction success rates', description: 'Figure 3. Success rates across global body-position error thresholds on fixed terrain- and object-interaction test manifests.' },
  efficiency: { title: 'Learning from a pretrained motion prior', description: 'Figure 4. Training reward and body-position termination rate for Ada-BFM, a small pretrained BFM and training from scratch.' },
};
const failureClips = [
  {
    "id": "failure_terrain_2",
    "title": "Ascend a slope",
    "domain": "terrain",
    "duration": 7,
    "description": "Pretrained BFM: Ascend a slope.",
    "failure": true
  },
  {
    "id": "failure_terrain_3",
    "title": "Ascend stairs",
    "domain": "terrain",
    "duration": 13,
    "description": "Pretrained BFM: Ascend stairs.",
    "failure": true
  },
  {
    "id": "failure_terrain_1",
    "title": "Step over curbs",
    "domain": "terrain",
    "duration": 7,
    "description": "Pretrained BFM: Step over curbs.",
    "failure": true
  },
  {
    "id": "failure_object_1",
    "title": "Walking while holding a box",
    "domain": "object",
    "duration": 8,
    "description": "Pretrained BFM: Walking while holding a box.",
    "failure": true
  },
  {
    "id": "failure_object_3",
    "title": "Lift a box",
    "domain": "object",
    "duration": 7,
    "description": "Pretrained BFM: Lift a box.",
    "failure": true
  }
];
for (const clip of [...clips, ...failureClips]) {
  const card = document.createElement('article');
  card.className = 'demo-card';
  card.dataset.domain = clip.domain;
  card.innerHTML = `<button type="button" class="demo-button" aria-label="Play: ${clip.title}"><div class="thumbnail"><img src="assets/images/${clip.id}.webp" alt="" width="960" height="540" loading="lazy"><span class="play-icon" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m4 2 10 6-10 6z"/></svg></span><span class="clip-duration">0:${String(clip.duration).padStart(2, '0')}</span></div><div class="demo-caption"><${clip.failure ? 'h4' : 'h3'}>${clip.title}</${clip.failure ? 'h4' : 'h3'}></div></button>`;
  card.querySelector('button').addEventListener('click', () => openVideo(clip));
  document.querySelector(clip.failure ? '#comparison-grid' : `#${clip.domain}-grid`).append(card);
}

function setQuery(key, value, defaultValue) {
  const url = new URL(location.href);
  if (value === defaultValue) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
  history.replaceState(null, '', url);
}
const resultTabs = [...document.querySelectorAll('[data-result]')];
function setResult(value, updateUrl = true) {
  const selected = ['effectiveness', 'efficiency', 'retention'].includes(value) ? value : 'effectiveness';
  for (const tab of resultTabs) {
    const active = tab.dataset.result === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
  if (updateUrl) setQuery('result', selected, 'effectiveness');
}
resultTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => setResult(tab.dataset.result));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % resultTabs.length;
    if (event.key === 'ArrowLeft') next = (index + resultTabs.length - 1) % resultTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = resultTabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    resultTabs[next].focus();
    setResult(resultTabs[next].dataset.result);
  });
});
function restoreUrlState() {
  const params = new URLSearchParams(location.search);
  setResult(params.get('result'), false);
}
restoreUrlState();
window.addEventListener('popstate', restoreUrlState);

const loops = [...document.querySelectorAll('.hero-loop')];
const motionButton = document.querySelector('#motion-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let wantsMotion = !reducedMotion.matches && !navigator.connection?.saveData;
let heroVisible = false;
const dialog = document.querySelector('#media-dialog');
const dialogContent = document.querySelector('#dialog-content');
let opener = null;

function updateMotion() {
  const shouldPlay = wantsMotion && heroVisible && !document.hidden && !dialog.open;
  for (const video of loops) {
    if (shouldPlay) {
      loadVideo(video).then(() => {
        if (wantsMotion && heroVisible && !document.hidden && !dialog.open) video.play().catch(() => {});
      });
    } else video.pause();
  }
  motionButton.textContent = wantsMotion ? 'Pause demo' : 'Play demo';
  motionButton.setAttribute('aria-pressed', String(wantsMotion));
}
motionButton.addEventListener('click', () => { wantsMotion = !wantsMotion; updateMotion(); });
// Respect native video controls as well as the separate play/pause button.
for (const video of loops) {
  video.addEventListener('pointerdown', () => loadVideo(video));
  video.addEventListener('keydown', () => loadVideo(video));
  video.addEventListener('pause', () => {
    if (wantsMotion && heroVisible && !document.hidden && !dialog.open) {
      wantsMotion = false;
      updateMotion();
    }
  });
  video.addEventListener('play', () => {
    wantsMotion = true;
    motionButton.textContent = 'Pause demo';
    motionButton.setAttribute('aria-pressed', 'true');
  });
}
reducedMotion.addEventListener('change', event => { wantsMotion = !event.matches; updateMotion(); });
document.addEventListener('visibilitychange', updateMotion);
new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; updateMotion(); }, { threshold: .05 }).observe(document.querySelector('.hero-scenes'));

function showDialog(title, domain, description) {
  opener = document.activeElement;
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-domain').textContent = domain;
  document.querySelector('#dialog-description').textContent = description;
  dialog.showModal();
  updateMotion();
  document.querySelector('#close-dialog').focus();
}
async function openVideo(clip) {
  const isFilm = clip.id === 'ada-bfm-film';
  dialogContent.replaceChildren();
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.dataset.src = `assets/videos/${clip.id}.mp4`;
  video.poster = resolveAsset(`assets/images/${isFilm ? 'stairs' : clip.id}.webp`);
  video.setAttribute('aria-label', clip.title);
  const track = document.createElement('track');
  track.kind = 'captions';
  track.srclang = 'en';
  track.label = 'English action descriptions';
  track.dataset.src = `assets/videos/${clip.id}.vtt`;
  video.append(track);
  video.addEventListener('error', () => {
    document.querySelector('#dialog-description').textContent = 'This video could not load. Reload the page and try again, or open the complete film from the project’s local assets folder.';
    document.querySelector('#media-status').textContent = 'Video could not load. Reload the page and try again.';
  });
  dialogContent.append(video);
  showDialog(clip.title, isFilm ? 'Ada-BFM · Demonstration film' : clip.failure ? `Pretrained BFM · ${clip.domain === 'terrain' ? 'Terrain' : 'Object'} interaction` : `${clip.domain === 'terrain' ? 'Terrain' : 'Object'} interaction · One shared policy`, clip.description);
  await loadVideo(video);
  if (video.isConnected && dialog.open) video.play().catch(() => {});
}
document.querySelectorAll('[data-film]').forEach(button => button.addEventListener('click', () => openVideo({
  id: 'ada-bfm-film', title: 'Ada-BFM in the real world',
  description: 'Terrain and object demonstrations. One shared adapted policy for terrain interaction, and one for object interaction. The film annotates speed changes. Music: “Carefree” by Kevin MacLeod, CC BY 4.0.',
})));
document.querySelectorAll('[data-figure]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.figure;
  const source = button.querySelector('img');
  const image = source.cloneNode();
  image.removeAttribute('loading');
  dialogContent.replaceChildren(image);
  showDialog(figures[key].title, 'From the paper', figures[key].description);
}));
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });
dialog.addEventListener('close', () => {
  const video = dialogContent.querySelector('video');
  if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
  dialogContent.replaceChildren();
  opener?.focus({ preventScroll: true });
  updateMotion();
});

const navLinks = [...document.querySelectorAll('nav a')];
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) for (const link of navLinks) {
    if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
document.querySelectorAll('main>section[id]').forEach(section => sectionObserver.observe(section));

// Horizontal, independently controlled video windows for the two Ada-BFM domains.
for (const domain of ['terrain', 'object', 'comparison']) {
  const track = document.getElementById(`${domain}-grid`);
  track.tabIndex = 0;
  track.setAttribute('aria-label', domain === 'comparison' ? 'Comparison with the pretrained BFM video carousel' : `${domain} interaction video carousel`);
  const domainClips = domain === 'comparison' ? failureClips : clips.filter(clip => clip.domain === domain);
  const visibleVideos = new Set();
  const controls = document.createElement('div');
  controls.className = 'carousel-controls';
  controls.innerHTML = `<button type="button" class="carousel-arrow" aria-label="Previous ${domain} videos">‹</button><span class="carousel-status" aria-live="polite"></span><button type="button" class="carousel-arrow" aria-label="Next ${domain} videos">›</button>`;
  track.after(controls);
  const [previous, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('.carousel-status');
  for (const [index, card] of [...track.children].entries()) {
    const clip = domainClips[index];
    const poster = card.querySelector('img').src;
    card.innerHTML = '';
    const video = document.createElement('video');
    video.className = 'carousel-video';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.controls = true;
    video.preload = 'none';
    video.poster = poster;
    video.setAttribute('aria-label', clip.title);
    video.dataset.src = `assets/videos/${clip.id}.mp4`;
    const caption = document.createElement('div');
    caption.className = 'demo-caption';
    const title = document.createElement('h3');
    title.textContent = clip.title;
    caption.append(title);
    card.append(video, caption);
    const subtitles = document.createElement('track');
    subtitles.kind = 'captions'; subtitles.srclang = 'en'; subtitles.label = 'English descriptions';
    subtitles.dataset.src = `assets/videos/${clip.id}.vtt`;
    video.append(subtitles);
    const load = () => loadVideo(video);
    video.addEventListener('pointerdown', load);
    video.addEventListener('keydown', load);
    new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio > .6) {
          visibleVideos.add(video);
          if (!reducedMotion.matches && !navigator.connection?.saveData && !document.hidden && !dialog.open) {
            load().then(() => { if (visibleVideos.has(video) && !document.hidden && !dialog.open) video.play().catch(() => {}); });
          }
        } else { visibleVideos.delete(video); video.pause(); }
      }
    }, { threshold: [0, .6] }).observe(video);
  }
  const update = () => {
    const first = track.firstElementChild;
    const stride = first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    const index = Math.round(track.scrollLeft / stride);
    const count = Math.max(1, Math.floor((track.clientWidth + 22) / stride));
    status.textContent = count === 1 ? `${index + 1} / ${domainClips.length}` : `${index + 1}–${Math.min(index + count, domainClips.length)} / ${domainClips.length}`;
    previous.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
  };
  const move = direction => {
    const stride = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    track.scrollBy({left: direction * stride, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  };
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.target !== track) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
  });
  track.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(track);
  document.addEventListener('visibilitychange', () => { if (document.hidden) visibleVideos.forEach(video => video.pause()); });
  new MutationObserver(() => { if (dialog.open) visibleVideos.forEach(video => video.pause()); }).observe(dialog, {attributes:true,attributeFilter:['open']});
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) visibleVideos.forEach(video => video.pause()); });
  update();
}

// The retention clip loads near the viewport; it never starts automatically.
const retentionVideo = document.querySelector('.retention-demo');
retentionVideo.defaultPlaybackRate = 1.5;
retentionVideo.playbackRate = 1.5;
retentionVideo.addEventListener('loadedmetadata', () => { retentionVideo.playbackRate = 1.5; }, {once:true});
retentionVideo.addEventListener('ratechange', () => {
  const speed = Number(retentionVideo.playbackRate.toFixed(2));
  document.querySelector('#retention-speed-note').textContent = `Playback speed: ${speed}× (default: 1.5×). Adjust the speed using the video controls.`;
});
const retentionObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    loadVideo(retentionVideo);
    retentionObserver.disconnect();
  }
}, { rootMargin: '160px' });
retentionObserver.observe(retentionVideo);
retentionVideo.addEventListener('pointerdown', () => loadVideo(retentionVideo));
retentionVideo.addEventListener('keydown', () => loadVideo(retentionVideo));
new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting) retentionVideo.pause();
}).observe(retentionVideo);
document.addEventListener('visibilitychange', () => { if (document.hidden) retentionVideo.pause(); });
new MutationObserver(() => { if (dialog.open) retentionVideo.pause(); }).observe(dialog, {attributes: true, attributeFilter: ['open']});

// Copy the exact citation, with a local-file fallback.
const bibtexCopy = document.querySelector('.bibtex-copy');
bibtexCopy.addEventListener('click', async () => {
  const text = document.querySelector('.bibtex-block code').textContent;
  const status = document.querySelector('#bibtex-status');
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch {
    const input = document.createElement('textarea');
    input.value = text; input.style.position = 'fixed'; input.style.opacity = '0';
    document.body.append(input); input.select();
    try { copied = document.execCommand('copy'); } finally { input.remove(); bibtexCopy.focus({preventScroll:true}); }
  }
  bibtexCopy.querySelector('span').textContent = copied ? 'Copied!' : 'Copy';
  status.textContent = copied ? 'BibTeX citation copied.' : 'Copy unavailable. Select the citation text to copy it.';
  clearTimeout(bibtexCopy._reset);
  bibtexCopy._reset = setTimeout(() => { bibtexCopy.querySelector('span').textContent = 'Copy'; }, 2000);
});
