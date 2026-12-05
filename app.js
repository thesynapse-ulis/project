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

const video = document.querySelector('#demo-video');
const playButton = document.querySelector('.video-play');
playButton.hidden = false;
playButton.addEventListener('click', () => {
  video.play().then(() => video.focus({ preventScroll: true })).catch(() => {});
});
video.addEventListener('play', () => { playButton.hidden = true; });
video.addEventListener('ended', () => { playButton.hidden = false; });
video.addEventListener('error', () => { playButton.hidden = true; });

const form = document.querySelector('.register-form');
const submit = form.querySelector('.submit');
const status = form.querySelector('.form-status');
const offered = form.elements.offered;
const target = form.elements.target;
const serviceError = 'Chưa thể gửi biểu mẫu. Bạn vui lòng thử lại hoặc liên hệ Nhóm 110 qua email.';

function checkLanguages() {
  const sameLanguage = offered.value && offered.value === target.value;
  target.setCustomValidity(sameLanguage ? 'Bạn vui lòng chọn hai ngôn ngữ khác nhau.' : '');
}

offered.addEventListener('change', checkLanguages);
target.addEventListener('change', checkLanguages);
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  checkLanguages();
  if (!form.reportValidity() || submit.disabled) return;

  const fields = new FormData(form);
  const data = Object.fromEntries(fields);
  data.consent = fields.has('consent');
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  status.classList.remove('error');
  status.textContent = 'Đang gửi đăng ký…';
  status.hidden = false;

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const { message } = await response.json();
    status.classList.toggle('error', !response.ok);
    status.textContent = message || serviceError;
    if (response.ok) {
      form.reset();
      checkLanguages();
    }
  } catch {
    status.classList.add('error');
    status.textContent = serviceError;
  } finally {
    form.removeAttribute('aria-busy');
    submit.disabled = false;
  }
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