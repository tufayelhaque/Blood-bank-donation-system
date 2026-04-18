function checkAuth(requiredRole = null) {
  const user = getCurrentUser();
  
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
    window.location.href = 'index.html';
    return false;
  }

  return true;
}

function requireAdmin() {
  return checkAuth('admin');
}

function requireDonor() {
  const user = getCurrentUser();
  if (!user || !user.is_donor) {
    showToast('You must enable donor status first', 'error');
    window.location.href = 'home.html';
    return false;
  }
  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  
  if (isLoggedIn() && user) {
    updateUserDisplay(user);
  }
});

function updateUserDisplay(user) {
  const userMenuLink = document.getElementById('userMenuLink');
  if (userMenuLink) {
    userMenuLink.textContent = `👤 ${user.email.split('@')[0]}`;
  }

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.textContent = '🚪 Logout';
    loginBtn.onclick = (e) => {
      e.preventDefault();
      logout();
    };
  }
}

function getCurrentUser() {
  const str = localStorage.getItem('user');
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch (e) {
    console.error('user data error:', e);
    return null;
  }
}

function isLoggedIn() {
  return !!localStorage.getItem('token') && !!localStorage.getItem('user');
}

function getToken() {
  return localStorage.getItem('token');
}

/**
 * Logout and cleanup
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}

async function toggleDonorStatus(isDonor) {
  try {
    const res = await apiPut('/auth/toggle-donor', { is_donor: isDonor });
    
    if (res.success) {
      const user = getCurrentUser();
      user.is_donor = isDonor;
      localStorage.setItem('user', JSON.stringify(user));
      return true;
    } else {
      showToast(res.message || 'error toggling donor status', 'error');
      return false;
    }
  } catch (error) {
    console.error('toggle donor error:', error);
    showToast('error toggling donor status', 'error');
    return false;
  }
}

function logoutHandler() {
  logout();
}
