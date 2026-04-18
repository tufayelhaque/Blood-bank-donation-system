// admin dashboard module

let donorsData = [];
let requestsData = [];
let stockData = [];
let hospitalsData = [];
let currentPage = 1;
const itemsPerPage = 10;

let bloodGroupChart = null;
let donationTrendChart = null;
let requestsChart = null;

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      showToast('only admins can access this', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
      return;
    }
    console.log('Dashboard loaded');
  } catch (error) {
    console.error('Dashboard init error:', error);
  }
});

function checkAuthError(res) {
  if (res?.message?.toLowerCase?.().includes('unauthorized') ||
      res?.message?.toLowerCase?.().includes('not authorized') ||
      res?.message?.toLowerCase?.().includes('forbidden')) {
    logout();
    return true;
  }
  return false;
}

async function loadDashboardData() {
  try {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      showToast('only admins allowed', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
      return;
    }

    console.log('loading data...');
    
    const [donorsRes, requestsRes, stockRes, hospitalsRes] = await Promise.all([
      apiGet('/donors').catch(e => { console.error('donors error:', e); return { data: [], error: e }; }),
      apiGet('/requests').catch(e => { console.error('requests error:', e); return { data: [], error: e }; }),
      apiGet('/stock').catch(e => { console.error('stock error:', e); return { data: [], error: e }; }),
      apiGet('/hospitals').catch(e => { console.error('hospitals error:', e); return { data: [], error: e }; })
    ]);

    if (checkAuthError(donorsRes) || checkAuthError(requestsRes) || 
        checkAuthError(stockRes) || checkAuthError(hospitalsRes)) {
      showToast('session expired, login again', 'error');
      return;
    }

    donorsData = donorsRes?.data || [];
    requestsData = requestsRes?.data || [];
    stockData = stockRes?.data || [];
    hospitalsData = hospitalsRes?.data || [];

    console.log('data loaded:', { 
      donors: donorsData.length, 
      requests: requestsData.length,
      stock: stockData.length,
      hospitals: hospitalsData.length
    });

    updateSummaryCards();
    populateRecentRequests();
    populateDonorsTable();
    populateRequestsTable();
    populateStockCards();
    populateHospitalsTable();
    initializeCharts();
    
  } catch (error) {
    console.error('load error:', error);
    showToast('error loading data: ' + error.message, 'error');
  }
}

function updateSummaryCards() {
  try {
    const totalDonors = donorsData?.length || 0;
    console.log('Total Donors:', totalDonors, 'Data:', donorsData);
    animateValue('totalDonors', 0, totalDonors, 1000);
    
    const totalUnits = (stockData || []).reduce((sum, item) => {
      const units = parseInt(item.units_available) || 0;
      return sum + units;
    }, 0);
    console.log('Total Units:', totalUnits);
    animateValue('totalUnits', 0, totalUnits, 1000);
    
    // Pending Requests
    const pendingRequests = (requestsData || []).filter(r => r.status === 'pending').length;
    console.log('Pending Requests:', pendingRequests);
    animateValue('pendingRequests', 0, pendingRequests, 1000);
    
    // Total Hospitals
    const totalHospitalsCount = hospitalsData?.length || 0;
    console.log('Total Hospitals:', totalHospitalsCount);
    animateValue('totalHospitals', 0, totalHospitalsCount, 1000);
  } catch (error) {
    console.error('Error updating summary cards:', error);
  }
}

/**
 * Animate number counting for cards
 */
function animateValue(id, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    document.getElementById(id).textContent = value;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/**
 * Initialize Chart.js charts
 */
function initializeCharts() {
  // Destroy existing charts before creating new ones to avoid canvas reuse error
  if (bloodGroupChart) {
    bloodGroupChart.destroy();
    bloodGroupChart = null;
  }
  if (donationTrendChart) {
    donationTrendChart.destroy();
    donationTrendChart = null;
  }
  if (requestsChart) {
    requestsChart.destroy();
    requestsChart = null;
  }

  const ctx1 = document.getElementById('bloodGroupChart')?.getContext('2d');
  const ctx2 = document.getElementById('donationTrendChart')?.getContext('2d');
  const ctx3 = document.getElementById('requestsChart')?.getContext('2d');

  if (ctx1) {
    bloodGroupChart = new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: ['O+', 'O-', 'B+', 'B-', 'A+', 'A-', 'AB+', 'AB-'],
        datasets: [{
          data: getBloodGroupDistribution(),
          backgroundColor: [
            '#DC3545', '#C82333', '#FF6B6B', '#E74C3C',
            '#FFC107', '#FFB800', '#28A745', '#20C997'
          ],
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  if (ctx2) {
    donationTrendChart = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Donations',
          data: [12, 19, 8, 15],
          backgroundColor: '#8B0000',
          borderColor: '#8B0000',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: true }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  if (ctx3) {
    requestsChart = new Chart(ctx3, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Requests',
          data: [5, 8, 3, 12, 9, 6, 4],
          borderColor: '#8B0000',
          backgroundColor: 'rgba(139, 0, 0, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: true }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
}

/**
 * Get blood group distribution from donor data
 */
function getBloodGroupDistribution() {
  const groups = {};
  const allGroups = ['O+', 'O-', 'B+', 'B-', 'A+', 'A-', 'AB+', 'AB-'];
  
  allGroups.forEach(group => {
    groups[group] = donorsData.filter(d => d.blood_group === group).length;
  });
  
  return allGroups.map(group => groups[group] || 0);
}

/**
 * Populate recent requests table on dashboard
 */
function populateRecentRequests() {
  const tbody = document.getElementById('recentRequestsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  const recent = requestsData.slice(0, 5);
  
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #999;">No requests yet</td></tr>';
    return;
  }
  
  recent.forEach(request => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${request.patient_name || 'N/A'}</td>
      <td><span class="blood-badge">${request.blood_group || 'N/A'}</span></td>
      <td>${request.units_needed || 0}</td>
      <td>${request.hospital_name || 'N/A'}</td>
      <td><span class="badge ${getStatusClass(request.status)}">${request.urgency || 'normal'}</span></td>
      <td><span class="badge ${getStatusClass(request.status)}">${request.status || 'pending'}</span></td>
      <td>
        <button class="btn-small" onclick="updateRequestStatus(${request.id}, 'fulfilled')">Fulfill</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate donors table
 */
function populateDonorsTable() {
  const tbody = document.getElementById('donorsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  if (donorsData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">No donors registered</td></tr>';
    return;
  }
  
  donorsData.forEach(donor => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${donor.name || 'N/A'}</td>
      <td><span class="blood-badge">${donor.blood_group || 'N/A'}</span></td>
      <td>${donor.division || 'N/A'}</td>
      <td>${donor.phone || 'N/A'}</td>
      <td>${donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</td>
      <td>
        <button class="btn-small" onclick="viewDonor(${donor.id})">View</button>
        <button class="btn-small btn-delete" onclick="removeDonor(${donor.id})">Remove</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate requests table
 */
function populateRequestsTable() {
  const tbody = document.getElementById('requestsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  if (requestsData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #999;">No requests found</td></tr>';
    return;
  }
  
  requestsData.forEach(request => {
    const row = document.createElement('tr');
    const statusClass = getStatusClass(request.status);
    row.innerHTML = `
      <td>${request.patient_name || 'N/A'}</td>
      <td><span class="blood-badge">${request.blood_group || 'N/A'}</span></td>
      <td>${request.units_needed || 0}</td>
      <td><span class="urgency-badge urgency-${request.urgency_level || 'normal'}">${request.urgency_level || 'normal'}</span></td>
      <td>${request.hospital_name || 'N/A'}</td>
      <td><span class="badge ${statusClass}">${request.status || 'pending'}</span></td>
      <td>
        <select onchange="updateRequestStatus(${request.id}, this.value)" class="status-select">
          <option value="pending" ${request.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="fulfilled" ${request.status === 'fulfilled' ? 'selected' : ''}>Fulfilled</option>
          <option value="cancelled" ${request.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
      <td>
        <button class="btn-small btn-delete" onclick="removeRequest(${request.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Populate stock cards
 */
function populateStockCards() {
  const container = document.getElementById('stockCards');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (stockData.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; grid-column: 1/-1;">No blood stock data available</p>';
    return;
  }
  
  stockData.forEach(stock => {
    const statusClass = getStockStatus(stock.units_available);
    const card = document.createElement('div');
    card.className = 'stock-card';
    card.style.cssText = `
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #8B0000;
      text-align: center;
    `;
    card.innerHTML = `
      <div class="blood-badge" style="font-size: 1.5rem; display: inline-block; margin-bottom: 10px;">${stock.blood_group || 'N/A'}</div>
      <p style="margin: 10px 0 0 0; font-weight: bold;">${stock.units_available || 0} units</p>
      <p style="color: #999; font-size: 0.9rem; margin: 5px 0;">
        <span class="badge" style="background: ${statusClass === 'CRITICAL' ? '#dc3545' : statusClass === 'LOW' ? '#ffc107' : statusClass === 'MEDIUM' ? '#17a2b8' : '#28a745'}; color: white; padding: 3px 6px; border-radius: 3px;">${statusClass}</span>
      </p>
      <input type="number" placeholder="New units" id="stock-${stock.blood_group}" min="0" style="width: 80px; padding: 5px; margin-top: 10px;">
      <button class="btn-small" onclick="updateStock('${stock.blood_group}')" style="display: block; margin-top: 5px; width: 100%;">Update</button>
    `;
    container.appendChild(card);
  });
}

/**
 * Populate hospitals table
 */
function populateHospitalsTable() {
  const tbody = document.getElementById('hospitalsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  if (hospitalsData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">No hospitals registered</td></tr>';
    return;
  }
  
  hospitalsData.forEach(hospital => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${hospital.name || 'N/A'}</td>
      <td>${hospital.division || 'N/A'}</td>
      <td>${hospital.district || 'N/A'}</td>
      <td>${hospital.phone || 'N/A'}</td>
      <td>${hospital.email || 'N/A'}</td>
      <td>
        <button class="btn-small" onclick="editHospital(${hospital.id})">Edit</button>
        <button class="btn-small btn-delete" onclick="removeHospital(${hospital.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Switch tabs in dashboard
 */
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  
  document.getElementById(tabName).classList.add('active');
  event.target.classList.add('active');
}

/**
 * Refresh dashboard data
 */
async function refreshData() {
  showToast('Refreshing data...', 'info');
  await loadDashboardData();
  if (bloodGroupChart) bloodGroupChart.destroy();
  if (donationTrendChart) donationTrendChart.destroy();
  if (requestsChart) requestsChart.destroy();
  initializeCharts();
  showToast('Data refreshed', 'success');
}

/**
 * Search and filter donors
 */
function searchDonors() {
  const searchTerm = document.getElementById('searchDonor')?.value.toLowerCase() || '';
  const bloodGroup = document.getElementById('filterBloodGroup')?.value || '';
  const division = document.getElementById('filterDivision')?.value || '';
  
  const filtered = donorsData.filter(donor =>
    (donor.name.toLowerCase().includes(searchTerm) ||
     donor.phone?.includes(searchTerm)) &&
    (!bloodGroup || donor.blood_group === bloodGroup) &&
    (!division || donor.division === division)
  );
  
  // Repopulate table with filtered data
  const tbody = document.getElementById('donorsTableBody');
  if (tbody) {
    tbody.innerHTML = '';
    filtered.slice(0, itemsPerPage).forEach(donor => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${donor.name}</td>
        <td><span class="blood-badge">${donor.blood_group}</span></td>
        <td>${donor.division}</td>
        <td>${donor.phone || 'N/A'}</td>
        <td>${donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</td>
        <td>
          <button class="btn-small" onclick="viewDonor(${donor.id})">View</button>
          <button class="btn-small btn-delete" onclick="removeDonor(${donor.id})">Remove</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }
}

/**
 * Update request status
 */
async function updateRequestStatus(requestId, newStatus) {
  try {
    const response = await apiPut(`/requests/${requestId}/status`, { status: newStatus });
    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }
    if (response.success) {
      showToast('Request status updated', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error updating status', 'error');
    }
  } catch (error) {
    console.error('Error updating request status:', error);
    showToast('Error updating status', 'error');
  }
}

/**
 * Update blood stock
 */
async function updateStock(bloodGroup) {
  const newUnits = document.getElementById(`stock-${bloodGroup}`)?.value;
  if (!newUnits) {
    showToast('Please enter a value', 'warning');
    return;
  }
  
  try {
    const response = await apiPut('/blood_stock/update', {
      blood_group: bloodGroup,
      units_available: parseInt(newUnits)
    });
    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }
    if (response.success) {
      showToast('Stock updated', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error updating stock', 'error');
    }
  } catch (error) {
    console.error('Error updating stock:', error);
    showToast('Error updating stock', 'error');
  }
}

/**
 * Get status badge class
 */
function getStatusClass(status) {
  const classes = {
    'pending': 'pending',
    'fulfilled': 'fulfilled',
    'cancelled': 'cancelled'
  };
  return classes[status] || 'pending';
}

/**
 * Get stock status
 */
function getStockStatus(units) {
  if (units > 10) return 'HIGH';
  if (units > 5) return 'MEDIUM';
  if (units > 0) return 'LOW';
  return 'CRITICAL';
}

/**
 * View donor details in a modal
 */
function viewDonor(id) {
  const donor = donorsData.find(d => d.id === id);
  if (!donor) {
    showToast('Donor not found', 'error');
    return;
  }

  const content = `
    <p><strong>Name:</strong> ${donor.name || 'N/A'}</p>
    <p><strong>Email:</strong> ${donor.email || 'N/A'}</p>
    <p><strong>Phone:</strong> ${donor.phone || 'N/A'}</p>
    <p><strong>Blood Group:</strong> ${donor.blood_group || 'N/A'}</p>
    <p><strong>Division:</strong> ${donor.division || 'N/A'}</p>
    <p><strong>District:</strong> ${donor.district || 'N/A'}</p>
    <p><strong>Last Donation:</strong> ${donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</p>
  `;

  showModal('Donor Details', content, [
    { text: 'Close', onClick: function() { this.parentElement.parentElement.parentElement.remove(); } }
  ]);
}

/**
 * Delete a donor
 */
async function removeDonor(id) {
  if (!confirm('Are you sure you want to remove this donor?')) {
    return;
  }

  try {
    const response = await apiDelete(`/donors/${id}`);
    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }
    if (response.success) {
      showToast('Donor removed successfully', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error removing donor', 'error');
    }
  } catch (error) {
    console.error('Error removing donor:', error);
    showToast('Error removing donor', 'error');
  }
}

/**
 * Delete a request
 */
async function removeRequest(id) {
  if (!confirm('Are you sure you want to delete this request?')) {
    return;
  }

  try {
    const response = await apiDelete(`/requests/${id}`);
    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }
    if (response.success) {
      showToast('Request deleted successfully', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error deleting request', 'error');
    }
  } catch (error) {
    console.error('Error deleting request:', error);
    showToast('Error deleting request', 'error');
  }
}

/**
 * Edit hospital details in a modal
 */
function editHospital(id) {
  const hospital = hospitalsData.find(h => h.id === id);
  if (!hospital) {
    showToast('Hospital not found', 'error');
    return;
  }

  const content = `
    <form id="editHospitalForm">
      <div class="form-group" style="margin-bottom: 15px;">
        <label>Hospital Name</label>
        <input type="text" id="hospName" value="${hospital.name || ''}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
      </div>
      <div class="form-group" style="margin-bottom: 15px;">
        <label>Division</label>
        <input type="text" id="hospDivision" value="${hospital.division || ''}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
      </div>
      <div class="form-group" style="margin-bottom: 15px;">
        <label>District</label>
        <input type="text" id="hospDistrict" value="${hospital.district || ''}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
      </div>
      <div class="form-group" style="margin-bottom: 15px;">
        <label>Phone</label>
        <input type="text" id="hospPhone" value="${hospital.phone || ''}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
      </div>
      <div class="form-group" style="margin-bottom: 15px;">
        <label>Email</label>
        <input type="email" id="hospEmail" value="${hospital.email || ''}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
      </div>
    </form>
  `;

  showModal('Edit Hospital', content, [
    { 
      text: 'Save',
      primary: true,
      onClick: function() {
        updateHospital(id);
        this.parentElement.parentElement.parentElement.remove();
      }
    },
    { 
      text: 'Cancel',
      onClick: function() { this.parentElement.parentElement.parentElement.remove(); }
    }
  ]);
}

/**
 * Update hospital details
 */
async function updateHospital(id) {
  const name = document.getElementById('hospName')?.value;
  const division = document.getElementById('hospDivision')?.value;
  const district = document.getElementById('hospDistrict')?.value;
  const phone = document.getElementById('hospPhone')?.value;
  const email = document.getElementById('hospEmail')?.value;

  if (!name || !division || !district) {
    showToast('Please fill in all required fields', 'warning');
    return;
  }

  try {
    const response = await apiPut(`/hospitals/${id}`, {
      name,
      division,
      district,
      phone,
      email
    });

    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }

    if (response.success) {
      showToast('Hospital updated successfully', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error updating hospital', 'error');
    }
  } catch (error) {
    console.error('Error updating hospital:', error);
    showToast('Error updating hospital', 'error');
  }
}

/**
 * Delete a hospital
 */
async function removeHospital(id) {
  if (!confirm('Are you sure you want to remove this hospital?')) {
    return;
  }

  try {
    const response = await apiDelete(`/hospitals/${id}`);
    if (checkAuthError(response)) {
      showToast('Your session has expired. Please login again.', 'error');
      return;
    }
    if (response.success) {
      showToast('Hospital removed successfully', 'success');
      await loadDashboardData();
    } else {
      showToast(response.message || 'Error removing hospital', 'error');
    }
  } catch (error) {
    console.error('Error removing hospital:', error);
    showToast('Error removing hospital', 'error');
  }
}

/**
 * Format date for display
 */
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Logout
 */
function logoutDashboard() {
  logout();
}

/**
 * Load and display donors table (called when Donors section is clicked)
 */
function loadDonorsList() {
  const tbody = document.getElementById('donorsTable');
  if (tbody && donorsData.length > 0) {
    populateDonorsTable();
  } else if (tbody) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">Refreshing donors data...</td></tr>';
    loadDashboardData();
  }
}

/**
 * Load and display requests table (called when Requests section is clicked)
 */
function loadRequestsTable() {
  const tbody = document.getElementById('requestsTable');
  if (tbody && requestsData.length > 0) {
    populateRequestsTable();
  } else if (tbody) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #999;">Refreshing requests data...</td></tr>';
    loadDashboardData();
  }
}

/**
 * Load and display stock data (called when Blood Stock section is clicked)
 */
function loadStockData() {
  // Populate stock cards at the top
  const cardsContainer = document.getElementById('stockCards');
  if (cardsContainer && stockData.length > 0) {
    populateStockCards();
  }
  
  // Populate stock history table
  const tbody = document.getElementById('stockTable');
  if (tbody) {
    tbody.innerHTML = '';
    if (stockData.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #999;">No stock data available</td></tr>';
    } else {
      stockData.forEach(stock => {
        const row = document.createElement('tr');
        const statusClass = getStockStatus(stock.units_available);
        row.innerHTML = `
          <td>${stock.blood_group || 'N/A'}</td>
          <td>${stock.units_available || 0}</td>
          <td><span class="badge" style="background: ${statusClass === 'CRITICAL' ? '#dc3545' : statusClass === 'LOW' ? '#ffc107' : statusClass === 'MEDIUM' ? '#17a2b8' : '#28a745'}; color: white; padding: 3px 6px; border-radius: 3px;">${statusClass}</span></td>
          <td>${stock.updated_at ? formatDate(stock.updated_at) : 'N/A'}</td>
        `;
        tbody.appendChild(row);
      });
    }
  }
}

/**
 * Load and display hospitals table (called when Hospitals section is clicked)
 */
function loadHospitalsTable() {
  const tbody = document.getElementById('hospitalsTable');
  if (tbody && hospitalsData.length > 0) {
    populateHospitalsTable();
  }
}

/**
 * Load and display notifications (called when Notifications section is clicked)
 */
function loadNotifications() {
  const notifications = document.getElementById('notifications');
  if (notifications) {
    const container = notifications.querySelector('div') || notifications;
    container.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No notifications yet</p>';
  }
}

/**
 * Initialize charts (called when Dashboard section is clicked)
 */
function initCharts() {
  // Charts are already initialized in initializeCharts()
  // This is just a wrapper for compatibility
  console.log('Charts already initialized');
}
