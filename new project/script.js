/* =====================================================
   PRABHA AGENCIES – SCRIPT.JS
   Admin Panel, Animations, Scroll, Parallax
   ===================================================== */

'use strict';

// ============================================================
// CONSTANTS & STATE
// ============================================================
const ADMIN_CREDENTIALS = { username: 'admin', password: 'admin123' };
const STORAGE_KEY = 'prabha_admin_projects';
let isAdminLoggedIn = false;
let adminProjects = [];

// ============================================================
// INIT ON DOM LOAD
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  loadAdminProjects();
  initScrollAnimations();
  initParallax();
  initNavbar();
  initHamburger();
  renderAdminProjects();
});

// ============================================================
// NAVBAR – SCROLL EFFECT
// ============================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const scrollTopBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
      scrollTopBtn.classList.add('visible');
    } else {
      navbar.classList.remove('scrolled');
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  // Active nav link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.remove('active-nav');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active-nav');
    });
  }, { passive: true });
}

// active nav link style
const style = document.createElement('style');
style.textContent = '.active-nav { color: #fff !important; background: rgba(255,255,255,0.10) !important; }';
document.head.appendChild(style);

// ============================================================
// HAMBURGER MENU
// ============================================================
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });
  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

// ============================================================
// SCROLL TO TOP
// ============================================================
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================
// SCROLL ANIMATIONS (Intersection Observer)
// ============================================================
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-up, .fade-left, .fade-right');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || (i * 80);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, parseFloat(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el, idx) => {
    // Stagger cards in grids
    if (el.closest('.services-grid') || el.closest('.projects-grid') || el.closest('.dealers-grid') || el.closest('.testimonials-grid')) {
      const siblings = [...el.closest('div').children];
      const pos = siblings.indexOf(el);
      el.dataset.delay = pos * 120;
    }
    observer.observe(el);
  });
}

// ============================================================
// PARALLAX EFFECT
// ============================================================
function initParallax() {
  const parallaxEls = document.querySelectorAll('.hero-parallax, .dealers-parallax, .contact-parallax');
  const handleParallax = () => {
    parallaxEls.forEach(el => {
      const parent = el.parentElement;
      const rect = parent.getBoundingClientRect();
      const scrolled = -rect.top * 0.35;
      el.style.transform = `translateY(${scrolled}px)`;
    });
  };
  window.addEventListener('scroll', handleParallax, { passive: true });
  handleParallax();
}

// ============================================================
// ADMIN LOGIN MODAL
// ============================================================
function openAdminLogin() {
  if (isAdminLoggedIn) {
    openAdminPanel();
    return;
  }
  document.getElementById('adminLoginModal').classList.add('open');
  document.getElementById('loginError').style.display = 'none';
  document.getElementById('adminLoginForm').reset();
  setTimeout(() => document.getElementById('adminUser').focus(), 100);
}

function closeAdminLogin() {
  document.getElementById('adminLoginModal').classList.remove('open');
}

function handleAdminLogin(e) {
  e.preventDefault();
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value;
  if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
    isAdminLoggedIn = true;
    closeAdminLogin();
    showToast('✅ Login successful! Welcome, Admin.', 'success');
    setTimeout(openAdminPanel, 400);
  } else {
    document.getElementById('loginError').style.display = 'block';
    document.getElementById('adminPass').value = '';
    document.getElementById('adminPass').focus();
  }
}

// ============================================================
// ADMIN PANEL MODAL
// ============================================================
function openAdminPanel() {
  switchTab('addProject');
  document.getElementById('adminPanelModal').classList.add('open');
}

function closeAdminPanel() {
  document.getElementById('adminPanelModal').classList.remove('open');
}

function adminLogout() {
  isAdminLoggedIn = false;
  closeAdminPanel();
  showToast('🚪 Logged out successfully.', 'success');
}

function switchTab(tab) {
  document.getElementById('addProjectPane').style.display = tab === 'addProject' ? 'block' : 'none';
  document.getElementById('manageProjectsPane').style.display = tab === 'manageProjects' ? 'block' : 'none';
  document.getElementById('tabAddProject').classList.toggle('active', tab === 'addProject');
  document.getElementById('tabManageProjects').classList.toggle('active', tab === 'manageProjects');
  if (tab === 'manageProjects') renderAdminManageList();
}

// ============================================================
// IMAGE UPLOAD
// ============================================================
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const preview = document.getElementById('imagePreview');
    const placeholder = document.getElementById('uploadPlaceholder');
    preview.src = e.target.result;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

// ============================================================
// ADD PROJECT
// ============================================================
function handleAddProject(e) {
  e.preventDefault();
  const title = document.getElementById('projTitle').value.trim();
  const desc = document.getElementById('projDesc').value.trim();
  const status = document.getElementById('projStatus').value;
  const tagsRaw = document.getElementById('projTags').value.trim();
  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
  const imagePreview = document.getElementById('imagePreview');
  const imageSrc = imagePreview.style.display !== 'none' && imagePreview.src
    ? imagePreview.src
    : 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80';

  const project = {
    id: Date.now(),
    title, desc, status, tags, image: imageSrc,
    addedAt: new Date().toLocaleDateString('en-IN')
  };

  adminProjects.push(project);
  saveAdminProjects();
  renderAdminProjects();
  showToast('✅ Project added to website successfully!', 'success');

  // Reset form
  document.getElementById('addProjectForm').reset();
  document.getElementById('imagePreview').style.display = 'none';
  document.getElementById('uploadPlaceholder').style.display = 'block';
  document.getElementById('imagePreview').src = '';
}

// ============================================================
// RENDER ADMIN PROJECTS (PUBLIC VIEW)
// ============================================================
function renderAdminProjects() {
  const grid = document.getElementById('adminProjectsGrid');
  const section = document.getElementById('adminProjectsSection');
  if (!grid) return;

  if (adminProjects.length === 0) {
    section.style.display = 'none';
    grid.innerHTML = '';
    return;
  }

  section.style.display = 'block';
  grid.innerHTML = adminProjects.map(proj => `
    <div class="project-card fade-up visible">
      <div class="project-img-wrap">
        <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.title)}" class="project-img"
          onerror="this.src='https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80'" />
        <div class="project-overlay">
          <span class="project-status-badge ${proj.status === 'completed' ? 'completed-badge' : 'ongoing-badge'}">
            ${proj.status === 'completed' ? '✅ Completed' : '🔨 In Progress'}
          </span>
        </div>
      </div>
      <div class="project-info">
        <h4 class="project-title">${escapeHtml(proj.title)}</h4>
        <p class="project-desc">${escapeHtml(proj.desc)}</p>
        <div class="project-tags">
          ${proj.tags.map(t => `<span class="ptag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

// ============================================================
// RENDER ADMIN MANAGE LIST (IN PANEL)
// ============================================================
function renderAdminManageList() {
  const list = document.getElementById('adminProjectsList');
  const noMsg = document.getElementById('noAdminProjects');
  if (!list) return;

  if (adminProjects.length === 0) {
    list.innerHTML = '';
    noMsg.style.display = 'block';
    return;
  }
  noMsg.style.display = 'none';
  list.innerHTML = adminProjects.map(proj => `
    <div class="admin-proj-item" id="adminItem_${proj.id}">
      <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.title)}" class="admin-proj-thumb"
        onerror="this.src='https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200&q=60'" />
      <div class="admin-proj-info">
        <div class="admin-proj-title">${escapeHtml(proj.title)}</div>
        <div class="admin-proj-desc">${escapeHtml(proj.desc)}</div>
        <div class="admin-proj-status" style="color:${proj.status === 'completed' ? '#16a34a' : '#d97706'};">
          ${proj.status === 'completed' ? '✅ Completed' : '🔨 Ongoing'}
        </div>
      </div>
      <button class="btn-delete" onclick="deleteAdminProject(${proj.id})">🗑️ Delete</button>
    </div>
  `).join('');
}

// ============================================================
// DELETE ADMIN PROJECT
// ============================================================
function deleteAdminProject(id) {
  adminProjects = adminProjects.filter(p => p.id !== id);
  saveAdminProjects();
  renderAdminProjects();
  renderAdminManageList();
  showToast('🗑️ Project removed.', 'success');
}

// ============================================================
// STORAGE
// ============================================================
function saveAdminProjects() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(adminProjects));
  } catch (e) { /* Storage full */ }
}

function loadAdminProjects() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) adminProjects = JSON.parse(stored);
  } catch (e) { adminProjects = []; }
}

// ============================================================
// MODALS – CLOSE ON OVERLAY CLICK
// ============================================================
function closeOnOverlay(event, modalId) {
  if (event.target.id === modalId) closeModal(modalId);
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ============================================================
// CONTACT FORM
// ============================================================
function submitContactForm(e) {
  e.preventDefault();
  showToast('📬 Message sent! We\'ll contact you soon.', 'success');
  e.target.reset();
}

// ============================================================
// QUOTE FORM
// ============================================================
function openQuoteForm() {
  document.getElementById('quoteModal').classList.add('open');
}
function submitQuote(e) {
  e.preventDefault();
  closeModal('quoteModal');
  showToast('📋 Quote request submitted! We\'ll get back to you.', 'success');
  e.target.reset();
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast show ' + type;
  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

// ============================================================
// UTILITY
// ============================================================
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ============================================================
// COUNTER ANIMATION FOR STATS
// ============================================================
function animateCounter(el, target, suffix = '') {
  let current = 0;
  const step = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current + suffix;
  }, 25);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const statNumbers = entry.target.querySelectorAll('.stat-number');
      const targets = [150, 10, 500];
      const suffixes = ['+', '+', '+'];
      const special = ['24/7'];
      statNumbers.forEach((el, i) => {
        if (i < 3) animateCounter(el, targets[i], suffixes[i]);
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);
