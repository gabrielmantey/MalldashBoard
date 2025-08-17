// ===== Helper Functions =====
function generateUserID() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 6; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function loadUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}

function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser')) || null;
}

// ===== DOM Elements =====
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showLoginBtn = document.getElementById('show-login');
const showRegisterBtn = document.getElementById('show-register');
const generatedIdEl = document.getElementById('generated-id');
const slides = document.querySelectorAll('.slide');

// ===== Form Toggle =====
function showForm(formToShow, formToHide, activeBtn, inactiveBtn) {
  formToHide.classList.add('hidden');
  formToShow.classList.remove('hidden');
  activeBtn.classList.add('active');
  inactiveBtn.classList.remove('active');
}

showLoginBtn.addEventListener('click', () => {
  showForm(loginForm, registerForm, showLoginBtn, showRegisterBtn);
});

showRegisterBtn.addEventListener('click', () => {
  showForm(registerForm, loginForm, showRegisterBtn, showLoginBtn);
});

// ===== Slideshow =====
let currentSlide = 0;
function nextSlide() {
  slides.forEach((slide, index) => {
    slide.classList.remove('active');
    if (index === currentSlide) slide.classList.add('active');
  });
  currentSlide = (currentSlide + 1) % slides.length;
}
nextSlide();
setInterval(nextSlide, 5000);

// ===== Register =====
registerForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('reg-name').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;
  const picInput = document.getElementById('reg-pic');

  if (!name || !password || !role) {
    alert('Please fill in all required fields.');
    return;
  }

  let profilePic = '';

  function saveUser() {
    let users = loadUsers();
    let id = generateUserID();

    // Ensure unique ID
    while (users.some(u => u.id === id)) {
      id = generateUserID();
    }

    const newUser = { id, name, password, role, profilePic };
    users.push(newUser);
    saveUsers(users);

    // Show generated ID permanently
    generatedIdEl.textContent = `✅ Your User ID: ${id} (Save it for login)`;
    generatedIdEl.classList.add('show');

    registerForm.reset();

    // Switch to login but keep ID visible
    showForm(loginForm, registerForm, showLoginBtn, showRegisterBtn);
  }

  if (picInput.files && picInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function () {
      profilePic = reader.result;
      saveUser();
    };
    reader.readAsDataURL(picInput.files[0]);
  } else {
    saveUser();
  }
});

// ===== Login =====
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const loginID = document.getElementById('login-id').value.trim().toUpperCase();
  const password = document.getElementById('login-password').value;

  const users = loadUsers();
  const user = users.find(u => u.id === loginID && u.password === password);

  if (!user) {
    alert('Invalid User ID or password.');
    return;
  }

  setCurrentUser(user);
  window.location.href = 'dashboard.html';
});