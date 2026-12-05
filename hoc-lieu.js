const header = document.querySelector('.site-header');
const menuButton = header.querySelector('.menu-toggle');
const menuIcon = menuButton.querySelector('use');

header.classList.add('menu-ready');

menuButton.addEventListener('click', () => {
  const open = header.classList.toggle('nav-open');

  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Đóng điều hướng' : 'Mở điều hướng');
  menuIcon.setAttribute('href', open ? '#close' : '#menu');
});

document.querySelectorAll('.falling-leaves span').forEach((leaf, index, leaves) => {
  const duration = 18 + Math.random() * 12;

  leaf.style.left = `${((index + 0.5) / leaves.length) * 100}%`;
  leaf.style.animationDuration = `${duration}s`;
  leaf.style.animationDelay = `${-Math.random() * duration}s`;
});