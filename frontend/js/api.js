// API base URL
const API_BASE = window.location.hostname === 'localhost' && window.location.port === ''
  ? 'http://localhost:5000/api'
  : 'http://localhost:5000/api';

async function apiGet(endpoint) {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      headers,
    });

    return await res.json();
  } catch (error) {
    console.error('GET error:', error);
    return { success: false, error: error.message };
  }
}

async function apiPost(endpoint, data) {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    return await res.json();
  } catch (error) {
    console.error('POST error:', error);
    return { success: false, error: error.message };
  }
}

async function apiPut(endpoint, data) {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });

    return await res.json();
  } catch (error) {
    console.error('PUT error:', error);
    return { success: false, error: error.message };
  }
}

async function apiDelete(endpoint) {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'DELETE',
      headers,
    });

    return await res.json();
  } catch (error) {
    console.error('DELETE error:', error);
    return { success: false, error: error.message };
  }
}

// UI helpers
function showToast(msg, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  
  const colors = {
    success: '#28a745',
    error: '#dc3545',
    info: '#17a2b8'
  };

  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${colors[type] || colors.info};
    color: white;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * Show modal dialog
 */
function showModal(title, content, buttons = []) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    max-width: 500px;
    width: 90%;
  `;

  const titleEl = document.createElement('h2');
  titleEl.textContent = title;
  titleEl.style.marginBottom = '15px';

  const contentEl = document.createElement('div');
  contentEl.innerHTML = content;
  contentEl.style.marginBottom = '20px';

  const buttonsContainer = document.createElement('div');
  buttonsContainer.style.display = 'flex';
  buttonsContainer.style.gap = '10px';
  buttonsContainer.style.justifyContent = 'flex-end';

  buttons.forEach(btn => {
    const button = document.createElement('button');
    button.textContent = btn.text;
    button.onclick = btn.onClick;
    button.style.cssText = `
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      background: ${btn.primary ? '#8B0000' : '#e0e0e0'};
      color: ${btn.primary ? 'white' : 'black'};
    `;
    buttonsContainer.appendChild(button);
  });

  modalContent.appendChild(titleEl);
  modalContent.appendChild(contentEl);
  if (buttons.length > 0) modalContent.appendChild(buttonsContainer);

  modal.appendChild(modalContent);
  modal.onclick = (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  };

  document.body.appendChild(modal);
  return modal;
}

// =========================================
// Formatting Utilities
// =========================================

/**
 * Format date to DD/MM/YYYY format
 */
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/**
 * Validate Bangladesh phone number (01XXXXXXXXX)
 */
function formatPhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('01')) {
    return cleaned;
  }
  return null;
}

/**
 * Get color for blood group
 */
function bloodGroupColor(group) {
  const colors = {
    'A+': '#FF6B6B',
    'A-': '#FF8C8C',
    'B+': '#8B0000',
    'B-': '#A52A2A',
    'AB+': '#DC143C',
    'AB-': '#B22222',
    'O+': '#FF0000',
    'O-': '#CC0000',
  };
  return colors[group] || '#999';
}

/**
 * Get status badge color
 */
function getStatusColor(status) {
  const colors = {
    'pending': '#FFC107',
    'fulfilled': '#28A745',
    'cancelled': '#DC3545',
    'normal': '#17A2B8',
    'urgent': '#FFC107',
    'critical': '#DC3545',
  };
  return colors[status] || '#999';
}

// =========================================
// Authentication Utilities
// =========================================

/**
 * Check if user is logged in
 */
function isLoggedIn() {
  return !!localStorage.getItem('token');
}

/**
 * Get logged-in user info from token
 */
function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Logout user
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

/**
 * Get all Bangladesh divisions
 */
function getBangladeshDivisions() {
  return [
    'Dhaka',
    'Chittagong',
    'Rajshahi',
    'Khulna',
    'Barisal',
    'Sylhet',
    'Rangpur',
    'Mymensingh',
  ];
}

/**
 * Get districts for a division
 */
function getDistricts(division) {
  const districts = {
    Dhaka: ['Dhaka', 'Gazipur', 'Narayanganj', 'Tangail'],
    Chittagong: ['Chittagong', "Cox's Bazar", 'Comilla', 'Feni'],
    Rajshahi: ['Rajshahi', 'Naogaon', 'Bogura', 'Pabna'],
    Khulna: ['Khulna', 'Jashore', 'Satkhira', 'Khustia'],
    Barisal: ['Barisal', 'Patuakhali', 'Pirojpur', 'Bhola'],
    Sylhet: ['Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'],
    Rangpur: ['Rangpur', 'Dinajpur', 'Kurigram', 'Thakurgaon'],
    Mymensingh: ['Mymensingh', 'Jamalpur', 'Sherpur', 'Netrokona'],
  };
  return districts[division] || [];
}

/**
 * Get all blood groups
 */
function getBloodGroups() {
  return ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
}

// =========================================
// Show loading spinner
// =========================================
function showSpinner() {
  const spinner = document.createElement('div');
  spinner.id = 'loading-spinner';
  spinner.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 50px;
    height: 50px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #8B0000;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    z-index: 10001;
  `;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      0% { transform: translate(-50%, -50%) rotate(0deg); }
      100% { transform: translate(-50%, -50%) rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(spinner);
}

function hideSpinner() {
  const spinner = document.getElementById('loading-spinner');
  if (spinner) spinner.remove();
}
