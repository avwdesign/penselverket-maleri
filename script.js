/* Penselverket Måleri – funktioner
   1. Mobilmenyn  2. Sidhuvudet byter läge vid scroll  3. Aktiv menylänk
   4. Före/efter-reglaget  5. "Boka hembesök" väljer tjänst  6. Formulärkontroll
   Inga animationer utöver korta övergångar i CSS. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* 1. Mobilmenyn: öppna/stäng, stäng med Esc eller när man väljer en länk */
const header = $('header.site');
const menu = $('#meny');
const menuBtn = $('.menu-btn');
const menuTxt = $('.menu-txt');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuTxt.textContent = open ? 'Stäng' : 'Meny';
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});
// Stäng också när man trycker utanför menyn
document.addEventListener('click', (e) => {
  if (menu.classList.contains('open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
window.matchMedia('(min-width: 1000px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

/* 2. Sidhuvudet blir mörkt och lite lägre när man lämnat toppen */
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* 3. Markera menylänken för avsnittet man läser */
const navLinks = $$('#meny ul a');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
}

/* 4. Före/efter: reglaget styr var efter-bilden börjar */
const range = $('#ba-range');
const frame = $('.ba-frame');
if (range && frame) {
  const update = () => frame.style.setProperty('--pos', range.value + '%');
  range.addEventListener('input', update);
  update();
}

/* 5. "Boka hembesök" i prislistan väljer tjänsten i formuläret */
const service = $('#f-tjanst');
$$('[data-tjanst]').forEach((a) => a.addEventListener('click', () => {
  service.value = a.dataset.tjanst;
  setError(service, '');
}));

/* 6. Formulärkontroll. Formuläret är INTE kopplat till någon tjänst ännu:
      det skickar ingenting och säger det tydligt. Koppla till t.ex. Web3Forms
      innan sidan används på riktigt (byt ut delen markerad KOPPLING nedan). */
const form = $('#boka');
const status = $('#f-status');
const MSG = {
  namn: 'Skriv ditt namn.',
  telefon: 'Skriv ett telefonnummer vi kan ringa.',
  epost: 'Kontrollera e-postadressen.',
  tjanst: 'Välj vad det gäller.',
  ort: 'Skriv ditt postnummer, fem siffror.',
  samtycke: 'Kryssa i rutan så att vi får spara uppgifterna.',
};

function setError(field, msg) {
  const err = $('#' + field.id + '-err');
  if (err) err.textContent = msg;
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function check(field) {
  const v = field.value.trim();
  let msg = '';
  if (field.name === 'namn' && v.length < 2) msg = MSG.namn;
  if (field.name === 'telefon' && v.replace(/\D/g, '').length < 7) msg = MSG.telefon;
  if (field.name === 'epost' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = MSG.epost;
  if (field.name === 'tjanst' && !v) msg = MSG.tjanst;
  if (field.name === 'postnummer' && v.replace(/\D/g, '').length !== 5) msg = MSG.ort;
  if (field.name === 'samtycke' && !field.checked) msg = MSG.samtycke;
  setError(field, msg);
  return !msg;
}

const fields = $$('input[name]:not([name="botcheck"]), select', form);
form.addEventListener('focusout', (e) => { if (fields.includes(e.target) && e.target.value) check(e.target); });
form.addEventListener('change', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#f-hp').value) return; // honeypot: bara robotar fyller i det dolda fältet
  let first = null;
  fields.forEach((f) => { if (!check(f) && !first) first = f; });
  if (first) {
    status.className = 'status bad';
    status.textContent = 'Kontrollera de markerade fälten.';
    first.focus();
    return;
  }
  /* KOPPLING: här ska förfrågan skickas till e-posttjänsten.
     Tills dess visas ett ärligt besked och ingenting skickas. */
  status.className = 'status info';
  status.textContent = 'Inget skickades. Formuläret är inte kopplat ännu i den här demon. Ring 070-174 06 33 eller mejla kontakt@penselverket.example så bokar vi hembesöket.';
});

/* Årtal i sidfoten */
$('#year').textContent = new Date().getFullYear();
