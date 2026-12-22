const githubUser = 'YangGang02';
const themeStorageKey = 'yanggang02-portfolio-theme';
const headerScrollThreshold = 60;
const backToTopThreshold = 300;
const revealThreshold = 0.2;

const page = document.documentElement;
const header = document.querySelector('.site-header');
const nav = document.querySelector('#site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const backToTop = document.querySelector('#back-top');

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
let themePreference = null;
try {
  const storedTheme = localStorage.getItem(themeStorageKey);
  if (storedTheme === 'light' || storedTheme === 'dark') themePreference = storedTheme;
} catch {
  // Storage may be blocked by the browser. Theme switching still works in this tab.
}

const renderTheme = () => {
  const isDark = themePreference === null ? systemTheme.matches : themePreference === 'dark';
  page.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeIcon.textContent = isDark ? '☀' : '☾';
};

themeToggle.addEventListener('click', () => {
  themePreference = page.dataset.theme === 'light' ? 'dark' : 'light';
  renderTheme();
  try {
    localStorage.setItem(themeStorageKey, themePreference);
  } catch {
    // Keep the current theme even if this browser cannot save it.
  }
});
systemTheme.addEventListener('change', renderTheme);
renderTheme();

const typedName = document.querySelector('#typed-name');
const typeName = () => {
  const name = typedName.textContent;
  const characters = Array.from(name);
  typedName.parentElement.dataset.text = name;
  typedName.textContent = '';

  let position = 0;
  const timer = window.setInterval(() => {
    typedName.textContent += characters[position];
    position += 1;
    if (position === characters.length) window.clearInterval(timer);
  }, 220);
};

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) typeName();

const renderMenu = (isOpen) => {
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
};

const closeMenu = () => {
  nav.classList.remove('active');
  renderMenu(false);
};

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('active');
  renderMenu(isOpen);
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (!nav.classList.contains('active')) return;

    const section = document.querySelector(link.hash);
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
    closeMenu();
  });
});

const desktopLayout = window.matchMedia('(min-width: 768px)');
desktopLayout.addEventListener('change', closeMenu);

const renderScrollPosition = () => {
  const { scrollY } = window;
  header.classList.toggle('is-scrolled', scrollY >= headerScrollThreshold);
  backToTop.hidden = scrollY < backToTopThreshold;
};

window.addEventListener('scroll', renderScrollPosition, { passive: true });
renderScrollPosition();

backToTop.addEventListener('click', () => {
  header.querySelector('.brand').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        target.classList.remove('is-pending');
        observer.unobserve(target);
      }
    });
  }, { threshold: revealThreshold });

  document.querySelectorAll('.reveal').forEach((section) => {
    section.classList.add('is-pending');
    observer.observe(section);
  });
}

const projects = document.querySelector('#projects-content');
const projectsStatus = document.querySelector('#projects-status');
const projectGrid = document.querySelector('#project-grid');
const projectFilters = document.querySelector('#project-filters');
const retryButton = document.querySelector('#retry-projects');
const projectState = { status: 'loading', repositories: [], rateLimited: false, language: '' };

const createFilterButtons = (repositories) => {
  const languages = Array.from(new Set(
    repositories.map(({ language }) => language).filter(Boolean),
  )).sort((first, second) => first.localeCompare(second));

  projectFilters.hidden = languages.length === 0;
  projectFilters.replaceChildren(...['', ...languages].map((language) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-button';
    button.dataset.language = language;
    button.textContent = language || '전체';
    return button;
  }));
};

const createProjectCard = ({ name, description, language, stargazers_count: stars }) => {
  const card = document.createElement('article');
  card.classList.add('project-card');

  // Use a template literal for the card structure and textContent for API values.
  card.innerHTML = `
    <h3><a></a></h3>
    <p></p>
    <div class="project-meta">
      <span data-language></span>
      <span data-stars></span>
    </div>
  `;
  const link = card.querySelector('a');
  link.href = `https://github.com/${githubUser}/${encodeURIComponent(name)}`;
  link.textContent = `${name} ↗`;
  card.querySelector('p').textContent = description || '저장소 설명이 없습니다.';
  card.querySelector('[data-language]').textContent = language || '언어 미지정';
  card.querySelector('[data-stars]').textContent = `별 ${stars ?? 0}개`;
  return card;
};

const renderProjects = () => {
  const { status, repositories, rateLimited, language } = projectState;
  const visibleRepositories = language
    ? repositories.filter((repository) => repository.language === language)
    : repositories;
  const statusMessages = {
    loading: '프로젝트를 불러오는 중…',
    success: `공개 저장소 ${visibleRepositories.length}개를 표시합니다.`,
    empty: '표시할 프로젝트가 없습니다.',
    error: rateLimited
      ? '프로젝트를 불러올 수 없습니다. GitHub 요청 한도에 도달했거나 요청이 제한되었습니다. 잠시 후 다시 시도해 주세요.'
      : '프로젝트를 불러올 수 없습니다.',
  };

  projects.setAttribute('aria-busy', String(status === 'loading'));
  projectsStatus.classList.toggle('visually-hidden', status === 'success');
  projectsStatus.textContent = statusMessages[status];
  retryButton.hidden = status !== 'error';
  projectFilters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  projectGrid.replaceChildren(...visibleRepositories.map(createProjectCard));
};

const loadProjects = async () => {
  Object.assign(projectState, { status: 'loading', repositories: [], rateLimited: false, language: '' });
  projectFilters.hidden = true;
  projectFilters.replaceChildren();
  renderProjects();

  try {
    const endpoint = `https://api.github.com/users/${githubUser}/repos`;
    const response = await fetch(endpoint);
    if (!response.ok) {
      projectState.rateLimited = response.status === 403;
      throw new Error(`GitHub HTTP ${response.status}`);
    }

    const repositories = await response.json();
    if (!Array.isArray(repositories)) throw new Error('Unexpected GitHub response');

    projectState.repositories = repositories;
    projectState.status = repositories.length ? 'success' : 'empty';
    createFilterButtons(repositories);
  } catch {
    projectState.status = 'error';
  } finally {
    renderProjects();
  }
};

projectFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button || button.dataset.language === projectState.language) return;

  projectState.language = button.dataset.language;
  renderProjects();
});

retryButton.addEventListener('click', loadProjects);
loadProjects();

const form = document.querySelector('#contact-form');
const fields = Array.from(form.querySelectorAll('input, textarea'));
const formStatus = document.querySelector('#form-status');
const submitButton = form.querySelector('button[type="submit"]');
const formEndpoint = form.dataset.formEndpoint;
const hasFormEndpoint = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(formEndpoint);

const renderFormStatus = (state, message) => {
  formStatus.dataset.state = state;
  formStatus.textContent = message;
};
const fieldErrors = new Map();
const requiredMessages = {
  name: '이름을 입력해 주세요.',
  email: '이메일을 입력해 주세요.',
  message: '메시지를 입력해 주세요.',
};

const validateField = (field) => {
  const value = field.value.trim();
  if (!value) return requiredMessages[field.name];
  if (field.name === 'name' && field.value !== value) {
    return '이름 앞뒤의 공백을 지워 주세요.';
  }
  if (field.type === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return '예시처럼 이메일 주소를 입력해 주세요. name@example.com';
  }
  return '';
};

const updateFieldError = (field) => {
  const error = validateField(field);
  fieldErrors.set(field, error);
  const message = document.querySelector(`#${field.id}-error`);
  message.textContent = error;
  message.hidden = !error;
  field.setAttribute('aria-invalid', String(Boolean(error)));
};

form.addEventListener('focusout', ({ target }) => {
  if (fields.includes(target)) updateFieldError(target);
});

form.addEventListener('input', ({ target }) => {
  if (!fields.includes(target)) return;
  renderFormStatus('', '');
  if (fieldErrors.has(target)) updateFieldError(target);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  renderFormStatus('', '');
  fields.forEach(updateFieldError);

  const firstInvalid = fields.find((field) => fieldErrors.get(field));
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  if (!hasFormEndpoint) {
    renderFormStatus('success', '입력 확인이 완료되었습니다. 이메일 전송은 아직 연결되지 않았습니다.');
    return;
  }

  const data = new FormData(form);
  submitButton.disabled = true;
  fields.forEach((field) => { field.readOnly = true; });
  renderFormStatus('sending', '문의를 보내는 중입니다…');

  try {
    const response = await fetch(formEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
    });
    if (!response.ok) throw new Error(`Formspree HTTP ${response.status}`);

    form.reset();
    fieldErrors.clear();
    renderFormStatus('success', '문의가 전송되었습니다.');
  } catch {
    renderFormStatus('error', '문의를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
  } finally {
    submitButton.disabled = false;
    fields.forEach((field) => { field.readOnly = false; });
  }
});
