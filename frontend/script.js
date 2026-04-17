const API_URL = 'http://localhost:5000';

// Unified Safe Storage Wrapper
const SafeStorage = (() => {
    const _mem = window.sessionFallback || {};
    window.sessionFallback = _mem;

    function _isAvailable() {
        try {
            localStorage.setItem('__test__', '1');
            localStorage.removeItem('__test__');
            return true;
        } catch (e) {
            return false;
        }
    }
    const _useLocal = _isAvailable();

    if (!_useLocal) {
        if (window.location.protocol === 'file:') {
            console.warn('[SECURITY] Running via file:// protocol. LocalStorage and SessionStorage may be restricted by the browser.');
            
            // Try-catch for sessionStorage as it often throws on file:// in strict browsers
            try {
                if (!sessionStorage.getItem('alerted_protocol')) {
                    console.info('Session persistence is NOT available on file://. Please use http://localhost:3000');
                    sessionStorage.setItem('alerted_protocol', 'true');
                }
            } catch (e) {
                console.warn('sessionStorage is completely disabled on this origin.');
            }
        }
    }

    return {
        getItem: function(key) {
            try {
                const raw = _useLocal ? localStorage.getItem(key) : _mem[key];
                console.log('[DEBUG] SafeStorage.getItem called for key:', key);
                console.log('[DEBUG] Raw value:', raw);
                if (!raw || raw === 'null' || raw === 'undefined') {
                    console.log('[DEBUG] No valid value found, returning null');
                    return null;
                }
                try { 
                    const parsed = JSON.parse(raw);
                    console.log('[DEBUG] Parsed value:', parsed);
                    return parsed; 
                } catch (e) { 
                    console.log('[DEBUG] Returning raw value:', raw);
                    return raw; 
                }
            } catch (e) { 
                console.log('[DEBUG] Exception in getItem:', e);
                return null; 
            }
        },
        setItem: function(key, value) {
            console.log('[DEBUG] SafeStorage.setItem called for key:', key, 'value:', value);
            if (value === null || value === undefined) {
                this.removeItem(key);
                return;
            }
            const v = (typeof value === 'string') ? value : JSON.stringify(value);
            console.log('[DEBUG] Storing value:', v);
            try {
                if (_useLocal) localStorage.setItem(key, v);
                else _mem[key] = v;
            } catch (e) { 
                console.log('[DEBUG] Exception in setItem, using fallback:', e);
                _mem[key] = v; 
            }
        },
        removeItem: function(key) {
            try {
                if (_useLocal) localStorage.removeItem(key);
                else delete _mem[key];
            } catch (e) { delete _mem[key]; }
        },
        clear: function() {
            try {
                if (_useLocal) localStorage.clear();
                else window.sessionFallback = {};
            } catch (e) { window.sessionFallback = {}; }
        }
    };
})();

window.SafeStorage = SafeStorage;
window.safeStorage = SafeStorage; // Alias for backward compatibility

// DOM Elements
const authTabs = document.querySelectorAll('.tab-btn');
const authForms = document.querySelectorAll('.auth-form');

// State
let token = safeStorage.getItem('token');
console.log('[DEBUG] Initial token loaded:', token ? (token.substring(0, 15) + '...') : 'NULL/EMPTY');

// JWT Decoder
function parseJwt(token) {
    console.log('[DEBUG] parseJwt called with token:', token ? (token.substring(0, 15) + '...') : 'NULL');
    if (!token) return null;
    try {
        const base64Url = token.split('.')[1];
        if (!base64Url) {
            console.log('[DEBUG] Invalid token format - no payload found');
            return null;
        }
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const parsed = JSON.parse(jsonPayload);
        console.log('[DEBUG] Successfully parsed JWT:', parsed);
        return parsed;
    } catch (e) {
        console.error('[DEBUG] Failed to parse JWT:', e);
        return null;
    }
}

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
    // Check and refresh token if needed before updating auth state
    await refreshTokenIfNeeded();
    
    updateNavbar(); // Update navigation based on login state
    checkPageGuard();

    // Debug: Check server connection
    fetch(`${API_URL}/ping`)
        .then(r => r.json())
        .then(d => console.log('Server connection:', d))
        .catch(e => console.error('Server connection failed:', e));

    if (token) {
        document.getElementById('nav-dashboard')?.classList.remove('hidden');
        document.getElementById('nav-projects')?.classList.remove('hidden');
    }

    // Load page-specific content
    const path = window.location.pathname;
    if (path.includes('dashboard.html')) {
        loadDashboard();
    } else if (path.includes('projects.html')) {
        loadMyTasks();
    } else if (path.includes('jobs.html')) {
        loadJobs();
    } else if (path.includes('create-company.html')) {
        if (!token) {
            window.location.href = 'login.html';
        } else {
            const companyId = safeStorage.getItem('selectedCompanyId');
            if (companyId) {
                fetchCompanyForReport(companyId);
            }
        }
    } else if (path.includes('create-job.html')) {
        if (!token) {
            window.location.href = 'login.html';
        } else {
            const companyId = safeStorage.getItem('selectedCompanyId');
            if (companyId) {
                document.getElementById('job-company-id').value = companyId;
                safeStorage.removeItem('selectedCompanyId');
            }
        }
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('.nav-btn, .primary-btn').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
});

// Global token refresh function
async function refreshTokenIfNeeded() {
    console.log('[DEBUG] Checking if token refresh needed...');
    const currentToken = safeStorage.getItem('token');
    
    if (!currentToken) {
        console.log('[DEBUG] No token to refresh');
        return false;
    }
    
    try {
        const user = parseJwt(currentToken);
        if (!user || !user.exp) {
            console.log('[DEBUG] Invalid token or no expiration');
            return false;
        }
        
        const now = Math.floor(Date.now() / 1000);
        const timeUntilExpiry = user.exp - now;
        
        // Refresh if token expires in less than 5 minutes
        if (timeUntilExpiry < 300) {
            console.log('[DEBUG] Token expires soon, refreshing...');
            
            const refreshRes = await fetch(`${API_URL}/auth/refresh-token`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${currentToken}` }
            });
            
            if (refreshRes.ok) {
                const refreshData = await refreshRes.json();
                const newToken = refreshData.data?.credentialsToken?.access_token;
                
                if (newToken) {
                    console.log('[DEBUG] Token refreshed successfully');
                    safeStorage.setItem('token', newToken);
                    token = newToken;
                    updateNavbar();
                    return true;
                }
            }
            
            console.log('[DEBUG] Token refresh failed');
            return false;
        }
        
        console.log('[DEBUG] Token still valid, no refresh needed');
        return true;
    } catch (error) {
        console.log('[DEBUG] Error checking token refresh:', error);
        return false;
    }
}

// Enhanced fetch wrapper — attaches token header only. NO redirects. Caller handles all status codes.
async function authenticatedFetch(url, options = {}) {
    const token = safeStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers  // caller headers override last, preserving flexibility
    };
    return fetch(url, { ...options, headers });
}

document.getElementById('auth-btn')?.addEventListener('click', () => {
    if (token) {
        // Logout
        token = null;
        safeStorage.removeItem('token');
        showToast('Logged out successfully', 'success');
        window.location.href = 'index.html';
    } else {
        window.location.href = 'login.html';
    }
});

function showSection(id) {
    // For multi-page navigation, redirect to the corresponding page
    // Only redirect if the id doesn't already end with .html and is not ai-report-section
    if (id === 'ai-report-section' && document.getElementById('ai-report-section')) {
        // If we're already on create-company.html, just show the section
        const target = document.getElementById(id);
        if (target) {
            const allSections = document.querySelectorAll('section, main section');
            allSections.forEach(sec => sec.classList.add('hidden'));
            target.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } else if (id && !id.includes('.html')) {
        // Redirect to separate page (only if not already a page URL)
        window.location.href = id + '.html';
    }
}


// Update auth state on page load
/**
 * updateNavbar: Standardizes the navigation bar based on the user's role.
 * Glass-morphism design with active-link indicators.
 */
function updateNavbar() {
    const storedToken = safeStorage.getItem('token');
    const navLinksList = document.querySelector('.nav-links');
    const authButtons = document.getElementById('nav-auth-buttons');
    const logoutButton = document.getElementById('nav-logout-button');
    
    if (!navLinksList) return;

    // 1. Determine local state
    const user = storedToken ? parseJwt(storedToken) : null;
    const role = user?.role?.toLowerCase() || 'guest';
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // 2. Define Links per Role
    const roleLinks = {
        'admin': [
            { text: 'Dashboard', href: 'dashboard.html' },
            { text: 'All Companies', href: 'services.html' },
            { text: 'All Jobs', href: 'jobs.html' },
            { text: 'Projects', href: 'projects.html' }
        ],
        'owner': [
            { text: 'Dashboard', href: 'dashboard.html' },
            { text: 'Build Company', href: 'create-company.html' },
            { text: 'Post a Job', href: 'create-job.html' },
            { text: 'Projects', href: 'projects.html' }
        ],
        'hr': [
            { text: 'Dashboard', href: 'dashboard.html' },
            { text: 'My Jobs', href: 'jobs.html' },
            { text: 'Projects', href: 'projects.html' }
        ],
        'guest': [
            { text: 'Home', href: 'index.html' },
            { text: 'Services', href: 'services.html' },
            { text: 'Pricing', href: 'pricing.html' },
            { text: 'Find Jobs', href: 'jobs.html' }
        ],
        'user': [
            { text: 'Home', href: 'index.html' },
            { text: 'Find Jobs', href: 'jobs.html' },
            { text: 'Dashboard', href: 'dashboard.html' },
            { text: 'Projects', href: 'projects.html' }
        ]
    };

    // Get links for the role, default to guest if role not recognized
    const links = roleLinks[role] || roleLinks['guest'];

    // 3. Clear and Inject Links
    navLinksList.innerHTML = '';
    links.forEach(link => {
        const li = document.createElement('li');
        const isActive = currentPage === link.href;
        if (isActive) li.classList.add('nav-active');
        
        li.innerHTML = `<a href="${link.href}">${link.text}</a>`;
        navLinksList.appendChild(li);
    });

    // 4. Handle Auth Buttons
    if (storedToken) {
        authButtons?.classList.add('hidden');
        logoutButton?.classList.remove('hidden');
    } else {
        authButtons?.classList.remove('hidden');
        logoutButton?.classList.add('hidden');
    }

    console.log(`[NAVBAR] Updated for role: ${role} | Active: ${currentPage}`);
}

// Global handleLogout refinement
function handleLogout() {
    safeStorage.removeItem('token');
    updateNavbar();
    showToast('Logged out successfully', 'success');
    setTimeout(() => window.location.href = 'login.html', 800);
}

// Page Guard
function checkPageGuard() {
    // All these pages require LOGIN
    const authRequiredPages = ['dashboard.html', 'create-company.html', 'projects.html', 'create-job.html'];
    // These pages require PRO PLAN (or Admin/Owner role)
    const proPlanRequiredPages = ['dashboard.html', 'projects.html', 'create-job.html', 'create-company.html'];
    
    const currentPage = window.location.pathname.split('/').pop();
    
    if (authRequiredPages.includes(currentPage)) {
        const storedToken = safeStorage.getItem('token');
        if (!storedToken) {
            console.warn('[Guard] No token found. Redirecting to login.');
            window.location.href = 'login.html';
            return;
        }

        const user = parseJwt(storedToken);
        const plan = user?.plan || 'free';
        const role = user?.role;

        // Plan Check for specific pages
        if (proPlanRequiredPages.includes(currentPage)) {
            // ADMIN and OWNER roles bypass plan restrictions entirely
            if (plan === 'free' && role !== 'admin' && role !== 'owner') {
                console.warn('[Guard] Pro plan required for this page. Role:', role, '. Redirecting to pricing.');
                window.location.href = 'pricing.html?upgrade=true';
            }
        }
    }
}

// --- Dashboard Logic ---
async function loadDashboard() {
    if (!token) {
        // Redirect to login if not authenticated
        const list = document.getElementById('dash-companies-list');
        if (list) {
            list.innerHTML = '<div class="empty-state"><p>Please login to view your dashboard</p><a href="login.html" class="primary-btn" style="margin-top:1rem;">Login</a></div>';
        }
        const jobsList = document.getElementById('dash-jobs-list');
        if (jobsList) {
            jobsList.innerHTML = '<div class="empty-state"><p>Please login to view your job postings</p></div>';
        }
        return;
    }
    loadMyCompanies();
    loadMyJobs();
}

// Delete company
window.deleteCompany = async (companyId, companyName) => {
    if (!confirm(`Are you sure you want to delete "${companyName}"? This action cannot be undone.`)) {
        return;
    }
    
    try {
        const res = await authenticatedFetch(`${API_URL}/company/${companyId}`, {
            method: 'DELETE'
        });
        
        if (res.ok) {
            showToast('Company deleted successfully', 'success');
            loadMyCompanies(); // Refresh the list
        } else {
            const data = await res.json();
            showToast(data.message || 'Failed to delete company', 'error');
        }
    } catch (err) {
        showToast('Connection error', 'error');
    }
};

// Delete job
window.deleteJob = async (jobId, jobTitle) => {
    if (!confirm(`Are you sure you want to delete "${jobTitle}"? This action cannot be undone.`)) {
        return;
    }
    
    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/job/${jobId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        
        if (res.ok) {
            showToast('Job deleted successfully', 'success');
            loadMyJobs(); // Refresh the list
        } else {
            const data = await res.json();
            showToast(data.message || 'Failed to delete job', 'error');
        }
    } catch (err) {
        showToast('Connection error', 'error');
    }
};

async function loadMyCompanies() {
    const list = document.getElementById('dash-companies-list');
    if (!list) return; // Element doesn't exist on this page
    list.innerHTML = '<div class="loader"></div>';
    try {
        const res = await authenticatedFetch(`${API_URL}/company/my`);
        const data = await res.json();
        list.innerHTML = '';
        if (data.companies?.length > 0) {
            data.companies.forEach(company => {
                const capital = company.initialCapital ? `${company.initialCapital.toLocaleString()} Capital` : 'No capital info';
                list.innerHTML += `
                    <div class="dash-item">
                        <div class="dash-item-info">
                            <h4>${company.name}</h4>
                            <p>${company.industry || 'General'} • ${capital}</p>
                        </div>
                        <div style="display:flex; gap:5px;">
                            <button onclick="viewCompanyReport('${company._id}')" class="primary-btn" style="padding: 0.4rem 0.8rem; font-size: 0.7rem;">Report</button>
                            <button onclick="deleteCompany('${company._id}', '${company.name}')" class="primary-btn" style="padding: 0.4rem 0.8rem; font-size: 0.7rem; background: #ef233c;">Delete</button>
                        </div>
                    </div>
                `;
            });
        } else {
            list.innerHTML = `<div class="empty-state"><p>${'No companies found'}</p><a href="create-company.html" class="primary-btn" style="margin-top:1rem;">+ Create Your First Company</a></div>`;
        }
    } catch (err) { list.innerHTML = `<div class="empty-state">${'Server error'}</div>`; }
}

// View company report - redirect to create-company page
window.viewCompanyReport = (companyId) => {
    safeStorage.setItem('selectedCompanyId', companyId);
    window.location.href = 'create-company.html';
};

// Fetch company data for report view
async function fetchCompanyForReport(companyId) {
    try {
        const res = await authenticatedFetch(`${API_URL}/company/${companyId}`);
        const data = await res.json();
        console.log('Company data:', data);
        
        if (res.ok && data.company) {
            // Hide company form, show AI report section
            document.getElementById('create-company-form')?.classList.add('hidden');
            const reportSection = document.getElementById('ai-report-section');
            if (reportSection) {
                reportSection.classList.remove('hidden');
            }
            
            // Update page header
            const headerTitle = reportSection?.querySelector('h1');
            if (headerTitle) {
                headerTitle.textContent = `📊 AI Analysis: ${data.company.name}`;
            }
            
            // Display AI report if it exists
            const reportContent = document.getElementById('ai-report-content');
            if (reportContent) {
                if (data.company.aiReport) {
                    reportContent.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit; background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px;">${data.company.aiReport}</pre>`;
                } else {
                    reportContent.innerHTML = `
                        <div class="empty-state">
                            <p>No AI analysis available yet.</p>
                            <button onclick="generateAIReport('${companyId}')" class="primary-btn" style="margin-top: 1rem;">Generate AI Analysis</button>
                        </div>
                    `;
                }
            }
            
            // Clear the stored companyId
            safeStorage.removeItem('selectedCompanyId');
        } else {
            console.error('Failed to fetch company:', data);
            alert('Failed to load company: ' + (data.message || 'Unknown error'));
        }
    } catch (err) {
        console.error('Failed to fetch company:', err);
        alert('Failed to load company. Please try again.');
    }
}

async function loadMyJobs() {
    const list = document.getElementById('dash-jobs-list');
    if (!list) return; // Element doesn't exist on this page
    list.innerHTML = '<div class="loader"></div>';
    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/job/my`, {
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await res.json();
        list.innerHTML = '';
        if (res.ok && data.jobs?.length > 0) {
            data.jobs.forEach(job => {
                const location = job.location || 'Not specified';
                const salary = job.salary ? `${job.salary.toLocaleString()}/month` : 'Competitive';
                list.innerHTML += `
                    <div class="dash-item">
                        <div class="dash-item-info">
                            <h4>${job.title}</h4>
                            <p>${location} • ${salary}</p>
                        </div>
                        <div style="display:flex; gap:5px;">
                            <button onclick="viewApplicants('${job._id}', '${job.title}')" class="primary-btn" style="padding: 0.4rem 0.8rem; font-size: 0.7rem;">Applicants</button>
                            <button onclick="deleteJob('${job._id}', '${job.title}')" class="primary-btn" style="padding: 0.4rem 0.8rem; font-size: 0.7rem; background: #ef233c;">Delete</button>
                        </div>
                    </div>
                `;
            });
        } else {
            list.innerHTML = `<div class="empty-state"><p>No jobs available</p></div>`;
        }
    } catch (err) { list.innerHTML = `<div class="empty-state">${'Server error'}</div>`; }
}

async function viewApplicants(jobId, jobTitle) {
    const section = document.getElementById('applicants-detail-section');
    const list = document.getElementById('applicants-list');
    const displayTitle = (jobTitle && jobTitle !== 'undefined' && jobTitle !== 'undefined undefined') ? jobTitle : 'Job';
    document.getElementById('dash-job-title-applicants').textContent = `Applicants for ${displayTitle}`;
    console.log(`[Applicants] Fetching for jobId: ${jobId} (${displayTitle})`);
    section.classList.remove('hidden');
    list.innerHTML = '<div class="loader"></div>';

    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/Application/job/${jobId}/applications?t=${Date.now()}`, {
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await res.json();

        list.innerHTML = '';
        if (res.ok && data.data?.length > 0) {
            data.data.forEach(app => {
                const user = app.user;
                if (!user || (typeof user === 'string')) {
                    console.warn(`[Applicants] Skipping orphaned application ${app._id} (User missing or not populated)`);
                    return;
                }

                let name = 'Candidate';
                if (user.firstName && user.lastName && user.firstName !== 'undefined' && user.lastName !== 'undefined') {
                    name = `${user.firstName} ${user.lastName}`;
                } else if (user.username && user.username !== 'undefined' && user.username !== 'undefined undefined') {
                    name = user.username;
                } else {
                    name = `Candidate #${app._id.substring(app._id.length - 4)}`;
                }

                list.innerHTML += `
                    <div class="applicant-card" data-app-id="${app._id}">
                        <div class="ai-header">
                            <div>
                                <h4>${name}</h4>
                                <p style="font-size: 0.7rem; color: var(--secondary); margin-top: 2px;">
                                    <i class="fa-solid fa-brain"></i> Skills: ${user.skills || '-'}
                                </p>
                            </div>
                            <span class="badge status-badge" style="background:${app.status === 'accepted' ? 'var(--success)' : (app.status === 'rejected' ? '#ef233c' : 'rgba(255,255,255,0.1)')}; color:white">${app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span>
                        </div>
                        <div class="applicant-details-grid" style="margin-top: 1rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.8rem;">
                            <p><strong><i class="fa-regular fa-envelope"></i></strong> ${user.email || 'N/A'}</p>
                            <p><strong><i class="fa-solid fa-phone"></i></strong> ${user.phone || 'N/A'}</p>
                        </div>
                        <p style="margin-top: 1rem; font-size: 0.85rem; border-top: 1px solid var(--glass-border); padding-top: 0.5rem;">
                            <strong>Cover Letter:</strong> ${app.coverLetter || '...'}
                        </p>
                        <div class="applicant-actions ${app.status !== 'pending' ? 'hidden' : ''}">
                            <button onclick="reviewApplication('${app._id}', 'accepted')" class="action-btn accept-btn">Accept</button>
                            <button onclick="reviewApplication('${app._id}', 'rejected')" class="action-btn reject-btn">Reject</button>
                            <button onclick="deleteApplication('${app._id}', '${jobId}', '${jobTitle}')" class="action-btn reject-btn" style="background:#4b4b4b;">Delete</button>
                        </div>
                    </div>
                `;
            });
        } else {
            list.innerHTML = `<p>No applicants yet</p>`;
        }
    } catch (err) { 
        console.error('[Applicants] Fetch Error:', err);
        list.innerHTML = `<p style="color:var(--error)">Server error: Failed to fetch applicants. Ensure the backend is running at ${API_URL}</p>`; 
    }
}

async function reviewApplication(appId, decision) {
    try {
        const currentToken = safeStorage.getItem('token');
        if (!currentToken) {
            showToast('Authentication required. Please login.', 'error');
            return;
        }

        const res = await fetch(`${API_URL}/Application/jobs/application-action`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ applicationId: appId, status: decision })
        });

        const data = await res.json();

        if (res.ok) {
            // Success handshake
            showToast(data.message || `Application ${decision} successfully!`, 'success');

            // === Dynamic UI Update — no page refresh ===
            const card = document.querySelector(`.applicant-card[data-app-id="${appId}"]`);
            if (card) {
                // Hide action buttons
                const actions = card.querySelector('.applicant-actions');
                if (actions) actions.classList.add('hidden');

                // Update status badge
                const badge = card.querySelector('.status-badge');
                if (badge) {
                    badge.textContent = decision.charAt(0).toUpperCase() + decision.slice(1);
                    badge.style.background = decision.toLowerCase() === 'accepted' ? '#10b981' : '#ef233c';
                }
            }
        } else {
            // Specific backend error (e.g., SMTP failure)
            console.error('[BACKEND ERROR]:', data);
            showToast(data.message || 'Operation failed', 'error');
        }
    } catch (err) {
        console.error('[NETWORK/CONN ERROR]:', err);
        showToast('Connection error. Please try again.', 'error');
    }
}

async function deleteApplication(appId, jobId, jobTitle) {
    if (!confirm('Are you sure you want to delete this application? A rejection email will be sent to the candidate.')) return;
    
    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/Application/applications/${appId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        const data = await res.json();
        if (res.ok) {
            showToast('Application deleted and candidate notified!', 'success');
            // Re-load the specific applicants list to show the change
            viewApplicants(jobId, jobTitle);
        } else {
            showToast(data.message || 'Server error', 'error');
        }
    } catch (err) { showToast('Server error', 'error'); }
}

// --- Project Management Logic ---
async function loadMyTasks() {
    const tableBody = document.getElementById('task-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;"><div class="loader"></div></td></tr>';

    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/task`, {
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const data = await res.json();

        tableBody.innerHTML = '';
        if (data.data?.length > 0) {
            data.data.forEach(task => {
                const row = document.createElement('tr');
                row.className = 'fade-in';
                row.style.borderBottom = '1px solid rgba(255,255,255,0.05)';

                // Determine status badge color
                let statusColor = 'rgba(255,255,255,0.1)';
                if (task.status === 'Completed') statusColor = 'var(--success)';
                if (task.status === 'In Progress') statusColor = 'var(--accent)';

                row.innerHTML = `
                    <td style="padding:1rem">
                        <div style="font-weight:600">${task.employeeName}</div>
                        <small style="color:var(--text-gray)">${task.employeeEmail}</small>
                    </td>
                    <td style="padding:1rem">${task.taskName}</td>
                    <td style="padding:1rem">${task.projectName}</td>
                    <td style="padding:1rem"><i class="fa-regular fa-clock"></i> ${task.expectedDuration}</td>
                    <td style="padding:1rem">
                        <select onchange="updateTaskStatus('${task._id}', this.value)" 
                                style="background:rgba(255,255,255,0.05); color:white; border:1px solid var(--glass-border); padding:5px 10px; border-radius:8px; outline:none; cursor:pointer;">
                            <option value="Not Started" ${task.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
                            <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </td>
                    <td style="padding:1rem">
                        <span class="badge" style="background:${statusColor}; color:white; border:none; padding: 4px 12px; font-size: 0.75rem;">${task.status}</span>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } else {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 3rem; color: var(--text-gray);"><i class="fa-solid fa-clipboard-list" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i> No tasks assigned yet</td></tr>`;
        }
    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--error);">Server error</td></tr>`;
        showToast('Connection Error', 'error');
    }
}

async function updateTaskStatus(taskId, status) {
    try {
        const currentToken = safeStorage.getItem('token');
        const res = await fetch(`${API_URL}/task/${taskId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ status })
        });
        if (res.ok) {
            showToast('Task updated successfully', 'success');
            loadMyTasks(); // Refresh to update colors
        } else {
            const error = await res.json();
            showToast(error.message || 'Server error', 'error');
        }
    } catch (err) {
        showToast('Connection Error', 'error');
    }
}

// ✅ SAFE helper — logs exactly which ID is missing
function getVal(id) {
    const el = document.getElementById(id);
    if (!el) {
        console.error(`[NULL ELEMENT] No element found with id="${id}" — check your HTML`);
        return '';
    }
    return el.value.trim();
}

const taskForm = document.getElementById('task-form');
if (taskForm) {
    taskForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Use the safe helper to get all values
        const employeeName = getVal('employeeName');
        const employeeEmail = getVal('employeeEmail');
        const projectName = getVal('projectName');
        const taskName = getVal('taskName');
        const expectedDuration = getVal('expectedDuration');

        // Basic guard check
        if (!employeeName || !employeeEmail || !projectName || !taskName || !expectedDuration) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        const btn = document.getElementById('task-submit-btn') || e.target.querySelector('button');
        btn.disabled = true;
        btn.innerText = 'Assigning...';

        const taskData = {
            employeeName,
            employeeEmail,
            projectName,
            taskName,
            expectedDuration
        };

        try {
            const currentToken = safeStorage.getItem('token');
            const res = await fetch(`${API_URL}/task`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${currentToken}`
                },
                body: JSON.stringify(taskData)
            });

            if (res.ok) {
                showToast('Task assigned successfully & email sent!', 'success');
                this.reset();
                if (typeof loadMyTasks === 'function') loadMyTasks();
            } else {
                const data = await res.json();
                showToast(data.message || 'Server error', 'error');
            }
        } catch (err) {
            console.error('[Task Assignment Error]', err);
            showToast('Connection Error', 'error');
        } finally {
            btn.disabled = false;
            btn.innerText = 'Assign & Send Email';
        }
    });
}

// --- Auth Logic ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.innerHTML = `Logging in... <i class="fa-solid fa-spinner fa-spin"></i>`;

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                if (data.status === 'EMAIL_NOT_VERIFIED') {
                    // Show OTP modal for email verification (OTP already sent by server)
                    document.getElementById('otp-email').value = email;
                    document.getElementById('otp-modal').classList.remove('hidden');
                    showToast(data.message || 'Please verify your email', 'warning');
                } else {
                    // Login successful
                    token = data.data?.credentialsToken?.access_token || data.data.credentialsToken;
                    safeStorage.setItem('token', token);
                    showToast('Login successful', 'success');
                    window.location.href = 'dashboard.html';
                }
            } else {
                showToast(data.message || 'Server error', 'error');
            }
        } catch (err) { 
            showToast('Server error', 'error'); 
        } finally {
            btn.disabled = false;
            btn.innerHTML = `Login <i class="fa-solid fa-arrow-right"></i>`;
        }
    });
}

const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userName = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const role = 'user'; // Hardcoded role for signup flow

        try {
            const res = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: userName, email, password, role })
            });

            if (res.ok) {
                showToast('Account created successfully', 'success');
                document.getElementById('otp-email').value = email;
                document.getElementById('otp-modal').classList.remove('hidden');
            } else {
                const data = await res.json();
                console.error('Signup failed:', data);
                if (data.validationError && data.validationError.length > 0) {
                    showToast(data.validationError[0].message, 'error');
                } else {
                    showToast(data.err_message || data.message || 'Signup failed', 'error');
                }
            }
        } catch (err) { showToast('Server error', 'error'); }
    });
}

const otpForm = document.getElementById('otp-form');
if (otpForm) {
    otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('otp-email').value;
        const otp = document.getElementById('otp-code').value;

        try {
            const res = await fetch(`${API_URL}/auth/confirmEmail`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp })
            });
            if (res.ok) {
                showToast('Email verified successfully', 'success');
                document.getElementById('otp-modal').classList.add('hidden');
                // If on login page, redirect to login with success message
                if (window.location.pathname.includes('login.html')) {
                    showToast('Email verified! Please login.', 'success');
                } else {
                    authTabs[0]?.click();
                }
            } else {
                const data = await res.json();
                console.error('Verification failed:', data);
                showToast(data.err_message || data.message || 'Verification failed', 'error');
            }
        } catch (err) { showToast('Server error', 'error'); }
    });
}

// --- Company & AI & Jobs Logic ---
const companyIndustry = document.getElementById('company-industry');
if (companyIndustry) {
    companyIndustry.addEventListener('change', (e) => {
        const otherGroup = document.getElementById('other-industry-group');
        if (otherGroup) {
            if (e.target.value === 'Other') {
                otherGroup.classList.remove('hidden');
                const otherInput = document.getElementById('other-industry');
                if (otherInput) otherInput.required = true;
            } else {
                otherGroup.classList.add('hidden');
                const otherInput = document.getElementById('other-industry');
                if (otherInput) otherInput.required = false;
            }
        }
    });
}

const companyForm = document.getElementById('company-form');
if (companyForm) {
    companyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!token) return showToast('Login required', 'error');

        let industry = document.getElementById('company-industry').value;
        if (industry === 'Other') industry = document.getElementById('other-industry').value;

        const companyData = {
            name: document.getElementById('company-name').value || `Startup ${Math.floor(Math.random() * 1000)}`,
            industry: industry || 'General',
            initialCapital: Number(document.getElementById('company-capital').value) || 100000,
            description: document.getElementById('company-desc').value || 'A new startup aiming to innovate in its field.',
            companyEmail: `info@startup${Math.floor(Math.random() * 1000)}.com`
        };

        try {
            const res = await authenticatedFetch(`${API_URL}/company/Create`, {
                method: 'POST',
                body: JSON.stringify(companyData)
            });
            const data = await res.json();
            if (res.ok) {
                showToast('Company launched successfully', 'success');
                setupAISection(data.company || data);
                // Don't redirect, stay on page to show AI report section
            } else {
                showToast(data.message || 'Server error', 'error');
            }
        } catch (err) { showToast('Server error', 'error'); }
    });
}

function setupAISection(company) {
    // Show AI report section
    const reportSection = document.getElementById('ai-report-section');
    if (reportSection) {
        reportSection.classList.remove('hidden');
    }
    
    // Hide the form
    const form = document.getElementById('create-company-form');
    if (form) {
        form.classList.add('hidden');
    }
    
    // Display company name
    const companyName = document.getElementById('report-company-name');
    if (companyName) {
        companyName.textContent = company.name;
    }
    
    // Display AI report if exists
    const reportContent = document.getElementById('ai-report-content');
    if (reportContent) {
        if (company.aiReport) {
            reportContent.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit; background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px;">${company.aiReport}</pre>`;
        } else {
            reportContent.innerHTML = `<p>No AI analysis available yet. <button onclick="generateAIReport('${company._id}')" class="primary-btn" style="margin-left: 10px;">Generate Now</button></p>`;
        }
    }
}

async function generateAIReport(companyId) {
    const reportContent = document.getElementById('ai-report-content');
    if (!reportContent) {
        showToast('Report container not found', 'error');
        return;
    }
    
    reportContent.innerHTML = '<div class="loader"></div><p style="text-align:center; margin-top:10px;">Generating AI analysis...</div>';

    try {
        const res = await authenticatedFetch(`${API_URL}/ai/company/${companyId}`, {
            method: 'POST'
        });
        const data = await res.json();
        if (res.ok) {
            const reportText = typeof data.aiReport === 'string' ? data.aiReport : (data.aiReport?.rawAnalysis || '');
            reportContent.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit; background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px;">${reportText}</pre>`;
            showToast('AI analysis complete', 'success');
        } else {
            reportContent.innerHTML = `<p style="color: #ef233c;">${data.message || 'AI analysis unavailable'}</p>`;
            showToast(data.message || 'AI analysis unavailable', 'error');
        }
    } catch (err) {
        reportContent.innerHTML = `<p style="color: #ef233c;">Connection error</p>`;
        showToast('Connection error', 'error');
    }
}

const jobForm = document.getElementById('job-form');
if (jobForm) {
    jobForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!token) return showToast('Login required', 'error');

        const companyId = document.getElementById('job-company-id').value;
        const jobData = {
            title: document.getElementById('job-title').value,
            location: document.getElementById('job-location').value,
            salary: Number(document.getElementById('job-salary').value),
            description: document.getElementById('job-desc').value
        };

        try {
            const res = await authenticatedFetch(`${API_URL}/job/company/${companyId}/job/create`, {
                method: 'POST',
                body: JSON.stringify(jobData)
            });
            if (res.ok) {
                showToast('Job published successfully', 'success');
                window.location.href = 'jobs.html';
            } else {
                const data = await res.json();
                showToast(data.message || 'Server error', 'error');
            }
        } catch (err) { showToast('Server error', 'error'); }
    });
}

async function loadJobs() {
    let grid = document.getElementById('jobs-grid') || document.querySelector('.jobs-container');
    // Create grid container if it doesn't exist
    if (!grid) {
        const errorMsg = document.querySelector('.error-msg');
        if (errorMsg) {
            errorMsg.style.display = 'none';
            grid = document.createElement('div');
            grid.id = 'jobs-grid';
            grid.className = 'jobs-grid';
            errorMsg.parentNode.insertBefore(grid, errorMsg);
        } else {
            const contentDiv = document.querySelector('.content');
            if (contentDiv) {
                grid = document.createElement('div');
                grid.id = 'jobs-grid';
                grid.className = 'jobs-grid';
                contentDiv.appendChild(grid);
            }
        }
    }
    if (!grid) return;
    grid.innerHTML = '<div class="loader"></div>';
    try {
        const res = await fetch(`${API_URL}/job`);
        const data = await res.json();
        grid.innerHTML = '';
        if (data.jobs?.length > 0) {
            data.jobs.forEach(job => {
                const card = document.createElement('div');
                card.className = 'job-card';
                card.innerHTML = `
                    <div class="job-role">${job.title}</div>
                    <span class="job-company">${job.company?.name || 'Startup'}</span>
                    <div class="job-details">
                        <span><i class="fa-solid fa-location-dot"></i> ${job.location || 'Remote'}</span>
                        <span><i class="fa-solid fa-money-bill"></i> ${job.salary || 'Competitive Salary'}</span>
                    </div>
                    <button onclick="openApplyModal('${job._id}')" class="primary-btn" style="font-size:0.8rem">Apply</button>
                `;
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = `<p style="text-align:center; grid-column:1/-1">No jobs available</p>`;
        }
    } catch (err) { grid.innerHTML = `<p>Failed to load jobs</p>`; }
}

window.openApplyModal = (jobId) => {
    // Try new modal format first (apply-modal)
    const modal = document.getElementById('apply-modal');
    const jobIdInput = document.getElementById('apply-job-id');
    
    if (modal && jobIdInput) {
        jobIdInput.value = jobId;
        modal.style.display = 'flex';
        return;
    }
    
    // Fallback to old modal format (applyModal with class)
    const oldModal = document.getElementById('applyModal');
    if (oldModal) {
        oldModal.classList.add('active');
    }
};

const closeModalBtn = document.querySelector('.close-modal');
if (closeModalBtn) {
    closeModalBtn.onclick = () => {
        const modal = document.getElementById('apply-modal');
        if (modal) modal.classList.add('hidden');
    };
}

// Utilities
function showToast(msg, type = 'success') {
    const div = document.createElement('div');
    div.textContent = msg;
    div.style.position = 'fixed';
    div.style.bottom = '20px';
    div.style.right = '20px';
    div.style.padding = '1rem 2rem';
    div.style.background = type === 'success' ? 'var(--success)' : '#ef233c';
    div.style.color = 'white';
    div.style.borderRadius = '8px';
    div.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    div.style.zIndex = '2000';
    div.style.animation = 'fadeIn 0.3s';
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// Initial Load
const path = window.location.pathname;
if (path.includes('jobs.html')) {
    loadJobs();
}

// --- Forgot Password Logic ---
const forgotPasswordForm = document.getElementById('forgot-password-form');
if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('fp-email').value;
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Sending...';

        try {
            const res = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (res.ok) {
                showToast('Reset code sent!', 'success');
                // Redirect to reset-password page with email
                const userEmail = document.getElementById('fp-email').value;
                setTimeout(() => {
                    window.location.href = `reset-password.html?email=${encodeURIComponent(userEmail)}`;
                }, 1500);
            } else {
                showToast(data.message || 'Failed to send reset code', 'error');
            }
        } catch (err) {
            showToast('Server error', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = `Send Reset Code <i class="fa-solid fa-paper-plane"></i>`;
        }
    });
}

const resetPasswordForm = document.getElementById('reset-password-form');
if (resetPasswordForm) {
    resetPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('rp-email').value;
        const otp = document.getElementById('rp-otp').value;
        const password = document.getElementById('rp-password').value;
        const confirmPassword = document.getElementById('rp-confirm-password').value;

        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }

        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Resetting...';

        try {
            const res = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, password })
            });
            const data = await res.json();

            if (res.ok) {
                showToast('Password reset successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showToast(data.message || 'Failed to reset password', 'error');
            }
        } catch (err) {
            showToast('Server error', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = `Reset Password <i class="fa-solid fa-key"></i>`;
        }
    });
}

// Global logout function
function handleLogout() {
    token = null;
    SafeStorage.removeItem('token');
    updateNavbar();
    showToast('Logged out successfully', 'success');
    window.location.href = 'login.html';
}

// Make it global for inline onclick handlers
window.handleLogout = handleLogout;
