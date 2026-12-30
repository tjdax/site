(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const menu = header.querySelector('.menu-toggle');
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');

  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!expanded())));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded()) {
      closeMenu();
      menu.focus();
    }
  });
  root.classList.add('menu-ready');

  document.addEventListener('tjdax:theme', closeMenu);
})();
