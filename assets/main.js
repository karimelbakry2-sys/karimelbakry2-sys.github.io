const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;

$('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const bar = $('.bar'), menu = $('#menu');
const setMenu = open => { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
$('#nav').addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); } });

// One step is open at a time: beside the list on wide screens, under its own title on phones.
// Without JavaScript all seven stay visible.
const steps = $$('.steps > button');
const show = i => steps.forEach((b, n) => { b.setAttribute('aria-expanded', n === i); $('#step' + n).hidden = n !== i; });
steps.forEach((b, i) => b.addEventListener('click', () => {
  const y = b.getBoundingClientRect().top;
  show(i);
  scrollBy(0, b.getBoundingClientRect().top - y); // keep the tapped title in place when a step above it closes
}));
if (steps.length) show(0);

const form = $('#form');
if (form) {
  const check = el => {
    const bad = !el.value.trim();
    el.setAttribute('aria-invalid', bad); $('#e-' + el.name).hidden = !bad;
    return !bad;
  };
  const { name, msg } = form.elements;
  [name, msg].forEach(el => el.addEventListener('input', () => el.hasAttribute('aria-invalid') && check(el)));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = [name, msg].filter(el => !check(el));
    if (bad.length) return bad[0].focus();

    const { channel, target, greet, about } = form.dataset;
    const text = `${greet} ${name.value.trim()}.\n${about}: ${form.elements.topic.value}\n\n${msg.value.trim()}`;
    const enc = encodeURIComponent(text);
    const url = { whatsapp: `https://wa.me/${target}?text=${enc}`, email: `mailto:${target}?subject=${encodeURIComponent(form.elements.topic.value)}&body=${enc}`, instagram: `https://ig.me/m/${target}` }[channel];

    // Instagram cannot receive prefilled text, so the message is copied first.
    let copied = true;
    if (channel === 'instagram') { try { await navigator.clipboard.writeText(text); } catch { copied = false; } }

    const box = $('#result'), p = $('p', box), area = $('textarea', box), link = $('a', box);
    p.textContent = copied ? p.dataset.ok : p.dataset.copy;
    area.hidden = copied; area.value = text; link.href = url; box.hidden = false;
    if (!copied) return area.select();
    if (channel === 'email') location.href = url; else window.open(url, '_blank', 'noopener');
  });
}
