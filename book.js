const B = window.BOOK, m = document.getElementById('m');
const PARTS = [['styles', 'Player types'], ['shots', 'Special shots'], ['rivalries', 'Rivalries']];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = c => B.indexOf(c) + 1;
const yt = (id, t) => `https://www.youtube.com/watch?v=${esc(id)}${t ? `&t=${Math.floor(t)}s` : ''}`;
const list = (a, t = 'ul') => `<${t}>${a.map(x => `<li>${x}</li>`).join('')}</${t}>`;
const link = c => `<a href="#${c.id}">${esc(c.title)}</a>`;

function contents() {
  document.title = 'Tennis textbook';
  m.innerHTML = `<h1>Tennis textbook</h1><div class="parts">${PARTS.map(([k, t]) =>
    `<section><h2>${t}</h2><ol class="toc">${B.filter(c => c.part === k).map(c =>
      `<li><a href="#${c.id}"><span>${num(c)}</span><b>${esc(c.title)}</b></a></li>`).join('')}</ol></section>`).join('')}</div>
    <p style="margin-top:48px"><a href="sources.html">Sources</a></p>`;
}

const clip = (c, i) => `<div class="clip" data-i="${i}"><div class="screen" style="background-image:url(https://i.ytimg.com/vi/${esc(c.yt)}/hqdefault.jpg)">${c.out ? `<a class="play" href="${yt(c.yt, c.start)}" aria-label="Play ${esc(c.title)} on YouTube"></a>` : `<button class="play" aria-label="Play ${esc(c.title)}"></button>`}</div>
  <div class="ctl">${c.out ? '' : '<button data-a="again">Again</button><button data-a="slow" aria-pressed="false">Half speed</button>'}<a href="${yt(c.yt, c.start)}">YouTube</a></div>
  <h3>${esc(c.title)}</h3><p>${esc(c.watch)}</p></div>`;

function chapter(c) {
  document.title = c.title;
  const n = B.indexOf(c), prev = B[n - 1], next = B[n + 1];
  const rel = c.related.map(id => B.find(x => x.id === id)).filter(Boolean);
  m.innerHTML = `<nav class="top"><a href="#">Contents</a><span>${n + 1} / ${B.length}</span></nav>
  <h1>${esc(c.title)}</h1><p class="lead">${esc(c.idea)}</p>
  ${c.clips.slice(0, 1).map(clip).join('')}
  <div class="two"><section><h2>How it works</h2>${list(c.how.map(esc), 'ol')}</section>
  <section><h2>${c.part === 'rivalries' ? 'How it got solved' : c.part === 'shots' ? 'When it goes wrong' : 'What beats it'}</h2><p>${esc(c.beats_it)}</p></section></div>
  ${c.matches ? `<h2>Matches to watch, in order</h2>${c.h2h ? `<p>${esc(c.h2h.text)}</p>` : ''}<ol class="people">${c.matches.map(x =>
    `<li><b>${x.yt ? `<a href="${yt(x.yt)}">${esc(x.event)} ${esc(x.year)}</a>` : `${esc(x.event)} ${esc(x.year)}`}<small>${esc(x.winner)}, ${esc(x.score)}</small></b><span>${esc(x.why)}</span></li>`).join('')}</ol>` : ''}
  ${c.clips.length > 1 ? `<h2>More points</h2><div class="rest">${c.clips.slice(1).map((x, i) => clip(x, i + 1)).join('')}</div>` : ''}
  <h2>Who to study</h2><ul class="people">${c.players.map(p =>
    `<li><b>${p.video ? `<a href="${yt(p.video)}">${esc(p.name)}</a>` : esc(p.name)}<small>${esc(p.years)}</small></b><span>${esc(p.why)}</span></li>`).join('')}</ul>
  ${c.numbers?.length ? `<h2>Numbers</h2>${list(c.numbers.map(x => esc(x.text)))}` : ''}
  <h2>Try it</h2><p class="try">${esc(c.try)}</p>
  ${rel.length ? `<h2>Goes with</h2><ul class="rel">${rel.map(r => `<li>${link(r)}</li>`).join('')}</ul>` : ''}
  <nav class="next"><span>${prev ? link(prev) : ''}</span><span>${next ? link(next) : ''}</span></nav>`;
  m.querySelectorAll('.clip').forEach(el => wire(el, c.clips[el.dataset.i]));
}

let api;
const loadApi = () => api ||= new Promise(r => { window.onYouTubeIframeAPIReady = r; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s); });
let playing, timer;
function wire(el, c) {
  if (c.out) return;
  let p, ready, rate = 1;
  const claim = () => {
    if (playing && playing !== p) { try { playing.pauseVideo(); } catch {} }
    playing = p; clearInterval(timer);
    timer = setInterval(() => {
      if (!el.isConnected) return clearInterval(timer);
      if (c.end && p.getPlayerState() === 1 && p.getCurrentTime() >= c.end) { p.pauseVideo(); p.seekTo(c.start, true); }
    }, 100);
  };
  const again = () => { claim(); p.seekTo(c.start, true); p.playVideo(); };
  const start = () => ready ||= loadApi().then(() => new Promise(done => {
    const d = document.createElement('div'); el.querySelector('.screen').replaceChildren(d);
    p = new YT.Player(d, {videoId: c.yt, playerVars: {start: Math.floor(c.start), playsinline: 1, rel: 0, autoplay: 1},
      events: {onReady: () => { p.playVideo(); done(); },
        onStateChange: e => { if (e.data === 1) { if (playing !== p) claim(); p.setPlaybackRate(rate); } },
        onError: () => { el.querySelector('.ctl a').textContent = 'Watch on YouTube'; done(); }}});
  }));
  el.querySelector('.play').onclick = start;
  el.querySelector('[data-a=again]').onclick = () => ready ? ready.then(again) : start();
  el.querySelector('[data-a=slow]').onclick = e => { rate = rate === 1 ? .5 : 1; e.target.setAttribute('aria-pressed', rate !== 1); ready ? ready.then(() => p.setPlaybackRate(rate)) : start(); };
}

function route() { const c = B.find(x => '#' + x.id === location.hash); c ? chapter(c) : contents(); scrollTo(0, 0); }
addEventListener('hashchange', route); route();
