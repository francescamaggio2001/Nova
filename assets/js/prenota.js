// Dati della mostra: si cambiano qui.
const DATE = [['Lun', '3 Ago'], ['Mar', '4 Ago'], ['Mer', '5 Ago'], ['Gio', '6 Ago'], ['Ven', '7 Ago'], ['Sab', '8 Ago']];
const ORARI = ['9:00', '11:00', '13:00', '15:00', '17:00', '19:00'];
const BIGLIETTI = [
  { id: 'intero', nome: 'Biglietto intero', testo: 'Accesso alla mostra “Visioni del Futuro” e alla collezione permanente.', prezzo: 16 },
  { id: 'ridotto', nome: 'Biglietto ridotto', testo: 'Studenti, under 26 e over 65 con documento.', prezzo: 12 },
  { id: 'bambini', nome: 'Bambini fino a 12 anni', testo: 'Ingresso gratuito, accompagnati da un adulto.', prezzo: 0 },
  { id: 'famiglia', nome: 'Biglietto famiglia', testo: 'Due adulti e due ragazzi, nella stessa fascia oraria.', prezzo: 40 },
];
const MASSIMO = 10;

const form = document.getElementById('prenotazione');
const quantita = Object.fromEntries(BIGLIETTI.map((b) => [b.id, 0]));
const avviso = form.querySelector('.avviso');

const scelta = (nome, valore, testo, i) =>
  `<label><input type="radio" name="${nome}" value="${valore}"${i ? '' : ' checked'}><span>${testo}</span></label>`;
document.getElementById('date').innerHTML = DATE.map(([g, d], i) => scelta('data', `${g} ${d}`, `${g.toUpperCase()}<br>${d}`, i)).join('');
document.getElementById('orari').innerHTML = ORARI.map((o, i) => scelta('ora', o, o, i)).join('');
document.getElementById('biglietti').innerHTML = BIGLIETTI.map((b) => `
  <div class="biglietto">
    <h3>${b.nome}</h3>
    <p>${b.testo}</p>
    <span class="prezzo">${b.prezzo ? '€' + b.prezzo : 'FREE'}</span>
    <div class="contatore" data-id="${b.id}" role="group" aria-label="Quantità, ${b.nome}">
      <button type="button" data-passo="-1" aria-label="Togli">−</button>
      <output>0</output>
      <button type="button" data-passo="1" aria-label="Aggiungi">+</button>
    </div>
  </div>`).join('');

function aggiorna() {
  document.getElementById('ordine-visita').textContent = `Visioni del Futuro, ${form.data.value}, ore ${form.ora.value}`;
  const scelti = BIGLIETTI.filter((b) => quantita[b.id]);
  document.getElementById('ordine-righe').innerHTML = scelti.length
    ? scelti.map((b) => `<li><span>${quantita[b.id]} × ${b.nome}</span><span>€${b.prezzo * quantita[b.id]}</span></li>`).join('')
    : '<li>Nessun biglietto selezionato</li>';
  document.getElementById('ordine-totale').textContent = '€' + scelti.reduce((t, b) => t + b.prezzo * quantita[b.id], 0);
  for (const c of form.querySelectorAll('.contatore')) {
    const n = quantita[c.dataset.id];
    c.querySelector('output').textContent = n;
    c.querySelector('[data-passo="-1"]').disabled = n === 0;
    c.querySelector('[data-passo="1"]').disabled = n === MASSIMO;
  }
}
form.addEventListener('click', (e) => {
  const b = e.target.closest('[data-passo]');
  if (!b) return;
  quantita[b.parentElement.dataset.id] += Number(b.dataset.passo);
  avviso.textContent = '';
  aggiorna();
});
form.addEventListener('change', aggiorna);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  // DA COLLEGARE: qui parte il pagamento (Stripe, biglietteria esterna...).
  avviso.textContent = Object.values(quantita).some(Boolean)
    ? 'Versione dimostrativa: il pagamento non è ancora attivo.'
    : 'Aggiungi almeno un biglietto per continuare.';
});
aggiorna();
