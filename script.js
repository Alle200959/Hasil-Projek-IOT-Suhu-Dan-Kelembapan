/* Interaktivitas portofolio IoT (Vanilla JavaScript) */
(() => {
  const $ = (s) => document.querySelector(s);
  document.documentElement.classList.add('js');

  // Tahun otomatis di footer
  $('#year').textContent = new Date().getFullYear();

  // ===== Navbar: efek bayangan saat scroll =====
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ===== Menu mobile: buka/tutup, tutup saat menu diklik, di luar menu, atau tekan Esc =====
  const menu = $('#menu'), toggle = $('#navToggle');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // ===== Scroll reveal (sekali) dan penanda menu aktif (mengikuti posisi baca) =====
  const links = [...menu.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('section[id]')];
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((s) => reveal.observe(s));

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' }); // garis baca sekitar 40% dari atas layar
    sections.forEach((s) => spy.observe(s));
  } else {
    document.querySelectorAll('.reveal').forEach((s) => s.classList.add('in'));
  }

  // ===== Syntax highlighting (C/C++/Arduino), per baris agar nomor baris berfungsi =====
  const code = $('#code');
  const plain = code.textContent; // teks asli, dipakai juga untuk Copy Code
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = /^(void|float|int|char|bool|long|unsigned|const|if|else|for|while|return|true|false|HIGH|LOW|INPUT|OUTPUT)$/;
  const TYPES = /^(DHT|BlynkTimer|WiFi|Serial|Blynk|String)$/;
  const re = /(\/\/.*)|(#\s*(?:define|include))|("(?:\\.|[^"\\])*")|(<[\w.]+\.h>)|(\b\d+(?:\.\d+)?L?\b)|([A-Za-z_]\w*)/g;
  const highlight = (line) => {
    let out = '', last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      const [tok, c, p, s, h, n, id] = m;
      const cls = c ? 'c' : p ? 'p' : (s || h) ? 's' : n ? 'n'
        : KW.test(id) ? 'k' : TYPES.test(id) ? 't' : line[re.lastIndex] === '(' ? 'f' : '';
      out += esc(line.slice(last, m.index)) + (cls ? `<span class="${cls}">${esc(tok)}</span>` : esc(tok));
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  };
  code.innerHTML = plain.split('\n').map((l) => `<span class="ln">${highlight(l)}</span>`).join('');

  // ===== Tombol Copy Code =====
  const copyBtn = $('#copyBtn');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(plain); }
    catch {
      const t = Object.assign(document.createElement('textarea'), { value: plain });
      document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    copyBtn.textContent = 'Tersalin!';
    setTimeout(() => (copyBtn.textContent = 'Copy Code'), 1800);
  });

  // ===== Lightbox: perbesar gambar, geser antar-gambar dalam satu grup (panah kiri/kanan) =====
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
  const prev = $('#lbPrev'), next = $('#lbNext');
  const zooms = [...document.querySelectorAll('.zoom')];
  let group = [], idx = 0;
  const show = (i) => {
    idx = (i + group.length) % group.length;
    const btn = group[idx], img = btn.querySelector('img'), cap = btn.parentElement.querySelector('figcaption');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : img.alt;
    lbCount.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : '';
    prev.hidden = next.hidden = group.length < 2;
  };
  zooms.forEach((btn) => btn.addEventListener('click', () => {
    group = zooms.filter((z) => z.dataset.group === btn.dataset.group);
    show(group.indexOf(btn));
    lb.showModal();
  }));
  prev.addEventListener('click', () => show(idx - 1));
  next.addEventListener('click', () => show(idx + 1));
  $('#lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); }); // klik area gelap = tutup
  lb.addEventListener('keydown', (e) => {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // ===== Kembali ke atas =====
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
