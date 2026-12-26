// Animazioni del sito NOVA. Caricato in <head> per nascondere subito ciò che deve entrare.
// Per spegnerle tutte basta togliere questo file dalle pagine.
(() => {
  const radice = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  radice.classList.add('anima');

  // Quale elemento entra, e come. I tipi sono in animazioni.css.
  const ENTRATE = [
    ['uomo', '.uomo'],
    ['parole', 'h1.display, h2.display'],
    ['scatto', '.hero > .bottone, .storie .centro, .scelte label, .social a'],
    ['riquadro', '.scheda, .articoli li'],
    ['percorso', '.percorsi li'],
    ['sinistra', '.passo legend, .biglietto'],
    ['destra', '.ordine'],
    ['su', '.manifesto-breve, .soprattitolo, .intro, .piede .guida, .iscrizione, .piede .contenuto > .piccolo, .colonne > div, .firma, .prenota-testa li, .passo > p, .domande h2, .domande details, .allestimento > p:not(.soprattitolo), .allestimento .bottone'],
  ];

  const tra = (v, min, max) => Math.min(max, Math.max(min, v));

  // Divide un titolo in parole senza cambiarne il testo
  function dividi(titolo) {
    let n = 0;
    const parola = (testo) => {
      const fuori = document.createElement('span');
      const dentro = document.createElement('span');
      fuori.className = 'parola';
      fuori.style.setProperty('--n', n++);
      dentro.textContent = testo;
      fuori.append(dentro);
      return fuori;
    };
    const nodi = [...titolo.childNodes].flatMap((nodo) => (nodo.classList?.contains('riga') ? [...nodo.childNodes] : [nodo]));
    for (const nodo of nodi) {
      if (nodo.nodeName === 'SPAN') nodo.replaceWith(parola(nodo.textContent));
      else if (nodo.nodeType === Node.TEXT_NODE) {
        nodo.replaceWith(...nodo.textContent.split(/(\s+)/).filter(Boolean).map((t) => (t.trim() ? parola(t) : ' ')));
      }
    }
  }

  // Conta fino al numero scritto nella pagina, poi rimette il testo originale
  const testi = new WeakMap();
  function conta(el, ritardo) {
    if (!testi.has(el)) testi.set(el, el.textContent);
    const testo = testi.get(el);
    const cifre = testo.match(/[\d.]+/)[0];
    const fine = Number(cifre.replaceAll('.', ''));
    const formato = new Intl.NumberFormat('it-IT', { useGrouping: 'always' });
    const turno = el.dataset.turno = Number(el.dataset.turno || 0) + 1;
    let inizio;
    const passo = (ora) => {
      if (Number(el.dataset.turno) !== turno) return; // è già ripartito un altro conteggio
      inizio ??= ora + ritardo * 1000;
      const p = tra((ora - inizio) / 1500, 0, 1);
      el.textContent = p < 1 ? testo.replace(cifre, formato.format(Math.round(fine * (1 - (1 - p) ** 4)))) : testo;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  function avvia() {
    // --- Entrate ---
    const inAttesa = new Set();
    for (const [tipo, selettore] of ENTRATE) {
      for (const el of document.querySelectorAll(selettore)) {
        if (el.dataset.entra) continue;
        el.dataset.entra = tipo;
        if (tipo === 'parole') dividi(el);
        inAttesa.add(el);
      }
    }
    // verso: 1 se l'elemento arriva dal basso, -1 se arriva dall'alto (risalendo la pagina)
    const mostra = (el, ritardo = 0, verso = 1) => {
      if (!inAttesa.delete(el)) return;
      el.style.setProperty('--ritardo', `${ritardo}s`);
      el.style.setProperty('--verso', verso);
      el.classList.add('visto');
      const numero = el.matches('.hero .scheda') && el.querySelector('strong');
      if (numero) conta(numero, ritardo);
    };
    let apertura = true;
    let ultimoY = scrollY;
    let risale = false;
    addEventListener('scroll', () => {
      if (scrollY !== ultimoY) risale = scrollY < ultimoY;
      ultimoY = scrollY;
    }, { passive: true });
    const entrata = new IntersectionObserver((voci) => {
      const verso = risale ? -1 : 1;
      const visibili = voci.filter((v) => v.isIntersecting && inAttesa.has(v.target))
        .sort((a, b) => verso * (a.boundingClientRect.top - b.boundingClientRect.top) || a.boundingClientRect.left - b.boundingClientRect.left);
      // Chi arriva insieme entra in sequenza
      const base = apertura ? 0.25 : 0;
      visibili.forEach((v, i) => mostra(v.target, base + Math.min(i * 0.09, 0.9), verso));
      apertura = false;
    }, { rootMargin: '-7% 0px -7% 0px', threshold: 0.1 });
    // Chi è uscito del tutto torna in attesa, così al prossimo passaggio si anima di nuovo.
    // Il margine evita che lo spostamento dell'entrata stessa venga scambiato per un'uscita.
    const uscita = new IntersectionObserver((voci) => {
      for (const v of voci) {
        if (v.isIntersecting || inAttesa.has(v.target)) continue;
        v.target.classList.remove('visto');
        inAttesa.add(v.target);
      }
    }, { rootMargin: '160px 100% 160px 100%' });
    inAttesa.forEach((el) => { entrata.observe(el); uscita.observe(el); });
    document.addEventListener('focusin', (e) => {
      const el = e.target.closest?.('[data-entra]');
      if (el) mostra(el);
    });
    addEventListener('beforeprint', () => {
      [...inAttesa].forEach((el) => mostra(el));
      radice.classList.remove('anima');
    });

    // --- Lampada del manifesto ---
    const manifesto = document.querySelector('.manifesto');
    if (manifesto) {
      new IntersectionObserver(([v]) => {
        if (v.isIntersecting) manifesto.classList.add('accesa');
      }, { rootMargin: '-15% 0px -40% 0px' }).observe(manifesto);
      new IntersectionObserver(([v]) => {
        if (!v.isIntersecting) manifesto.classList.remove('accesa');
      }).observe(manifesto);
    }

    // --- Effetti legati allo scorrimento ---
    const hero = document.querySelector('.hero');
    const sfondo = document.querySelector('.hero-sfondo');
    const frase = document.querySelector('.frase');
    // Righe della frase: le dispari vanno verso destra, le pari verso sinistra
    const righe = frase ? [...frase.querySelectorAll('.riga')] : [];
    const foto = [...document.querySelectorAll('.articoli .foto')];
    const coda = document.querySelector('.coda');
    // [passante, direzione]: seguono il verso in cui camminano
    const passanti = [...document.querySelectorAll('.passanti svg')].map((el, i) => [el, [1, 0, -1, -1][i]]);
    // Ogni tratto del pittogramma si disegna in una parte dello scorrimento
    const tratti = [...document.querySelectorAll('.segno g > *')].map((el, i) => [el, ...[[.06, .3], [.2, .7], [.42, .76], [.68, .94], [.86, .97]][i]]);
    tratti.forEach(([el]) => { el.style.strokeDasharray = '1 1.2'; });

    function disegna() {
      attesa = false;
      const alto = innerHeight;
      if (hero) {
        const r = hero.getBoundingClientRect();
        if (r.bottom > 0) {
          sfondo.style.setProperty('--scorri', `${tra(-r.top, 0, r.height) * 0.16}px`);
          const p = tra((alto - r.bottom) / alto, 0, 1);
          for (const [el, verso] of passanti) {
            if (verso) el.style.translate = `${(p - 0.45) * verso * r.width * 0.12}px ${-Math.abs(Math.sin(p * 26)) * 4}px`;
          }
        }
      }
      if (frase) {
        const r = frase.getBoundingClientRect();
        if (r.bottom > 0 && r.top < alto) {
          const p = (alto - r.top) / (alto + r.height) - 0.5;
          const corsa = r.width * (innerWidth > 760 ? 0.17 : 0.12);
          righe.forEach((el, i) => { el.style.translate = `${p * corsa * (i % 2 ? -1 : 1)}px 0`; });
        }
      }
      for (const el of foto) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < alto) el.firstElementChild.style.setProperty('--scorri', `${tra((r.top + r.height / 2) / alto - 0.5, -0.5, 0.5) * -10}%`);
      }
      if (coda) {
        const r = coda.getBoundingClientRect();
        if (r.top < alto) {
          const p = tra((alto - r.top) / r.height, 0, 1);
          for (const [el, da, a] of tratti) {
            const q = tra((p - da) / (a - da), 0, 1);
            el.style.strokeDashoffset = 1 - q;
            el.style.visibility = q ? 'visible' : 'hidden';
          }
        }
        // In fondo alla pagina non resta niente di nascosto sullo schermo
        if (r.bottom <= alto + 2) {
          for (const el of [...inAttesa]) {
            const e = el.getBoundingClientRect();
            if (e.bottom > 0 && e.top < alto) mostra(el);
          }
        }
      }
    }
    let attesa = false;
    const chiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(disegna); } };
    addEventListener('scroll', chiedi, { passive: true });
    addEventListener('resize', chiedi);
    disegna();

    // --- Il totale dell'ordine reagisce quando cambia ---
    const totale = document.getElementById('ordine-totale');
    if (totale) {
      let prima = totale.textContent;
      new MutationObserver(() => {
        if (totale.textContent === prima) return;
        prima = totale.textContent;
        totale.animate({ scale: [1.35, 1] }, { duration: 450, easing: 'cubic-bezier(.34, 1.56, .64, 1)' });
      }).observe(totale, { childList: true, characterData: true, subtree: true });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    try { avvia(); } catch (errore) { radice.classList.remove('anima'); console.error(errore); }
  });
})();
