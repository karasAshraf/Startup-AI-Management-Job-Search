const API_URL = 'http://localhost:5000';

// DOM Elements
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('main section');
const authTabs = document.querySelectorAll('.tab-btn');
const authForms = document.querySelectorAll('.auth-form');

// State
let token = localStorage.getItem('token');
let currentLang = localStorage.getItem('lang') || 'en';

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(currentLang);
    updateAuthState(); // Update navigation based on login state

    // Debug: Check server connection
    fetch(`${API_URL}/ping`)
        .then(r => r.json())
        .then(d => console.log('Server connection:', d))
        .catch(e => console.error('Server connection failed:', e));

    if (token) {
        document.getElementById('nav-dashboard')?.classList.remove('hidden');
        document.getElementById('nav-projects')?.classList.remove('hidden');
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('.nav-btn, .primary-btn').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
});

// Language Switcher
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        applyLanguage(lang);
    });
});

function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('lang', lang);

    if (lang === 'ar') document.body.classList.add('rtl');
    else document.body.classList.remove('rtl');

    document.querySelectorAll('.lang-btn').forEach(btn => {
        if (btn.getAttribute('data-lang') === lang) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    document.querySelectorAll('[data-en]').forEach(el => {
        el.textContent = el.getAttribute(`data-${lang}`);
    });

    document.querySelectorAll('[data-placeholder-en]').forEach(el => {
        el.placeholder = el.getAttribute(`data-placeholder-${lang}`);
    });

    const authBtn = document.getElementById('auth-btn');
    if (authBtn) {
        if (token) {
            authBtn.textContent = translations[lang].auth_logout;
        } else {
            authBtn.textContent = translations[lang].auth_login;
        }
    }
}

// Navigation - Removed showSection as we now use separate pages
// Navigation links are handled via href attributes

document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(currentLang);

    // Debug: Check server connection
    fetch(`${API_URL}/ping`)
        .then(r => r.json())
        .then(d => console.log('Server connection:', d))
        .catch(e => console.error('Server connection failed:', e));

    // Check if user is logged in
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
            // Check if there's a selectedCompanyId (viewing existing company report)
            const companyId = localStorage.getItem('selectedCompanyId');
            if (companyId) {
                fetchCompanyForReport(companyId);
            }
        }
    } else if (path.includes('create-job.html')) {
        if (!token) {
            window.location.href = 'login.html';
        } else {
            // Pre-fill companyId from localStorage
            const companyId = localStorage.getItem('selectedCompanyId');
            if (companyId) {
                document.getElementById('job-company-id').value = companyId;
                document.getElementById('job-title').value = translations[currentLang].job_title_default;
                document.getElementById('job-desc').value = translations[currentLang].job_desc_default;
                // Clear the stored companyId
                localStorage.removeItem('selectedCompanyId');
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

        // Close menu when clicking a link
        navLinks.querySelectorAll('.nav-btn, .primary-btn').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
});

const translations = {
    en: {
        reset_code_sent: "Reset code sent to your email",
        password_reset_success: "Password reset successful!",
        logout_success: "Logged out successfully",
        login_success: "Welcome back!",
        auth_login: "Login",
        auth_logout: "Logout",
        applied_success: "Application Sent!",
        verify_success: "Email verified! You can now login.",
        verification_failed: "Please verify your email",
        please_verify_email: "Please verify your email to login",
        email_not_verified: "Email not verified. A new OTP has been sent to your email.",
        job_publish_success: "Job Published Successfully!",
        company_launch_success: "Company Launched!",
        analysis_complete: "Analysis Complete",
        server_error: "Server error",
        connection_error: "Connection Error: AI Service Unavailable",
        account_created: "Account created! Please check your email for OTP.",
        no_companies: "No companies found.",
        no_jobs: "No jobs found.",
        applicants_for: "Applicants for",
        no_applicants: "No applicants yet.",
        signup_failed: "Signup failed",
        verification_failed: "Verification failed",
        login_required: "Please login first",
        startup_default: "Startup",
        industry_default: "Technology",
        company_desc_default: "A new innovative startup project.",
        strategic_analysis: "Strategic Analysis",
        job_title_default: "Operations Manager",
        job_desc_default: "Seeking a professional to manage daily operations as suggested in the AI report.",
        ai_unavailable: "AI Service Unavailable",
        remote_default: "Remote",
        competitive_salary: "Competitive",
        apply_now_btn: "Apply Now",
        no_jobs_available: "No jobs available yet. Be the first to hire!",
        failed_to_load_jobs: "Failed to load jobs.",
        login_to_apply: "Please login to apply",
        application_failed: "Application failed",
        note: "Cover Letter",
        email: "Email",
        accept: "Accept",
        reject: "Reject",
        username: "Candidate Name",
        phone: "Phone",
        skills: "Skills",
        assign_btn: "Assign & Send Email"
    },
    ar: {
        reset_code_sent: "تم إرسال رمز إعادة التعيين",
        password_reset_success: "تم إعادة تعيين كلمة المرور بنجاح",
        logout_success: "تم تسجيل الخروج بنجاح",
        login_success: "مرحباً بعودتك!",
        auth_login: "تسجيل الدخول",
        auth_logout: "خروج",
        applied_success: "تم إرسال الطلب بنجاح!",
        verify_success: "تم تفعيل الحساب! يمكنك الدخول الآن.",
        verification_failed: "برجاء تفعيل حسابك",
        please_verify_email: "برجاء تفعيل حسابك لتسجيل الدخول",
        email_not_verified: "لم يتم تفعيل البريد الإلكتروني. تم إرسال رمز جديد إلى بريدك الإلكتروني.",
        job_publish_success: "تم نشر الوظيفة بنجاح!",
        company_launch_success: "تم إطلاق الشركة بنجاح!",
        analysis_complete: "اكتمل التحليل الذكي",
        server_error: "خطأ في السيرفر",
        connection_error: "عفواً: خدمة الذكاء الاصطناعي غير متاحة حالياً",
        account_created: "تم إنشاء الحساب! برجاء مراجعة بريدك الإلكتروني",
        no_companies: "لا توجد شركات حتى الآن",
        no_jobs: "لا توجد وظائف حتى الآن",
        applicants_for: "المتقدمين لوظيفة",
        no_applicants: "لا يوجد متقدمين حتى الآن",
        signup_failed: "فشل إنشاء الحساب",
        verification_failed: "فشل تفعيل الحساب",
        login_required: "برجاء تسجيل الدخول أولاً",
        startup_default: "شركة ناشئة",
        industry_default: "برمجيات",
        company_desc_default: "مشروع شركة ناشئة مبتكر.",
        strategic_analysis: "التحليل الاستراتيجي",
        job_title_default: "مدير عمليات",
        job_desc_default: "مطلوب محترف لإدارة العمليات اليومية كما هو مقترح في التقرير.",
        ai_unavailable: "خدمة الذكاء الاصطناعي غير متاحة",
        remote_default: "عن بعد",
        competitive_salary: "راتب تنافسي",
        apply_now_btn: "قدم الآن",
        no_jobs_available: "لا توجد وظائف متاحة حالياً. كن أول من يوظف!",
        failed_to_load_jobs: "فشل تحميل الوظائف.",
        login_to_apply: "برجاء تسجيل الدخول للتقديم",
        application_failed: "فشل إرسال الطلب",
        note: "رسالة التقديم",
        email: "البريد الإلكتروني",
        accept: "قبول",
        reject: "رفض",
        username: "اسم المتقدم",
        phone: "رقم الهاتف",
        skills: "المهارات",
        assign_btn: "إسناد وإرسال الإيميل"
    }
};

document.getElementById('auth-btn')?.addEventListener('click', () => {
    if (token) {
        // Logout
        token = null;
        localStorage.removeItem('token');
        showToast(translations[currentLang].logout_success);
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

// Global logout function
function handleLogout() {
    token = null;
    localStorage.removeItem('token');
    document.getElementById('nav-auth-buttons')?.classList.remove('hidden');
    document.getElementById('nav-logout-button')?.classList.add('hidden');
    showToast(translations[currentLang]?.logout_success || 'Logged out successfully', 'success');
    window.location.href = 'login.html';
}

// Update auth state on page load
function updateAuthState() {
    const storedToken = localStorage.getItem('token');
    const authButtons = document.getElementById('nav-auth-buttons');
    const logoutButton = document.getElementById('nav-logout-button');
    
    if (storedToken) {
        token = storedToken;
        authButtons?.classList.add('hidden');
        logoutButton?.classList.remove('hidden');
    } else {
        token = null;
        authButtons?.classList.remove('hidden');
        logoutButton?.classList.add('hidden');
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
        const res = await fetch(`${API_URL}/company/${companyId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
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
        const res = await fetch(`${API_URL}/job/${jobId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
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
        const res = await fetch(`${API_URL}/company/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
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
            list.innerHTML = `<div class="empty-state"><p>${translations[currentLang].no_companies}</p><a href="create-company.html" class="primary-btn" style="margin-top:1rem;">+ Create Your First Company</a></div>`;
        }
    } catch (err) { list.innerHTML = `<div class="empty-state">${translations[currentLang].server_error}</div>`; }
}

// View company report - redirect to create-company page
window.viewCompanyReport = (companyId) => {
    localStorage.setItem('selectedCompanyId', companyId);
    window.location.href = 'create-company.html';
};

// Fetch company data for report view
async function fetchCompanyForReport(companyId) {
    try {
        const res = await fetch(`${API_URL}/company/${companyId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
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
            localStorage.removeItem('selectedCompanyId');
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
        const res = await fetch(`${API_URL}/job/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        list.innerHTML = '';
        if (data.jobs?.length > 0) {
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
            list.innerHTML = `<div class="empty-state"><p>${translations[currentLang].no_jobs}</p></div>`;
        }
    } catch (err) { list.innerHTML = `<div class="empty-state">${translations[currentLang].server_error}</div>`; }
}

async function viewApplicants(jobId, jobTitle) {
    const section = document.getElementById('applicants-detail-section');
    const list = document.getElementById('applicants-list');
    const displayTitle = (jobTitle && jobTitle !== 'undefined' && jobTitle !== 'undefined undefined') ? jobTitle : (translations[currentLang].job_title_default || 'Job');
    document.getElementById('dash-job-title-applicants').textContent = `${translations[currentLang].applicants_for} ${displayTitle}`;
    section.classList.remove('hidden');
    list.innerHTML = '<div class="loader"></div>';

    try {
        const res = await fetch(`${API_URL}/Application/job/${jobId}/applications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        list.innerHTML = '';
        if (res.ok && data.data?.length > 0) {
            data.data.forEach(app => {
                const user = app.user || {};
                let name = 'Candidate';
                if (user.firstName && user.lastName && user.firstName !== 'undefined' && user.lastName !== 'undefined') {
                    name = `${user.firstName} ${user.lastName}`;
                } else if (user.username && user.username !== 'undefined' && user.username !== 'undefined undefined') {
                    name = user.username;
                } else {
                    name = translations[currentLang].username;
                }

                list.innerHTML += `
                    <div class="applicant-card">
                        <div class="ai-header">
                            <div>
                                <h4>${name}</h4>
                                <p style="font-size: 0.7rem; color: var(--secondary); margin-top: 2px;">
                                    <i class="fa-solid fa-brain"></i> ${translations[currentLang].skills}: ${user.skills || '-'}
                                </p>
                            </div>
                            <span class="badge" style="background:${app.status === 'accepted' ? 'var(--success)' : (app.status === 'rejected' ? '#ef233c' : 'rgba(255,255,255,0.1)')}; color:white">${app.status}</span>
                        </div>
                        <div class="applicant-details-grid" style="margin-top: 1rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.8rem;">
                            <p><strong><i class="fa-regular fa-envelope"></i></strong> ${user.email || 'N/A'}</p>
                            <p><strong><i class="fa-solid fa-phone"></i></strong> ${user.phone || 'N/A'}</p>
                        </div>
                        <p style="margin-top: 1rem; font-size: 0.85rem; border-top: 1px solid var(--glass-border); padding-top: 0.5rem;">
                            <strong>${translations[currentLang].note}:</strong> ${app.coverLetter || '...'}
                        </p>
                        <div class="applicant-actions ${app.status !== 'pending' ? 'hidden' : ''}">
                            <button onclick="reviewApplication('${app._id}', 'accepted')" class="action-btn accept-btn">${translations[currentLang].accept}</button>
                            <button onclick="reviewApplication('${app._id}', 'rejected')" class="action-btn reject-btn">${translations[currentLang].reject}</button>
                        </div>
                    </div>
                `;
            });
        } else {
            list.innerHTML = `<p>${translations[currentLang].no_applicants}</p>`;
        }
    } catch (err) { list.innerHTML = translations[currentLang].server_error; }
}

async function reviewApplication(appId, decision) {
    try {
        const res = await fetch(`${API_URL}/Application/applications/${appId}/review`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ decision })
        });
        const data = await res.json();
        if (res.ok) {
            showToast(`Application ${decision}!`, 'success');
            loadDashboard();
            document.getElementById('applicants-detail-section').classList.add('hidden');
        } else {
            showToast(data.message || translations[currentLang].server_error, 'error');
        }
    } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
}

// --- Project Management Logic ---
async function loadMyTasks() {
    const tableBody = document.getElementById('task-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;"><div class="loader"></div></td></tr>';

    try {
        const res = await fetch(`${API_URL}/task`, {
            headers: { 'Authorization': `Bearer ${token}` }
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
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 3rem; color: var(--text-gray);"><i class="fa-solid fa-clipboard-list" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i> No tasks assigned yet.</td></tr>';
        }
    } catch (err) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--error);">Failed to load tasks. Please try again.</td></tr>';
        showToast('Connection error', 'error');
    }
}

async function updateTaskStatus(taskId, status) {
    try {
        const res = await fetch(`${API_URL}/task/${taskId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        if (res.ok) {
            showToast('Task updated successfully', 'success');
            loadMyTasks(); // Refresh to update colors
        } else {
            const error = await res.json();
            showToast(error.message || 'Failed to update', 'error');
        }
    } catch (err) {
        showToast('Server connection failed', 'error');
    }
}

const taskForm = document.getElementById('task-form');
if (taskForm) {
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Assigning...';

        const taskData = {
            employeeName: document.getElementById('task-emp-name').value,
            employeeEmail: document.getElementById('task-emp-email').value,
            projectName: document.getElementById('task-project').value,
            taskName: document.getElementById('task-name').value,
            expectedDuration: document.getElementById('task-duration').value
        };

        try {
            const res = await fetch(`${API_URL}/task`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(taskData)
            });
            if (res.ok) {
                showToast('Task assigned and email sent!');
                e.target.reset();
                loadMyTasks();
            } else {
                const data = await res.json();
                showToast(data.message || 'Failed to assign task', 'error');
            }
        } catch (err) { showToast('Server connection failed', 'error'); }
        finally {
            btn.disabled = false;
            btn.textContent = translations[currentLang].assign_btn;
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
        btn.innerHTML = `<span data-en="Logging in..." data-ar="جاري تسجيل الدخول...">Logging in...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;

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
                    showToast(data.message || translations[currentLang].please_verify_email, 'warning');
                } else {
                    // Login successful
                    token = data.data?.credentialsToken?.access_token || data.data.credentialsToken;
                    localStorage.setItem('token', token);
                    showToast(translations[currentLang].login_success, 'success');
                    window.location.href = 'dashboard.html';
                }
            } else {
                showToast(data.message || translations[currentLang].server_error, 'error');
            }
        } catch (err) { 
            showToast(translations[currentLang].server_error, 'error'); 
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<span data-en="Login" data-ar="دخول">Login</span> <i class="fa-solid fa-arrow-right"></i>`;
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
        const role = document.getElementById('signup-role').value;

        try {
            const res = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: userName, email, password, role })
            });
            const data = await res.json();

            if (res.ok) {
                showToast(translations[currentLang].account_created, 'success');
                document.getElementById('otp-email').value = email;
                document.getElementById('otp-modal').classList.remove('hidden');
            } else {
                showToast(data.message || translations[currentLang].signup_failed, 'error');
            }
        } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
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
                showToast(translations[currentLang].verify_success, 'success');
                document.getElementById('otp-modal').classList.add('hidden');
                // If on login page, redirect to login with success message
                if (window.location.pathname.includes('login.html')) {
                    showToast(translations[currentLang].login_success || 'Email verified! Please login.', 'success');
                } else {
                    authTabs[0]?.click();
                }
            } else {
                const data = await res.json();
                showToast(data.message || translations[currentLang].verification_failed, 'error');
            }
        } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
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
        if (!token) return showToast(translations[currentLang].login_required, 'error');

        let industry = document.getElementById('company-industry').value;
        if (industry === 'Other') industry = document.getElementById('other-industry').value;

        const companyData = {
            name: document.getElementById('company-name').value || `${translations[currentLang].startup_default} ${Math.floor(Math.random() * 1000)}`,
            industry: industry || translations[currentLang].industry_default,
            initialCapital: Number(document.getElementById('company-capital').value) || 100000,
            description: document.getElementById('company-desc').value || translations[currentLang].company_desc_default,
            companyEmail: `info@startup${Math.floor(Math.random() * 1000)}.com`
        };

        try {
            const res = await fetch(`${API_URL}/company/Create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(companyData)
            });
            const data = await res.json();
            if (res.ok) {
                showToast(translations[currentLang].company_launch_success, 'success');
                setupAISection(data.company || data);
                // Don't redirect, stay on page to show AI report section
            } else {
                showToast(data.message || translations[currentLang].server_error, 'error');
            }
        } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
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
        const res = await fetch(`${API_URL}/ai/company/${companyId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
            const reportText = typeof data.aiReport === 'string' ? data.aiReport : (data.aiReport?.rawAnalysis || '');
            reportContent.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit; background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px;">${reportText}</pre>`;
            showToast(translations[currentLang].analysis_complete, 'success');
        } else {
            reportContent.innerHTML = `<p style="color: #ef233c;">${data.message || translations[currentLang].ai_unavailable}</p>`;
            showToast(data.message || translations[currentLang].ai_unavailable, 'error');
        }
    } catch (err) {
        reportContent.innerHTML = `<p style="color: #ef233c;">${translations[currentLang].connection_error}</p>`;
        showToast(translations[currentLang].connection_error, 'error');
    }
}

const jobForm = document.getElementById('job-form');
if (jobForm) {
    jobForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!token) return showToast(translations[currentLang].login_required, 'error');

        const companyId = document.getElementById('job-company-id').value;
        const jobData = {
            title: document.getElementById('job-title').value,
            location: document.getElementById('job-location').value,
            salary: Number(document.getElementById('job-salary').value),
            description: document.getElementById('job-desc').value
        };

        try {
            const res = await fetch(`${API_URL}/job/company/${companyId}/job/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(jobData)
            });
            if (res.ok) {
                showToast(translations[currentLang].job_publish_success, 'success');
                window.location.href = 'jobs.html';
            } else {
                const data = await res.json();
                showToast(data.message || translations[currentLang].server_error, 'error');
            }
        } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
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
                    <span class="job-company">${job.company?.name || translations[currentLang].startup_default}</span>
                    <div class="job-details">
                        <span><i class="fa-solid fa-location-dot"></i> ${job.location || translations[currentLang].remote_default}</span>
                        <span><i class="fa-solid fa-money-bill"></i> ${job.salary || translations[currentLang].competitive_salary}</span>
                    </div>
                    <button onclick="openApplyModal('${job._id}')" class="primary-btn" style="font-size:0.8rem">${translations[currentLang].apply_now_btn}</button>
                `;
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = `<p style="text-align:center; grid-column:1/-1">${translations[currentLang].no_jobs_available}</p>`;
        }
    } catch (err) { grid.innerHTML = `<p>${translations[currentLang].failed_to_load_jobs}</p>`; }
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

const applyForm = document.getElementById('apply-form');
if (applyForm) {
    applyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!token) return showToast(translations[currentLang].login_to_apply, 'error');

        const jobId = document.getElementById('apply-job-id').value;
        const coverLetter = document.getElementById('apply-note').value;

        try {
            const res = await fetch(`${API_URL}/Application/jobs/${jobId}/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ coverLetter, cv: "https://example.com/cv.pdf" })
            });
            if (res.ok) {
                showToast(translations[currentLang].applied_success, 'success');
                // Hide modal - try both formats
                const modal = document.getElementById('apply-modal');
                const oldModal = document.getElementById('applyModal');
                if (modal) {
                    modal.style.display = 'none';
                    modal.classList.add('hidden');
                }
                if (oldModal) {
                    oldModal.classList.remove('active');
                }
            } else {
                const data = await res.json();
                showToast(data.message || translations[currentLang].application_failed, 'error');
            }
        } catch (err) { showToast(translations[currentLang].server_error, 'error'); }
    });
}

// --- User Profile ---
async function loadUserProfile() {
    try {
        const res = await fetch(`${API_URL}/user/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok && data.user) {
            const user = data.user;
            // Update navbar with user info if elements exist
            const userNameEl = document.getElementById('user-name');
            const userEmailEl = document.getElementById('user-email');
            const userRoleEl = document.getElementById('user-role');
            
            if (userNameEl) userNameEl.textContent = user.username || `${user.firstName} ${user.lastName}`;
            if (userEmailEl) userEmailEl.textContent = user.email;
            if (userRoleEl) userRoleEl.textContent = user.role;
            
            return user;
        }
    } catch (err) {
        console.error('Failed to load user profile:', err);
    }
    return null;
}

// Call loadUserProfile on page load if logged in
document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        loadUserProfile();
    }
});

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
        btn.innerHTML = `<span data-en="Sending..." data-ar="جاري الإرسال...">Sending...</span>`;

        try {
            const res = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (res.ok) {
                showToast(translations[currentLang].reset_code_sent || 'Reset code sent!', 'success');
                // Redirect to reset-password page with email
                const userEmail = document.getElementById('fp-email').value;
                setTimeout(() => {
                    window.location.href = `reset-password.html?email=${encodeURIComponent(userEmail)}`;
                }, 1500);
            } else {
                showToast(data.message || 'Failed to send reset code', 'error');
            }
        } catch (err) {
            showToast(translations[currentLang].server_error, 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<span data-en="Send Reset Code" data-ar="إرسال رمز التعيين">Send Reset Code</span> <i class="fa-solid fa-paper-plane"></i>`;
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
        btn.innerHTML = `<span data-en="Resetting..." data-ar="جاري إعادة التعيين...">Resetting...</span>`;

        try {
            const res = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, password })
            });
            const data = await res.json();

            if (res.ok) {
                showToast(translations[currentLang].password_reset_success || 'Password reset successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showToast(data.message || 'Failed to reset password', 'error');
            }
        } catch (err) {
            showToast(translations[currentLang].server_error, 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<span data-en="Reset Password" data-ar="إعادة تعيين">Reset Password</span> <i class="fa-solid fa-key"></i>`;
        }
    });
}

