{
  const $ = id => document.getElementById(id);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // En-tête : transparent sur la vidéo, vert ensuite
  const entete = $('entete'), nav = $('nav'), menu = $('menu');
  const teinte = () => entete.classList.toggle('plein', scrollY > 40 || nav.classList.contains('ouvert'));
  const ouvrirMenu = oui => {
    nav.classList.toggle('ouvert', oui);
    menu.setAttribute('aria-expanded', oui);
    menu.textContent = oui ? 'Fermer' : 'Menu';
    teinte();
  };
  addEventListener('scroll', teinte, { passive: true });
  menu.addEventListener('click', () => ouvrirMenu(!nav.classList.contains('ouvert')));
  nav.addEventListener('click', e => e.target.closest('a') && ouvrirMenu(false));
  addEventListener('keydown', e => e.key === 'Escape' && ouvrirMenu(false));
  teinte();

  // Vidéo : bouton arrêter / relancer
  const film = $('film'), pause = $('pause');
  const etat = () => {
    pause.classList.toggle('arret', film.paused);
    pause.setAttribute('aria-label', film.paused ? 'Lancer la vidéo' : 'Arrêter la vidéo');
  };
  film.addEventListener('play', etat);
  film.addEventListener('pause', etat);
  pause.addEventListener('click', () => film.paused ? film.play().catch(() => {}) : film.pause());
  if (calme) { film.autoplay = false; film.pause(); }
  etat();

  // Les cinq fenêtres : elles s'ouvrent à tour de rôle, jusqu'à ce que le visiteur en choisisse une
  const zone = $('fenetres'), fenetres = [...zone.children];
  let active = 0, visible = false, survol = false, choisi = calme;
  const ouvrir = n => {
    active = n;
    fenetres.forEach((f, i) => {
      f.classList.toggle('ouverte', i === n);
      f.querySelector('button').setAttribute('aria-expanded', i === n);
    });
  };
  fenetres.forEach((f, i) => f.addEventListener('click', () => { choisi = true; ouvrir(i); }));
  zone.addEventListener('focusin', () => { choisi = true; });
  zone.addEventListener('pointerenter', () => { survol = true; });
  zone.addEventListener('pointerleave', () => { survol = false; });
  const oeil = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .4 });
  oeil.observe(zone);
  // Sur téléphone, pas de défilement automatique : la page bougerait sous le doigt
  const large = matchMedia('(min-width: 861px)');
  setInterval(() => {
    if (visible && large.matches && !survol && !choisi && !document.hidden) ouvrir((active + 1) % fenetres.length);
  }, 4500);

  // Formulaire : prépare un e-mail dans la messagerie du visiteur (aucun serveur nécessaire)
  const form = $('formulaire'), retour = $('retour');
  const champs = ['nom', 'telephone', 'besoin', 'message'];
  const garder = f => { try { return f(sessionStorage); } catch { return null; } };
  const brouillon = JSON.parse(garder(s => s.getItem('cg-brouillon')) || '{}');
  champs.forEach(c => { if (brouillon[c]) $(c).value = brouillon[c]; });
  form.addEventListener('input', () => garder(s =>
    s.setItem('cg-brouillon', JSON.stringify(Object.fromEntries(champs.map(c => [c, $(c).value]))))));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const [nom, tel, besoin, message] = champs.map(c => $(c).value.trim());
    const corps = `${message}\n\n${nom}\n${tel}`;
    location.href = `mailto:cgconcept06@gmail.com?subject=${encodeURIComponent(`${besoin} : ${nom}`)}&body=${encodeURIComponent(corps)}`;
    retour.textContent = 'Votre messagerie doit s’ouvrir avec le message prêt à envoyer. Sinon, écrivez à cgconcept06@gmail.com ou appelez le 06 50 10 67 68.';
  });
}
