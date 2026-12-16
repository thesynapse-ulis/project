const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
header.classList.add('menu-ready');
const menuIcon = menuToggle.querySelector('use');
const nav = document.querySelector('#main-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setMenu(open) {
  header.classList.toggle('nav-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Đóng điều hướng' : 'Mở điều hướng');
  menuIcon.setAttribute('href', open ? '#close' : '#menu');
}

menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('nav-open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (header.classList.contains('nav-open') && !header.contains(event.target)) setMenu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('nav-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

let expandedHeaderHeight = header.offsetHeight;
let headerTransitionTimer;

function updateCompactHeader() {
  const scrollPosition = window.scrollY;
  const isCompact = header.classList.contains('is-compact');
  const compact = isCompact
    ? scrollPosition > expandedHeaderHeight - 40
    : scrollPosition > expandedHeaderHeight;

  if (compact === isCompact) return;

  window.clearTimeout(headerTransitionTimer);
  header.classList.add('is-nav-transitioning');
  setMenu(false);
  header.classList.toggle('is-compact', compact);
  headerTransitionTimer = window.setTimeout(() => {
    header.classList.remove('is-nav-transitioning');
  }, reduceMotion ? 0 : 380);
}

window.addEventListener('scroll', updateCompactHeader, { passive: true });
window.addEventListener('resize', () => {
  if (!header.classList.contains('is-compact')) expandedHeaderHeight = header.offsetHeight;
  updateCompactHeader();
});
updateCompactHeader();

const mapLayers = document.querySelectorAll('[data-map-layer]');
if (mapLayers.length) {
  document.querySelectorAll('[data-map-view]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedView = button.dataset.mapView;

      mapLayers.forEach((layer) => {
        layer.classList.toggle('is-active', layer.dataset.mapLayer === selectedView);
      });

      document.querySelectorAll('[data-map-view]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
    });
  });
}

const aboutStage = document.querySelector('.about-stage');
if (aboutStage && 'ResizeObserver' in window) {
  const aboutBaseWidth = 960;
  const aboutBaseHeight = 467;
  const updateAboutScale = ([entry]) => {
    const scale = Math.min(1.7, entry.contentRect.width / aboutBaseWidth);
    aboutStage.style.setProperty('--about-scale', String(scale));
    aboutStage.style.setProperty('--about-stage-height', `${aboutBaseHeight * scale}px`);
  };

  new ResizeObserver(updateAboutScale).observe(aboutStage);
}

document.querySelector('.back-to-top')?.addEventListener('click', (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#dau-trang');
});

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

const featureGrid = document.querySelector('.feature-grid');
const featureDemoPanel = featureGrid.querySelector('.feature-demo-panel');
const featureDemoFrame = featureDemoPanel.querySelector('.feature-demo-frame');
const featureDemoTitle = featureDemoPanel.querySelector('#feature-demo-title');
const featureDemoClose = featureDemoPanel.querySelector('.feature-demo-close');
let featureDemoTrigger;
let isFeatureDemoClosing = false;

function positionFeatureDemoAtViewportFifth() {
  const panelTop = featureDemoPanel.getBoundingClientRect().top;
  const targetTop = window.innerHeight * .2;
  const nextScrollTop = Math.max(0, window.scrollY + panelTop - targetTop);

  if (Math.abs(panelTop - targetTop) > 2) {
    window.scrollTo({ top: nextScrollTop, behavior: 'auto' });
  }
}

function scheduleFeatureDemoPosition() {
  requestAnimationFrame(() => {
    requestAnimationFrame(positionFeatureDemoAtViewportFifth);
  });
}

function finishFeatureDemoClose() {
  featureDemoPanel.classList.remove('is-opening', 'is-closing');
  featureGrid.classList.remove('is-previewing');
  featureGrid.querySelector('.feature-item.is-selected')?.classList.remove('is-selected', 'is-opening', 'is-closing');
  featureGrid.querySelectorAll('[data-feature]').forEach((button) => button.setAttribute('aria-expanded', 'false'));
  featureDemoPanel.hidden = true;
  featureDemoFrame.removeAttribute('src');
  isFeatureDemoClosing = false;
  featureDemoTrigger?.focus({ preventScroll: true });
}

function closeFeatureDemo() {
  if (featureDemoPanel.hidden || isFeatureDemoClosing) return;

  featureDemoPanel.classList.remove('is-opening');
  featureGrid.querySelector('.feature-item.is-selected')?.classList.remove('is-opening');

  if (reduceMotion) {
    finishFeatureDemoClose();
    return;
  }

  isFeatureDemoClosing = true;
  featureDemoPanel.classList.add('is-closing');
  featureGrid.querySelector('.feature-item.is-selected')?.classList.add('is-closing');
  window.setTimeout(finishFeatureDemoClose, 320);
}

featureGrid.querySelectorAll('[data-feature]').forEach((button) => {
  button.setAttribute('aria-controls', 'feature-demo-panel');
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    if (isFeatureDemoClosing) return;

    if (!featureDemoPanel.hidden && featureDemoTrigger === button) {
      closeFeatureDemo();
      return;
    }

    featureDemoPanel.classList.remove('is-opening', 'is-closing');
    featureGrid.querySelector('.feature-item.is-selected')?.classList.remove('is-selected', 'is-opening', 'is-closing');
    featureGrid.querySelectorAll('[data-feature]').forEach((item) => item.setAttribute('aria-expanded', 'false'));

    featureDemoTrigger = button;
    const selectedFeatureItem = button.closest('.feature-item');
    selectedFeatureItem.classList.add('is-selected');
    button.setAttribute('aria-expanded', 'true');
    featureDemoTitle.textContent = `Dùng thử · ${button.closest('.feature-item').querySelector('.module').textContent}`;
    featureDemoFrame.src = `./section.html?embed=1#${button.dataset.feature}`;
    featureDemoPanel.hidden = false;
    featureGrid.classList.add('is-previewing');
    scheduleFeatureDemoPosition();
    requestAnimationFrame(() => {
      featureDemoPanel.classList.add('is-opening');
      selectedFeatureItem.classList.add('is-opening');
    });
    featureDemoClose.focus({ preventScroll: true });
  });
});

featureDemoClose.addEventListener('click', closeFeatureDemo);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !featureDemoPanel.hidden) closeFeatureDemo();
});

const chatbotWidget = document.querySelector('.chatbot-widget');
const chatbotToggle = chatbotWidget.querySelector('.chatbot-toggle');
const chatbotClose = chatbotWidget.querySelector('.chatbot-close');
const chatbotMessages = chatbotWidget.querySelector('.chatbot-messages');
const assistantSection = document.querySelector('.assistant-section');
const assistantMessages = assistantSection.querySelector('.assistant-chat-body');
const assistantForm = assistantSection.querySelector('.assistant-chat-form');
const assistantInput = assistantForm.querySelector('input');
let chatbotCloseTimer;

function setChatbotOpen(open) {
  window.clearTimeout(chatbotCloseTimer);
  chatbotToggle.setAttribute('aria-expanded', String(open));
  chatbotToggle.querySelector('span').textContent = open ? 'Thu gọn trợ lý' : 'Hỏi LINGUAMATE-AI';

  if (open) {
    chatbotWidget.classList.remove('is-closing');
    chatbotWidget.classList.add('is-open');
    return;
  }

  chatbotWidget.classList.remove('is-open');
  if (reduceMotion) return;

  chatbotWidget.classList.add('is-closing');
  chatbotCloseTimer = window.setTimeout(() => {
    chatbotWidget.classList.remove('is-closing');
  }, 260);
}

function addChatbotMessage(message, type) {
  const item = document.createElement('p');
  item.className = `chatbot-message ${type}`;
  item.textContent = message;
  chatbotMessages.append(item);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function addChatbotExperienceLink(feature) {
  const link = document.createElement('button');
  link.className = 'chatbot-experience-link';
  link.type = 'button';
  link.textContent = 'Bấm vào đây để trải nghiệm';
  link.addEventListener('click', () => highlightFeatureFromChatbot(feature));
  chatbotMessages.append(link);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function addAssistantMessage(message, type) {
  const item = document.createElement('p');
  item.className = `assistant-bubble ${type}`;
  item.textContent = message;
  assistantMessages.append(item);
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

function addAssistantExperienceLink(feature) {
  const link = document.createElement('button');
  link.className = 'assistant-experience-link';
  link.type = 'button';
  link.textContent = 'Bấm vào đây để trải nghiệm';
  link.addEventListener('click', () => highlightFeatureFromChatbot(feature));
  assistantMessages.append(link);
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
}

assistantSection.querySelectorAll('[data-assistant-answer]').forEach((question) => {
  question.addEventListener('click', () => {
    addAssistantMessage(question.textContent, 'user');
    addAssistantMessage(question.dataset.assistantAnswer, 'bot');
    if (question.dataset.featureTarget) addAssistantExperienceLink(question.dataset.featureTarget);
  });
});

assistantForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = assistantInput.value.trim();
  if (!question) return;

  addAssistantMessage(question, 'user');
  addAssistantMessage('Cảm ơn bạn đã đặt câu hỏi. Nhóm dự án đang hoàn thiện trợ lý theo bộ hướng dẫn; trước mắt bạn có thể chọn các câu hỏi gợi ý để xem thông tin nhanh.', 'bot');
  assistantInput.value = '';
});


function highlightFeatureFromChatbot(feature) {
  const target = featureGrid.querySelector(`[data-feature="${feature}"]`)?.closest('.feature-item');
  if (!target) return;

  setChatbotOpen(false);

  const scrollToFeature = () => {
    target.classList.remove('is-chatbot-highlight');
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    window.setTimeout(() => target.classList.add('is-chatbot-highlight'), reduceMotion ? 0 : 550);
    window.setTimeout(() => target.classList.remove('is-chatbot-highlight'), reduceMotion ? 0 : 4_350);
  };

  if (!featureDemoPanel.hidden) {
    closeFeatureDemo();
    window.setTimeout(scrollToFeature, reduceMotion ? 0 : 320);
    return;
  }

  scrollToFeature();
}

chatbotToggle.addEventListener('click', () => setChatbotOpen(!chatbotWidget.classList.contains('is-open')));
chatbotClose.addEventListener('click', () => setChatbotOpen(false));
chatbotWidget.querySelectorAll('[data-chatbot-answer]').forEach((question) => {
  question.addEventListener('click', () => {
    addChatbotMessage(question.textContent, 'user');
    addChatbotMessage(question.dataset.chatbotAnswer, 'bot');
    if (question.dataset.featureTarget) addChatbotExperienceLink(question.dataset.featureTarget);
  });
});

if ('IntersectionObserver' in window) {
  const floatingChatObserver = new IntersectionObserver(([entry]) => {
    const isInAssistantArea = entry.isIntersecting || entry.boundingClientRect.top < 0;
    chatbotWidget.classList.toggle('is-page-assistant-active', isInAssistantArea);
    if (isInAssistantArea) setChatbotOpen(false);
  }, { threshold: 0 });
  floatingChatObserver.observe(assistantSection);
}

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