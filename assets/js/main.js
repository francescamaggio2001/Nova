// Menu su telefono
const menu = document.getElementById('menu');
const apriMenu = document.querySelector('.apri-menu');
function mostraMenu(aperto) {
  menu.classList.toggle('aperto', aperto);
  apriMenu.setAttribute('aria-expanded', aperto);
}
apriMenu.addEventListener('click', () => mostraMenu(!menu.classList.contains('aperto')));
menu.addEventListener('click', () => mostraMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') mostraMenu(false); });

// Su telefono la barra parte trasparente con il logo al centro; appena si scorre
// diventa rosa glass, il logo scivola a sinistra e compare il menu (style.css)
const testata = document.querySelector('.testata');
function aggiornaTestata() {
  const scorsa = scrollY > 6;
  if (scorsa === testata.classList.contains('scorsa')) return;
  testata.classList.toggle('scorsa', scorsa);
  if (!scorsa) mostraMenu(false);
}
addEventListener('scroll', aggiornaTestata, { passive: true });
aggiornaTestata();

// Ricerca tra le sezioni del sito
const PAGINE = [
  ['Prenota la visita: date, orari e biglietti', 'prenota.html'],
  ['Mostra Visioni del Futuro', 'prenota.html'],
  ['Mostre temporanee', 'in-allestimento.html#mostre-temporanee'],
  ['Collezione permanente', 'in-allestimento.html#collezione-permanente'],
  ['Installazioni immersive', 'in-allestimento.html#installazioni-immersive'],
  ['Eventi e talk', 'in-allestimento.html#eventi-e-talk'],
  ['Storie, interviste e guide', 'index.html#storie'],
  ['Contatti e indirizzo', '#contatti'],
];
const cerca = document.getElementById('cerca');
const testoCerca = document.getElementById('cerca-testo');
const risultati = document.getElementById('cerca-risultati');
function aggiornaRisultati() {
  const q = testoCerca.value.trim().toLowerCase();
  const trovati = PAGINE.filter(([nome]) => nome.toLowerCase().includes(q));
  risultati.replaceChildren(...trovati.map(([nome, href]) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = nome;
    li.append(a);
    return li;
  }));
  if (!trovati.length) risultati.textContent = 'Nessun risultato. Prova con “mostre” o “biglietti”.';
}
for (const b of document.querySelectorAll('[data-cerca]')) b.addEventListener('click', () => { aggiornaRisultati(); cerca.showModal(); });
testoCerca.addEventListener('input', aggiornaRisultati);
risultati.addEventListener('click', (e) => { if (e.target.closest('a')) cerca.close(); });
cerca.querySelector('.chiudi').addEventListener('click', () => cerca.close());

// Newsletter. DA COLLEGARE: qui va l'invio al servizio scelto (Mailchimp, Brevo...).
const newsletter = document.getElementById('newsletter');
newsletter.addEventListener('submit', (e) => {
  e.preventDefault();
  const esito = document.querySelector('.esito');
  esito.textContent = newsletter.email.validity.valid
    ? 'Versione dimostrativa: l\'iscrizione non è ancora attiva.'
    : 'Scrivi un indirizzo email completo, per esempio nome@dominio.it.';
});

// Pagina "in allestimento": mostra il nome della sezione richiesta
const sezione = document.getElementById('sezione');
if (sezione) {
  const NOMI = { accessibilita: 'Accessibilità', mission: 'Mission e vision', 'eventi-e-talk': 'Eventi e talk' };
  const aggiorna = () => {
    const id = location.hash.slice(1);
    if (id && !document.getElementById(id)) sezione.textContent = NOMI[id] || id.replaceAll('-', ' ');
  };
  aggiorna();
  addEventListener('hashchange', () => { aggiorna(); scrollTo(0, 0); });
}
