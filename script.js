document.getElementById('loginBtn').addEventListener('click', function() {
  var formContainer = document.getElementById('log-in');
  formContainer.style.display = formContainer.style.display === 'block' ? 'none' : 'block';
});

function validateForm() {
  const usernameEl = document.getElementById('username');
  const passwordEl = document.getElementById('password');
  const usernameError = document.getElementById('usernameError');
  const passwordError = document.getElementById('passwordError');

  if (usernameError) usernameError.innerText = '';
  if (passwordError) passwordError.innerText = '';

  const username = usernameEl ? usernameEl.value.trim() : '';
  const password = passwordEl ? passwordEl.value : '';
  let valid = true;

  if (!username) {
    if (usernameError) usernameError.innerText = 'Username is required.';
    valid = false;
  }
  if (!password) {
    if (passwordError) passwordError.innerText = 'Password is required.';
    valid = false;
  }

  if (valid) {
    const loginForm = document.getElementById('loginFormContainer');
    if (loginForm) { loginForm.hidden = true; loginForm.style.display = 'none'; }
  }
  return valid;
}

// keep backward-compatible name used in HTML
function validateLoginForm() { return validateForm(); }

function validateRegistrationForm() {
  const emailEl = document.getElementById('regEmail');
  const usernameEl = document.getElementById('regUsername');
  const bdayEl = document.getElementById('regBday');
  const passwordEl = document.getElementById('regPassword');
  const confirmEl = document.getElementById('confirmPassword');

  const email = emailEl ? emailEl.value.trim() : '';
  const username = usernameEl ? usernameEl.value.trim() : '';
  const bday = bdayEl ? bdayEl.value.trim() : '';
  const password = passwordEl ? passwordEl.value : '';
  const confirmPassword = confirmEl ? confirmEl.value : '';

  const emailError = document.getElementById('emailError');
  const userError = document.getElementById('regUsernameError');
  const passError = document.getElementById('regPasswordError');
  const confirmError = document.getElementById('confirmPasswordError');

  if (emailError) emailError.innerText = '';
  if (userError) userError.innerText = '';
  if (passError) passError.innerText = '';
  if (confirmError) confirmError.innerText = '';

  let isValid = true;
  if (!email || !email.includes('@')) {
    if (emailError) emailError.innerText = 'Please enter a valid email.';
    isValid = false;
  }
  if (!username || username.length < 2) {
    if (userError) userError.innerText = 'Please enter a username.';
    isValid = false;
  }
  // simple birthday pattern (dd/mm/yyyy or similar)
  if (bday && !/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(bday)) {
    isValid = false;
  }
  if (!password || password.length < 6) {
    if (passError) passError.innerText = 'Password must be ≥ 6 characters.';
    isValid = false;
  }
  if (password !== confirmPassword) {
    if (confirmError) confirmError.innerText = 'Passwords do not match.';
    isValid = false;
  }

  if (isValid) {
    // simulate successful registration UX: switch to login panel and focus username
    showLoginForm();
    const loginUser = document.getElementById('username');
    if (loginUser) loginUser.focus();

    // show a short, accessible success toast inside #log-in
    const root = document.getElementById('log-in');
    if (root) {
      const toast = document.createElement('div');
      toast.className = 'reg-success-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.textContent = 'Registration successful — please sign in.';
      Object.assign(toast.style, {
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        background: 'rgba(17,85,34,0.95)',
        color: '#fff',
        padding: '8px 12px',
        borderRadius: '8px',
        zIndex: 1300,
        opacity: '0',
        transition: 'opacity 220ms ease'
      });
      root.appendChild(toast);
      requestAnimationFrame(() => (toast.style.opacity = '1'));
      setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 260); }, 2000);
    }
  }

  // prevent default submission on this static demo; navigation handled by UI
  return false;
}

function showLoginForm() {
  const logIn = document.getElementById('log-in');
  const login = document.getElementById('loginFormContainer');
  const reg = document.getElementById('registrationFormContainer');
  const signupBtn = document.getElementById('signupBtn');
  // ensure registration panel is a direct child (prevents it being hidden by ancestor)
  if (reg && logIn && reg.parentElement !== logIn) logIn.appendChild(reg);

  if (login) {
    login.hidden = false;
    login.style.display = 'block';
    // focus the first focusable control in the login panel
    login.querySelector('input, button')?.focus();
  }

  if (reg) {
    reg.hidden = true;
    reg.style.display = 'none';
    reg.setAttribute('aria-hidden', 'true');
    reg.setAttribute('aria-modal', 'false');
    reg.style.zIndex = '';
  }

  if (signupBtn) signupBtn.setAttribute('aria-expanded', 'false');
  // reflect state on root for CSS hooks
  if (logIn) logIn.classList.remove('auth--show-reg');
  if (logIn) logIn.classList.add('auth--show-login');
}

function showRegistrationForm() {
  const logIn = document.getElementById('log-in');
  const login = document.getElementById('loginFormContainer');
  const reg = document.getElementById('registrationFormContainer');
  const signupBtn = document.getElementById('signupBtn');

  // ensure reg is not nested inside the login panel (so it can be shown independently)
  if (reg && logIn && reg.parentElement !== logIn) logIn.appendChild(reg);

  if (login) {
    login.hidden = true;
    login.style.display = 'none';
  }

  if (reg) {
    reg.hidden = false;
    reg.style.display = 'block';
    reg.setAttribute('aria-hidden', 'false');
    reg.setAttribute('aria-modal', 'true');
    reg.style.zIndex = '1200';
    // accessibility: move focus to first field in the registration form
    const first = reg.querySelector('input, button, a');
    if (first) first.focus();
  }

  if (signupBtn) signupBtn.setAttribute('aria-expanded', 'true');
  if (logIn) logIn.classList.add('auth--show-reg');
  if (logIn) logIn.classList.remove('auth--show-login');
}

// runtime safety + responsive helpers: ensure registration panel is a child of #log-in and adapt to viewport height
function debounce(fn, wait = 120) {
  let t = null;
  return function(...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}

function adjustLoginForViewport() {
  const logIn = document.getElementById('log-in');
  const reg = document.getElementById('registrationFormContainer');
  const login = document.getElementById('loginFormContainer');
  if (reg && logIn && reg.parentElement !== logIn) logIn.appendChild(reg);

  // add a class when viewport height is small so CSS can respond
  const short = window.innerHeight < 700;
  if (logIn) logIn.classList.toggle('short-vh', short);

  // ensure visibility defaults
  if (login) { login.hidden = false; login.style.display = 'block'; }
  if (reg) { reg.hidden = true; reg.style.display = 'none'; }
}

document.addEventListener('DOMContentLoaded', () => {
  adjustLoginForViewport();
  // re-evaluate on resize / orientation change
  const onResize = debounce(() => adjustLoginForViewport(), 140);
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // close registration on Escape and restore focus
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const reg = document.getElementById('registrationFormContainer');
      if (reg && !reg.hidden) {
        showLoginForm();
        document.getElementById('signupBtn')?.focus();
      }
    }
  });

  // click-outside: clicking the #log-in background (outside the panels) closes the reg panel
  const root = document.getElementById('log-in');
  if (root) {
    root.addEventListener('click', (ev) => {
      const reg = document.getElementById('registrationFormContainer');
      const login = document.getElementById('loginFormContainer');
      const signupBtn = document.getElementById('signupBtn');
      if (!reg || reg.hidden) return;
      // if click target is inside the registration panel, ignore
      if (reg.contains(ev.target)) return;
      // if click target is the signup button, ignore
      if (signupBtn && signupBtn.contains(ev.target)) return;
      // otherwise close
      showLoginForm();
    });
  }
});




let currentIndex = 0;
const images = document.querySelectorAll('.carousel-image');
const texts = document.querySelectorAll('.carousel-text'); 

images.forEach((img, index) => {
    img.style.display = index === 0 ? 'block' : 'none';
});
texts.forEach((text, index) => {
    text.style.display = index === 0 ? 'block' : 'none';
});

function changeImage(direction) {
    images[currentIndex].style.display = 'none';
    texts[currentIndex].style.display = 'none';
    
    currentIndex = (currentIndex + direction + images.length) % images.length;

    // Show the new image and its corresponding text
    images[currentIndex].style.display = 'block';
    texts[currentIndex].style.display = 'block';
}

const sections = document.querySelectorAll('section');


function showSection(sectionId) {
    sections.forEach((section) => {
        section.style.display = 'none';
    });
    document.getElementById(sectionId).style.display = 'block';
}

document.querySelector('a[href="#home"]').addEventListener('click', () => showSection('home'));
document.querySelector('a[href="#about"]').addEventListener('click', () => showSection('about'));
document.querySelector('a[href="#menu"]').addEventListener('click', () => showSection('menu'));
document.querySelector('a[href="#pages"]').addEventListener('click', () => showSection('pages'));
document.querySelector('a[href="#contact"]').addEventListener('click', () => showSection('contact'));

//navigation background when active
const navLinks = document.querySelectorAll('nav ul li a');
const navMenu = document.querySelector('nav ul');
const hamburger = document.getElementById('hamburger-menu');

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    // update active styling
    navLinks.forEach(nav => nav.classList.remove('active'));
    link.classList.add('active');

    // close mobile menu when a link is clicked (keeps desktop unaffected)
    if (navMenu && navMenu.classList.contains('active')) {
      navMenu.classList.remove('active');
    }

    // sync hamburger button state/aria
    if (hamburger) {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
});

// hamburger menu (toggle + aria) 
if (hamburger && navMenu) {
  hamburger.addEventListener('click', function () {
    navMenu.classList.toggle('active');
    const isOpen = navMenu.classList.contains('active');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
}

// try
const navbar = document.querySelector('nav');

if (navbar){}
  window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
          navbar.classList.add('scrolled'); 
      } else {
          navbar.classList.remove('scrolled'); 
      }
  });







