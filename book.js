const B = window.BOOK, S = window.SHARE, m = document.getElementById('m');
const PARTS = [['styles', 'Player types'], ['shots', 'Special shots'], ['rivalries', 'Rivalries']];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = c => B.indexOf(c) + 1;
const yt = (id, t) => `https://www.youtube.com/watch?v=${esc(id)}${t ? `&t=${Math.floor(t)}s` : ''}`;
const list = (a, t = 'ul') => `<${t}>${a.map(x => `<li>${x}</li>`).join('')}</${t}>`;
const link = c => `<a href="#${c.id}">${esc(c.title)}</a>`;

function contents() {
  document.title = 'Tennis textbook';
  m.innerHTML = `<h1>Tennis textbook</h1><p class="big"><a href="#how-common">How common and how important each style is</a></p><div class="parts">${PARTS.map(([k, t]) =>
    `<section><h2>${t}</h2><ol class="toc">${B.filter(c => c.part === k).map(c =>
      `<li><a href="#${c.id}"><span>${num(c)}</span><b>${esc(c.title)}</b></a></li>`).join('')}</ol></section>`).join('')}</div>
    <p style="margin-top:48px"><a href="sources.html">Sources</a></p>`;
}

const clip = (c, i) => `<div class="clip" data-i="${i}"><div class="screen" style="background-image:url(https://i.ytimg.com/vi/${esc(c.yt)}/hqdefault.jpg)">${c.out ? `<a class="play" href="${yt(c.yt, c.start)}" aria-label="Play ${esc(c.title)} on YouTube"></a>` : `<button class="play" aria-label="Play ${esc(c.title)}"></button>`}</div>
  <div class="ctl">${c.out ? '' : '<button data-a="again">Again</button><button data-a="slow" aria-pressed="false">Half speed</button>'}<a href="${yt(c.yt, c.start)}">YouTube</a></div>
  <h3>${esc(c.title)}</h3><p>${esc(c.watch)}</p></div>`;

const chap = id => B.find(x => x.id === id);
const names = a => a.map(p => `${esc(p.name)} (${p.rank})`).join(', ');
const top10 = s => s.players.filter(p => p.rank <= 10).length;
function table(head, rows, cls = '') {
  return `<div class="wide"><table class="${cls}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r =>
    `<tr>${r.map((v, i) => i ? `<td data-h="${esc(head[i])}">${v}</td>` : `<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function common() {
  document.title = 'How common each style is';
  const ids = Object.keys(S.styles).sort((a, b) => S.styles[b].players.length / S.styles[b].of - S.styles[a].players.length / S.styles[a].of);
  const C = S.college, cols = [['unret', 'Serves that don’t come back, %'], ['long', 'Points of 7+ shots, %'], ['net', 'Points at net, %'], ['io', 'Inside-out forehands'], ['dtl', 'Backhands down the line'], ['slice', 'Backhand slices'], ['dr', 'Drop shots'], ['lob', 'Lobs']];
  const best = k => Math.max(...ids.map(i => S.styles[i].live[k]));
  const shot = ([id, n, w]) => [link(chap(id)), n < 1 ? '1 every ' + Math.round(1 / n) + ' matches' : n, w ? w + '%' : ''];
  m.innerHTML = `<nav class="top"><a href="#">Contents</a></nav><h1>How common and how important each style is</h1>
  <p class="lead">No single style owns the top 10. Winning points on serve is what separates it most from everyone else.</p>
  <h2>Men’s top 100</h2>${table(['Style', 'Players', 'In the top 10', 'What counts'], ids.map(i => { const s = S.styles[i]; return [link(chap(i)), `<b>${s.players.length}</b> of ${s.of}`, top10(s), esc(s.rule)]; }), 'rule')}
  <p>One player can count in several rows. Rows out of ${S.styles['first-strike'].of} leave out players with fewer than five charted matches since 2024. ${S.none} of those ${S.styles['first-strike'].of} fit no row: they are solid at everything and extreme at nothing.</p>
  ${C ? C.html : ''}
  <h2>What goes with a higher ranking</h2>${table(['Men’s top 100, 2026', 'Top 10', 'Ranks 51 to 100', 'Gap'], [['Points won on serve', ...S.band.serve], ['Points won on return', ...S.band.ret]].map(([t, a, b]) => [t, a.toFixed(1) + '%', b.toFixed(1) + '%', (a - b).toFixed(1)]))}
  <p>Coming to net more, slicing more or hitting more drop shots has almost no link with ranking inside the top 100. They help the player they suit.</p>
  <h2>What each style lives on</h2>${table(['Style', ...cols.map(c => c[1])], [...ids.map(i => [link(chap(i)), ...cols.map(([k]) => S.styles[i].live[k] === best(k) ? `<b>${S.styles[i].live[k].toFixed(1)}</b>` : S.styles[i].live[k].toFixed(1))]), ['All ' + S.styles['first-strike'].of, ...cols.map(([k]) => S.all[k].toFixed(1))]], 'num')}
  <p>Shots are per 100 points. Bold is the highest style.</p>
  <h2>How often each shot comes up</h2>${table(['Shot', 'Per player, per match', 'Points won when hit'], S.shots.map(shot), 'num')}
  <p>Slices and lobs are often hit from trouble, so a low number there does not mean the shot is bad.</p>
  <nav class="next"><span></span><span>${link(B[0])}</span></nav>`;
}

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
  ${S.styles[c.id] ? `<h2>In the men’s top 100</h2><p>${S.styles[c.id].players.length} of ${S.styles[c.id].of}. ${names(S.styles[c.id].players)}.</p>${S.college?.by?.[c.id] ? `<h2>In the college top 100</h2><p>${S.college.by[c.id]}</p>` : ''}` : ''}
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

function route() { if (location.hash === '#how-common') { common(); return scrollTo(0, 0); } const c = B.find(x => '#' + x.id === location.hash); c ? chapter(c) : contents(); scrollTo(0, 0); }
addEventListener('hashchange', route); route();
