const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
header.classList.add('menu-ready');
const menuIcon = menuToggle.querySelector('use');
const nav = document.querySelector('#main-nav');

function setMenu(open) {
  header.classList.toggle('nav-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Đóng điều hướng' : 'Mở điều hướng');
  menuIcon.setAttribute('href', open ? '#close' : '#menu');
}

menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('nav-open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('nav-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll('#noi-dung > *, .site-footer');

const feedbackTrack = document.querySelector('.feedback-grid');
if (feedbackTrack && !reduceMotion) {
  [...feedbackTrack.children].forEach((card) => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    feedbackTrack.append(copy);
  });
}

if (!reduceMotion && 'IntersectionObserver' in window) {
  revealTargets.forEach((target) => target.classList.add('reveal-on-scroll'));

  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  revealTargets.forEach((target) => revealOnScroll.observe(target));
}

const statNumbers = document.querySelectorAll('.stat-number[data-target]');

function formatStatNumber(value) {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
}

function setStatNumber(element, value) {
  const numberNode = element.firstChild;
  numberNode.nodeValue = formatStatNumber(value);
}

function animateStatNumber(element) {
  const targetValue = Number(element.dataset.target);
  const duration = 1600;
  let startTime;

  function update(timestamp) {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);

    setStatNumber(element, targetValue * progress);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      setStatNumber(element, targetValue);
    }
  }

  requestAnimationFrame(update);
}

if (reduceMotion || !('IntersectionObserver' in window)) {
  statNumbers.forEach((number) => setStatNumber(number, Number(number.dataset.target)));
} else {
  const statObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.querySelectorAll('.stat-number[data-target]').forEach(animateStatNumber);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  document.querySelectorAll('.survey-grid').forEach((grid) => statObserver.observe(grid));
}

const video = document.querySelector('#demo-video');
const playButton = document.querySelector('.video-play');
playButton.hidden = false;
playButton.addEventListener('click', () => {
  playButton.hidden = true;
  video.play().then(() => video.focus({ preventScroll: true })).catch(() => { playButton.hidden = false; });
});
video.addEventListener('play', () => { playButton.hidden = true; });
video.addEventListener('ended', () => { playButton.hidden = false; });
video.addEventListener('error', () => { playButton.hidden = true; });

const featureDemoModal = document.querySelector('.feature-demo-modal');
const featureDemoFrame = document.querySelector('.feature-demo-frame');
const featureDemoClose = document.querySelector('.feature-demo-close');
let featureDemoTrigger;

function closeFeatureDemo() {
  if (!featureDemoModal.open) return;
  featureDemoModal.close();
  featureDemoFrame.removeAttribute('src');
  featureDemoTrigger?.focus();
}

document.querySelectorAll('[data-feature]').forEach((button) => {
  button.addEventListener('click', () => {
    featureDemoTrigger = button;
    featureDemoFrame.src = `./section.html?embed=1#${button.dataset.feature}`;
    featureDemoModal.showModal();
    featureDemoClose.focus();
  });
});

featureDemoClose.addEventListener('click', closeFeatureDemo);
featureDemoModal.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeFeatureDemo();
});

const teamCarousel = document.querySelector('.team-carousel');
if (teamCarousel) {
  const members = [...teamCarousel.querySelectorAll('.team-member')];
  const teamViewport = teamCarousel.querySelector('.team-viewport');
  let activeMember = 0;
  let teamAutoplay;

  function visibleTeamMembers() {
    if (window.matchMedia('(max-width: 465px)').matches) return 1;
    if (window.matchMedia('(max-width: 840px)').matches) return 2;
    return 3;
  }

  function showTeamMember(index) {
    activeMember = (index + members.length) % members.length;
    const visible = visibleTeamMembers();
    const spacing = visible === 1 ? 0 : teamViewport.clientWidth * (visible === 2 ? 0.28 : 0.29);

    members.forEach((member, memberIndex) => {
      let position = memberIndex - activeMember;
      if (position > members.length / 2) position -= members.length;
      if (position < -members.length / 2) position += members.length;

      const isVisible = visible === 1 ? position === 0 : Math.abs(position) <= 1;
      const featured = position === 0;
      const scale = featured ? 1.14 : 0.88;

      member.hidden = false;
      member.style.transform = `translateX(calc(-50% + ${position * spacing}px)) scale(${scale})`;
      member.classList.toggle('is-active', isVisible);
      member.classList.toggle('is-featured', featured);
    });
  }

  function scheduleTeamAutoplay() {
    if (reduceMotion || teamAutoplay) return;
    teamAutoplay = window.setTimeout(() => {
      teamAutoplay = undefined;
      showTeamMember(activeMember + 1);
      scheduleTeamAutoplay();
    }, 2_500);
  }

  function stopTeamAutoplay() {
    window.clearTimeout(teamAutoplay);
    teamAutoplay = undefined;
  }

  window.addEventListener('resize', () => showTeamMember(activeMember));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopTeamAutoplay();
    } else {
      scheduleTeamAutoplay();
    }
  });

  showTeamMember(activeMember);
  scheduleTeamAutoplay();
}

const form = document.querySelector('.register-form');
const submit = form.querySelector('.submit');
const status = form.querySelector('.form-status');
const offered = form.elements.namedItem('offered');
const target = form.elements.namedItem('target');

function checkLanguages() {
  const sameLanguage = offered.value !== '' && offered.value === target.value;

  target.setCustomValidity(
    sameLanguage ? 'Bạn vui lòng chọn hai ngôn ngữ khác nhau.' : ''
  );
}

offered.addEventListener('change', checkLanguages);
target.addEventListener('change', checkLanguages);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  checkLanguages();

  if (!form.reportValidity()) return;

  form.reset();
  checkLanguages();

  status.classList.remove('error');
  status.textContent = 'Gửi đăng ký thành công!';
  status.hidden = false;
});

submit.disabled = false;
const fallingLeaves = document.querySelectorAll('.falling-leaves span');

fallingLeaves.forEach((leaf, index) => {
  const duration = 18 + Math.random() * 12;
  const left = ((index + 0.5) / fallingLeaves.length) * 100;

  leaf.style.left = `${left}%`;
  leaf.style.animationDuration = `${duration}s`;
  leaf.style.animationDelay = `${-Math.random() * duration}s`;
});

const activitySelect = document.querySelector('.register-form select[name="activity"]');
const tandemOptions = document.querySelector('#tandem-options');

const startHour = tandemOptions.querySelector('#start-hour');
const startMinute = tandemOptions.querySelector('#start-minute');
const endHour = tandemOptions.querySelector('#end-hour');
const endMinute = tandemOptions.querySelector('#end-minute');
const period = tandemOptions.querySelector('#meeting-period');

const startTime = tandemOptions.querySelector('[name="meeting_time"]');
const endTime = tandemOptions.querySelector('[name="meeting_end"]');
const selects = tandemOptions.querySelectorAll('select');

function fillOptions(select, first, last) {
  for (let number = first; number <= last; number += 1) {
    const value = String(number).padStart(2, '0');
    select.add(new Option(value, value));
  }
}

for (const select of tandemOptions.querySelectorAll('[data-hour]')) {
  fillOptions(select, 1, 12);
}

for (const select of tandemOptions.querySelectorAll('[data-minute]')) {
  fillOptions(select, 0, 59);
}

function to24Hour(hour, minute) {
  const hours = (Number(hour) % 12) + (period.value === 'pm' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${minute}`;
}

function updateMeetingRange() {
  const complete = !period.disabled &&
    [startHour, startMinute, endHour, endMinute, period]
      .every(select => select.value !== '');

  startTime.value = complete ? to24Hour(startHour.value, startMinute.value) : '';
  endTime.value = complete ? to24Hour(endHour.value, endMinute.value) : '';

  endMinute.setCustomValidity(
    complete && endTime.value <= startTime.value
      ? 'Giờ kết thúc phải sau giờ bắt đầu.'
      : ''
  );
}

function updateTandemOptions() {
  const show = ['tandem', 'both'].includes(activitySelect.value);
  tandemOptions.hidden = !show;

  for (const select of selects) {
    select.disabled = !show;
    select.required = show;
  }

  startTime.disabled = !show;
  endTime.disabled = !show;
  updateMeetingRange();
}

activitySelect.addEventListener('change', updateTandemOptions);
tandemOptions.addEventListener('change', updateMeetingRange);
activitySelect.form.addEventListener('reset', () => {
  setTimeout(updateTandemOptions, 0);
});

updateTandemOptions();