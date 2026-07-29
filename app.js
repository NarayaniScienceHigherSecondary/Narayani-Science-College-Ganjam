// --- UI Utilities ---

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
    
    toast.className = `toast flex items-center p-4 mb-4 text-white rounded-lg shadow-lg ${bgColor} max-w-sm`;
    toast.innerHTML = `
        <div class="text-sm font-normal">${message}</div>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function generateRandomPassword() {
    return Math.random().toString(36).slice(-8).toUpperCase();
}

function updateCollegeHeader() {
    const info = DB.getCollegeInfo();
    const navName = document.getElementById('college-name-nav');
    const navLogo = document.getElementById('college-logo-nav');
    const footerText = document.getElementById('footer-text');
    
    if (navName) navName.textContent = info.name;
    if (navLogo) {
        if (info.logoUrl) {
            navLogo.innerHTML = `<img src="${info.logoUrl}" class="w-full h-full object-cover rounded-full" alt="Logo">`;
            navLogo.classList.remove('bg-primary', 'text-white', 'flex', 'items-center', 'justify-center', 'font-bold', 'text-xl', 'p-2');
        } else {
            navLogo.innerHTML = info.name.charAt(0);
            navLogo.classList.add('bg-primary', 'text-white', 'flex', 'items-center', 'justify-center', 'font-bold', 'text-xl');
        }
    }
    if (footerText) {
        const currentYear = new Date().getFullYear();
        footerText.innerHTML = `&copy; ${currentYear} ${info.name}. All rights reserved.`;
    }
}

// --- Theme Toggle ---
const themeToggleBtn = document.getElementById('theme-toggle');
const htmlClassList = document.documentElement.classList;

// Initial call to set theme based on OS preference or localStorage
if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlClassList.add('dark');
} else {
    htmlClassList.remove('dark');
}

// Global Notice Functions
window.openPublicNoticeModal = (id) => {
    const notice = DB.getNotices().find(n => n.id === id);
    const info = DB.getCollegeInfo();
    if (!notice) return;
    
    const container = document.getElementById('publicNoticeModalContainer');
    container.innerHTML = `
        <div id="publicNoticeModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
            <div class="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
                <!-- Action Buttons Fixed Top Right -->
                <div class="absolute top-4 right-4 flex space-x-2 z-10 bg-white dark:bg-gray-800 rounded-full shadow-sm">
                    <button onclick="printNotice(${id})" class="w-8 h-8 flex items-center justify-center bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full transition cursor-pointer" title="Print Notice">
                        <i class="fas fa-print"></i>
                    </button>
                    <button onclick="document.getElementById('publicNoticeModal').remove()" class="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-full text-gray-600 dark:text-gray-300 transition cursor-pointer">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Scrollable Content -->
                <div class="p-8 pt-12 overflow-y-auto flex-grow">
                    <div class="text-center border-b dark:border-gray-700 pb-6 mb-6 flex flex-col items-center">
                        ${info.logoUrl ? `<img src="${info.logoUrl}" class="w-20 h-20 object-cover rounded-full mb-3 shadow-md" alt="Logo">` : `<div class="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center font-bold text-3xl mb-3 shadow-md">${info.name.charAt(0)}</div>`}
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-white uppercase tracking-wider">${info.name}</h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center justify-center"><i class="fas fa-map-marker-alt mr-2"></i> ${info.address}</p>
                    </div>
                    
                    <div class="mb-6">
                        <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-2 text-center underline decoration-primary decoration-2 underline-offset-4">${notice.title}</h3>
                        <p class="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">Date: ${notice.date}</p>
                        
                        <div class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            ${notice.content}
                        </div>
                    </div>
                    
                    <div class="mt-8 pt-4 border-t dark:border-gray-700 flex justify-between items-end">
                        <div>
                            <p class="text-sm font-semibold text-gray-800 dark:text-white">Copy to:</p>
                            <ul class="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 mt-1">
                                <li>Principal</li>
                                <li>All Teaching and Non-teaching staff</li>
                                <li>Student Dashboard</li>
                            </ul>
                        </div>
                        <div class="text-right">
                            <p class="text-sm text-gray-500 dark:text-gray-400">Published by</p>
                            <p class="font-bold text-gray-800 dark:text-white">${notice.author || 'Admin'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

window.printNotice = (id) => {
    const notice = DB.getNotices().find(n => n.id === id);
    const info = DB.getCollegeInfo();
    if (!notice) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Print Notice - ${notice.title}</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; line-height: 1.6; }
                .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
                .college-logo { width: 80px; height: 80px; object-fit: cover; border-radius: 50%; margin: 0 auto 15px; display: block; }
                .college-logo-fallback { width: 80px; height: 80px; background: #1e3a8a; color: white; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; }
                .college-name { font-size: 24px; font-weight: bold; text-transform: uppercase; margin: 0; color: #1e3a8a; }
                .college-location { font-size: 14px; color: #666; margin-top: 5px; }
                .notice-title { font-size: 20px; font-weight: bold; text-align: center; text-decoration: underline; margin-bottom: 10px; }
                .notice-date { text-align: center; font-size: 14px; color: #666; margin-bottom: 30px; }
                .notice-content { font-size: 16px; white-space: pre-wrap; margin-bottom: 50px; }
                .footer-container { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 50px; border-top: 1px solid #ddd; padding-top: 20px; }
                .copy-to-title { font-size: 14px; font-weight: bold; margin-bottom: 5px; }
                .copy-to-list { font-size: 14px; color: #666; margin: 0; padding-left: 20px; }
                .signature { text-align: right; }
                .signature-title { font-size: 14px; color: #666; margin: 0; }
                .signature-name { font-weight: bold; margin: 0; }
                @media print {
                    body { -webkit-print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                ${info.logoUrl ? `<img src="${info.logoUrl}" class="college-logo" alt="Logo">` : `<div class="college-logo-fallback">${info.name.charAt(0)}</div>`}
                <h1 class="college-name">${info.name}</h1>
                <p class="college-location">${info.address}</p>
            </div>
            
            <h2 class="notice-title">${notice.title}</h2>
            <p class="notice-date">Date: ${notice.date}</p>
            
            <div class="notice-content">${notice.content}</div>
            
            <div class="footer-container">
                <div class="copy-to">
                    <p class="copy-to-title">Copy to:</p>
                    <ul class="copy-to-list">
                        <li>Principal</li>
                        <li>All Teaching and Non-teaching staff</li>
                        <li>Student Dashboard</li>
                    </ul>
                </div>
                <div class="signature">
                    <p class="signature-title">Published by</p>
                    <p class="signature-name">${notice.author || 'Admin'}</p>
                </div>
            </div>
            
            <script>
                window.onload = function() { window.print(); window.close(); }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
};

themeToggleBtn.addEventListener('click', () => {
    htmlClassList.toggle('dark');
    if(htmlClassList.contains('dark')){
        localStorage.setItem('theme', 'dark');
    } else {
        localStorage.setItem('theme', 'light');
    }
});

// --- Authentication & Navigation ---

let currentUser = JSON.parse(sessionStorage.getItem('cms_currentUser')) || null;

function login(e) {
    e.preventDefault();
    const id = document.getElementById('userid').value.trim();
    const pass = document.getElementById('password').value.trim();
    
    const users = DB.getUsers();
    const user = users.find(u => u.id === id && u.password === pass);
    
    if (user) {
        currentUser = user;
        sessionStorage.setItem('cms_currentUser', JSON.stringify(user));
        showToast('Login successful!');
        document.getElementById('logout-btn').classList.remove('hidden');
        navigate(user.role);
    } else {
        showToast('Invalid User ID or Password', 'error');
    }
}

function logout() {
    currentUser = null;
    sessionStorage.removeItem('cms_currentUser');
    document.getElementById('logout-btn').classList.add('hidden');
    showToast('Logged out successfully');
    navigate('home');
}

function navigate(viewName, params = {}) {
    window.currentViewName = viewName;
    window.renderCurrentView = () => navigate(window.currentViewName);
    
    const appContent = document.getElementById('app-content');
    
    // Check Auth
    if (viewName !== 'home' && !currentUser) {
        navigate('home');
        return;
    }
    
    if(currentUser) {
        document.getElementById('logout-btn').classList.remove('hidden');
    }

    appContent.innerHTML = ''; // Clear current view
    
    switch (viewName) {
        case 'home':
            appContent.innerHTML = renderHomeView();
            setTimeout(() => {
                if(window.triggerTypewriter) window.triggerTypewriter(0);
                
                // Show Welcome Gallery Popup if images exist and not shown in this session
                const gallery = window._state?.gallery || [];
                if (gallery.length > 0 && !sessionStorage.getItem('welcomeGalleryShown')) {
                    showWelcomeGalleryPopup(gallery);
                }
            }, 100);
            break;
        case 'admin':
            appContent.innerHTML = renderAdminLayout(renderAdminDashboard());
            break;
        case 'admin_students':
            appContent.innerHTML = renderAdminLayout(renderAdminStudents());
            break;
        case 'admin_staff':
            appContent.innerHTML = renderAdminLayout(renderAdminStaff());
            break;
        case 'admin_formfillup':
            appContent.innerHTML = renderAdminLayout(renderAdminFormFillUp());
            setTimeout(() => {
                if (typeof renderAdminFormFillUpList === 'function') {
                    renderAdminFormFillUpList();
                }
            }, 50);
            break;
        case 'admin_reports':
            appContent.innerHTML = renderAdminLayout(renderAdminReports());
            break;
        case 'admin_notices':
            appContent.innerHTML = renderAdminLayout(renderAdminNotices());
            break;
        case 'admin_holidays':
            appContent.innerHTML = renderAdminLayout(renderAdminHolidays());
            break;
        case 'admin_credentials':
            appContent.innerHTML = renderAdminLayout(renderAdminCredentials());
            break;
        case 'admin_exams':
            appContent.innerHTML = renderAdminLayout(renderAdminExams());
            break;
        case 'admin_seating':
            appContent.innerHTML = renderAdminLayout(renderAdminSeating());
            break;
        case 'admin_attendance':
            content = renderAdminAttendance();
            appContent.innerHTML = renderAdminLayout(content);
            break;
        case 'admin_college':
            content = renderAdminCollegeInfo();
            appContent.innerHTML = renderAdminLayout(content);
            break;
        case 'admin_dcr':
            content = renderAdminDcr();
            appContent.innerHTML = renderAdminLayout(content);
            break;
        case 'admin_cashbook':
            content = renderAdminCashbook();
            appContent.innerHTML = renderAdminLayout(content);
            break;
        case 'admin_scholarships':
            content = renderAdminScholarships();
            appContent.innerHTML = renderAdminLayout(content);
            break;
        case 'student':
            appContent.innerHTML = renderStudentDashboard();
            break;
        case 'staff':
            appContent.innerHTML = renderStaffDashboard();
            break;
        case 'staff_tests':
            appContent.innerHTML = renderStaffTests();
            break;
        default:
            appContent.innerHTML = `<div class="p-8 text-center"><h1 class="text-2xl">Page Not Found</h1></div>`;
    }
    updateCollegeHeader();
}

// --- Views Rendering ---

// Home (Public Login)
function renderHomeView() {
    const info = DB.getCollegeInfo();
    const notices = DB.getNotices();
    const holidays = DB.getHolidays();
    const stats = info.stats;
    
    // Prep Carousel Data
    const leadershipSlides = [
        {
            name: info.principal,
            designation: "Principal",
            message: info.aboutUs || 'Welcome to our institution.',
            imageUrl: info.principalImageUrl
        },
        ...(info.leadershipProfiles || [])
    ];
    window.totalCarouselSlides = leadershipSlides.length;
    window.currentCarouselSlide = 0;

    return `
    <div class="w-full max-w-7xl mx-auto px-4 py-8 animate-fade-in">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <!-- Left Column: Login -->
        <div class="lg:col-span-1 flex flex-col gap-6">
            <div class="glass-card p-8">
                <div class="text-center mb-8">
                    <div class="w-20 h-20 mx-auto shadow-lg mb-4 rounded-full ${info.logoUrl ? '' : 'bg-primary text-white flex items-center justify-center font-bold text-4xl'}">
                        ${info.logoUrl ? `<img src="${info.logoUrl}" class="w-full h-full object-cover rounded-full" alt="Logo">` : info.name.charAt(0)}
                    </div>
                    <h1 class="text-2xl font-bold text-gray-800 dark:text-white">${info.name}</h1>
                    <p class="text-gray-500 dark:text-gray-400 mt-2">Login to your portal</p>
                </div>
                <form onsubmit="login(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User ID</label>
                        <input type="text" id="userid" required class="w-full px-4 py-2 rounded-lg input-glass dark:text-white placeholder-gray-400" placeholder="Enter Roll No or Staff ID">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                        <input type="password" id="password" required class="w-full px-4 py-2 rounded-lg input-glass dark:text-white placeholder-gray-400" placeholder="••••••••">
                    </div>
                    <div class="flex justify-between items-center text-sm">
                        <label class="flex items-center text-gray-600 dark:text-gray-400">
                            <input type="checkbox" class="mr-2 rounded text-primary"> Remember me
                        </label>
                        <a href="#" onclick="showToast('Come to the Office With Your Id Card And Reset your Password', 'info')" class="text-primary hover:text-accent font-medium">Forgot Password?</a>
                    </div>
                    <button type="submit" class="w-full py-3 bg-primary hover:bg-blue-800 text-white rounded-lg font-semibold transition-colors shadow-md">
                        Login Now
                    </button>
                </form>
            </div>
            
            <!-- College Info Quick View -->
            <div class="glass-card p-6">
                <h3 class="font-bold text-lg mb-4 flex items-center"><i class="fas fa-info-circle text-primary mr-2"></i>Contact Us</h3>
                <div class="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                    <p><i class="fas fa-map-marker-alt w-5 text-center mr-2"></i>${info.address}</p>
                    <p><i class="fas fa-phone w-5 text-center mr-2"></i>${info.contactNumber}</p>
                    <p><i class="fas fa-envelope w-5 text-center mr-2"></i>${info.email}</p>
                    <p><i class="fas fa-globe w-5 text-center mr-2"></i>${info.website}</p>
                    <p class="font-medium mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">Principal: ${info.principal}</p>
                </div>
            </div>
        </div>

        <!-- Right Column: Info -->
        <div class="lg:col-span-2 flex flex-col gap-6">
            <!-- Stats -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="glass-card p-6 text-center border-b-4 border-primary">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">Total Students</h4>
                    <p class="text-4xl font-bold text-gray-800 dark:text-white">${stats.totalStudents}</p>
                </div>
                <div class="glass-card p-6 text-center border-b-4 border-secondary">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">+2 First Year</h4>
                    <p class="text-4xl font-bold text-gray-800 dark:text-white">${stats.firstYear}</p>
                </div>
                <div class="glass-card p-6 text-center border-b-4 border-accent">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">+2 Second Year</h4>
                    <p class="text-4xl font-bold text-gray-800 dark:text-white">${stats.secondYear}</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                <!-- Notice Board -->
                <div class="glass-card p-6 flex flex-col h-96 relative overflow-hidden group">
                    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/50 dark:to-gray-900/50 z-10 pointer-events-none"></div>
                    <h3 class="font-bold text-xl mb-4 flex items-center text-primary dark:text-blue-400 z-20 relative">
                        <i class="fas fa-bullhorn mr-3"></i>Notice Board
                    </h3>
                    <div class="notice-scroll-container flex-grow pr-2">
                        <div class="notice-scroll-content">
                            ${notices.length ? notices.map(n => {
                                const isNew = n.createdAt && (Date.now() - new Date(n.createdAt).getTime() <= 48 * 60 * 60 * 1000);
                                return `
                                <div onclick="openPublicNoticeModal(${n.id})" class="cursor-pointer p-4 rounded-xl bg-gradient-to-br from-white/60 to-white/30 dark:from-gray-800/60 dark:to-gray-800/30 border border-white/40 dark:border-gray-700/50 shadow-sm backdrop-blur-md hover:shadow-md hover:scale-[1.02] transition-all duration-300">
                                    <div class="flex justify-between items-center">
                                        <h4 class="font-bold text-gray-800 dark:text-white leading-tight">
                                            ${n.pinned ? '<i class="fas fa-thumbtack text-secondary mr-2 text-xs"></i>' : ''}${n.title}
                                            ${isNew ? '<span class="bg-red-500 text-white text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ml-2 animate-pulse shadow-sm inline-block transform -translate-y-0.5">New</span>' : ''}
                                        </h4>
                                        <span class="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full whitespace-nowrap ml-2 shadow-sm">${n.date}</span>
                                    </div>
                                </div>
                            `}).join('') : '<p class="text-gray-500 text-center py-4">No recent notices.</p>'}
                        </div>
                    </div>
                </div>

                <!-- Holidays -->
                <div class="glass-card p-6 flex flex-col h-96 relative overflow-hidden group">
                    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/50 dark:to-gray-900/50 z-10 pointer-events-none"></div>
                    <h3 class="font-bold text-xl mb-4 flex items-center text-secondary dark:text-yellow-400 z-20 relative">
                        <i class="fas fa-calendar-alt mr-3"></i>Upcoming Holidays
                    </h3>
                    <div class="notice-scroll-container flex-grow pr-2">
                        <div class="notice-scroll-content">
                            ${holidays.length ? holidays.map(h => {
                                const isNew = h.createdAt && (Date.now() - new Date(h.createdAt).getTime() <= 48 * 60 * 60 * 1000);
                                return `
                                <div class="flex items-center p-3 rounded-xl bg-gradient-to-br from-white/60 to-white/30 dark:from-gray-800/60 dark:to-gray-800/30 border border-white/40 dark:border-gray-700/50 shadow-sm backdrop-blur-md hover:shadow-md hover:scale-[1.02] transition-all duration-300">
                                    <div class="w-12 h-12 rounded-lg bg-secondary/20 text-secondary flex flex-col items-center justify-center font-bold mr-4 shrink-0 shadow-inner">
                                        <span class="text-sm leading-tight uppercase tracking-wider">${new Date(h.date).toLocaleString('default', { month: 'short' })}</span>
                                        <span class="text-xl leading-tight">${new Date(h.date).getDate()}</span>
                                    </div>
                                    <div>
                                        <h4 class="font-bold text-gray-800 dark:text-white leading-tight">
                                            ${h.name}
                                            ${isNew ? '<span class="bg-red-500 text-white text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ml-2 animate-pulse shadow-sm inline-block transform -translate-y-0.5">New</span>' : ''}
                                        </h4>
                                    </div>
                                </div>
                            `}).join('') : '<p class="text-gray-500 text-center py-4">No upcoming holidays.</p>'}
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Map Placeholder -->
            ${info.mapsUrl && info.mapsUrl.includes('embed') ? `
                <div class="glass-card h-48 rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700">
                    <iframe src="${info.mapsUrl}" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
                </div>
            ` : `
                ${info.mapsUrl ? `<a href="${info.mapsUrl}" target="_blank" class="block">` : '<div>'}
                    <div class="glass-card p-2 h-48 flex items-center justify-center bg-gray-200 dark:bg-gray-800 overflow-hidden relative ${info.mapsUrl ? 'hover:shadow-xl transition-shadow cursor-pointer' : ''}">
                        <div class="absolute inset-0 bg-cover bg-center opacity-40 grayscale" style="background-image: url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1000');"></div>
                        <div class="relative z-10 flex flex-col items-center">
                            <i class="fas fa-map-marked-alt text-4xl text-primary mb-2 shadow-lg"></i>
                            <span class="font-semibold text-gray-800 dark:text-white px-4 py-1 bg-white/80 dark:bg-gray-900/80 rounded-full flex items-center gap-2">View on Google Maps ${info.mapsUrl ? '<i class="fas fa-external-link-alt text-xs"></i>' : ''}</span>
                        </div>
                    </div>
                ${info.mapsUrl ? `</a>` : '</div>'}
            `}
        </div>
        </div> <!-- End of Top Grid -->

        <!-- Fee Structure -->
        <div class="glass-card mb-12 p-8 border-t-4 border-accent animate-fade-in" style="animation-delay: 0.2s;">
            <h2 class="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center"><i class="fas fa-rupee-sign text-accent mr-3"></i>Fee Structure</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <!-- 1st Year -->
                <div class="bg-white/50 dark:bg-gray-800/50 p-6 rounded-xl shadow-inner border border-white/20 dark:border-gray-700/30">
                    <h3 class="text-xl font-bold text-primary dark:text-blue-400 mb-4 text-center border-b dark:border-gray-700 pb-2">+2 1st Year Admission Fee</h3>
                    <div class="overflow-x-auto">
                        <div class="overflow-x-auto w-full custom-scrollbar"><table class="w-full text-sm text-left">
                            <thead class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                                <tr>
                                    <th class="px-4 py-2 rounded-tl-lg">Category</th>
                                    <th class="px-4 py-2 text-right">Boys</th>
                                    <th class="px-4 py-2 text-right rounded-tr-lg">Girls</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200 dark:divide-gray-700 text-gray-800 dark:text-gray-300">
                                <tr>
                                    <td class="px-4 py-2 font-semibold">General</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.admission_1st_yr?.general_boys || '0'}</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.admission_1st_yr?.general_girls || '0'}</td>
                                </tr>
                                <tr>
                                    <td class="px-4 py-2 font-semibold">SC / ST</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.admission_1st_yr?.scst_boys || '0'}</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.admission_1st_yr?.scst_girls || '0'}</td>
                                </tr>
                            </tbody>
                        </table></div>
                    </div>
                </div>

                <!-- 2nd Year -->
                <div class="bg-white/50 dark:bg-gray-800/50 p-6 rounded-xl shadow-inner border border-white/20 dark:border-gray-700/30">
                    <h3 class="text-xl font-bold text-secondary dark:text-yellow-400 mb-4 text-center border-b dark:border-gray-700 pb-2">+2 2nd Year Readmission Fee</h3>
                    <div class="overflow-x-auto">
                        <div class="overflow-x-auto w-full custom-scrollbar"><table class="w-full text-sm text-left">
                            <thead class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                                <tr>
                                    <th class="px-4 py-2 rounded-tl-lg">Category</th>
                                    <th class="px-4 py-2 text-right">Boys</th>
                                    <th class="px-4 py-2 text-right rounded-tr-lg">Girls</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200 dark:divide-gray-700 text-gray-800 dark:text-gray-300">
                                <tr>
                                    <td class="px-4 py-2 font-semibold">General</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.readmission_2nd_yr?.general_boys || '0'}</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.readmission_2nd_yr?.general_girls || '0'}</td>
                                </tr>
                                <tr>
                                    <td class="px-4 py-2 font-semibold">SC / ST</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.readmission_2nd_yr?.scst_boys || '0'}</td>
                                    <td class="px-4 py-2 text-right">₹${info.feeStructure?.readmission_2nd_yr?.scst_girls || '0'}</td>
                                </tr>
                            </tbody>
                        </table></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Leadership Carousel -->
        <div class="glass-card mb-12 relative overflow-hidden group border-t-4 border-primary pb-10">
            <div id="leadershipCarousel" class="flex transition-transform duration-500 ease-in-out" style="width: ${leadershipSlides.length * 100}%;">
                ${leadershipSlides.map(slide => `
                    <div style="width: ${100 / leadershipSlides.length}%;" class="leadership-slide shrink-0 flex flex-col md:flex-row gap-8 items-center p-8">
                        <div class="w-48 h-48 md:w-64 md:h-64 shrink-0 rounded-2xl overflow-hidden shadow-xl border-4 border-white dark:border-gray-700 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                            ${slide.imageUrl ? `<img src="${slide.imageUrl}" class="w-full h-full object-cover" alt="${slide.name}">` : '<i class="fas fa-user-tie text-7xl text-gray-400"></i>'}
                        </div>
                        <div class="flex-grow text-center md:text-left">
                            <h2 class="text-3xl font-bold text-gray-800 dark:text-white mb-2">Leadership & Vision</h2>
                            <h3 class="text-xl font-semibold text-primary mb-1">${slide.name}</h3>
                            <h4 class="text-md font-medium text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wider">${slide.designation}</h4>
                            <p class="typewriter-text text-gray-600 dark:text-gray-300 leading-relaxed italic text-lg border-l-4 border-primary pl-4 min-h-[4rem]" data-text="${slide.message}">
                            </p>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            ${leadershipSlides.length > 1 ? `
                <button onclick="moveCarousel(-1)" class="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 dark:bg-gray-800/80 rounded-full shadow hover:bg-primary hover:text-white transition opacity-0 group-hover:opacity-100 flex items-center justify-center text-primary z-10 cursor-pointer">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button onclick="moveCarousel(1)" class="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 dark:bg-gray-800/80 rounded-full shadow hover:bg-primary hover:text-white transition opacity-0 group-hover:opacity-100 flex items-center justify-center text-primary z-10 cursor-pointer">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                    ${leadershipSlides.map((_, i) => `<div class="carousel-dot w-2 h-2 rounded-full transition-all ${i === 0 ? 'bg-primary scale-125' : 'bg-gray-300 dark:bg-gray-600'}"></div>`).join('')}
                </div>
            ` : ''}
        </div>

        <!-- Staff Directory -->
        <div class="mb-12">
            <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-white mb-8 relative inline-block left-1/2 -translate-x-1/2">
                Faculty & Staff Directory
                <div class="absolute -bottom-3 left-1/4 right-1/4 h-1 bg-primary rounded"></div>
            </h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <!-- Teaching Staff -->
                <div class="glass-card p-6 border-t-4 border-secondary">
                    <h3 class="text-xl font-bold mb-4 text-gray-800 dark:text-white flex items-center"><i class="fas fa-chalkboard-teacher text-secondary mr-2"></i> Teaching Staff</h3>
                    <div class="space-y-3">
                        ${DB.getStaff().filter(s => s.type === 'Teaching').map(s => `
                            <div class="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <div>
                                    <h4 class="font-bold text-gray-800 dark:text-white">${s.name}</h4>
                                    <span class="text-xs font-semibold text-primary px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30">${s.designation || 'Faculty'}</span>
                                </div>
                            </div>
                        `).join('') || '<p class="text-gray-500">No teaching staff records found.</p>'}
                    </div>
                </div>

                <!-- Non-Teaching Staff -->
                <div class="glass-card p-6 border-t-4 border-accent">
                    <h3 class="text-xl font-bold mb-4 text-gray-800 dark:text-white flex items-center"><i class="fas fa-users-cog text-accent mr-2"></i> Non-Teaching Staff</h3>
                    <div class="space-y-3">
                        ${DB.getStaff().filter(s => s.type === 'Non-Teaching').map(s => `
                            <div class="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <div>
                                    <h4 class="font-bold text-gray-800 dark:text-white">${s.name}</h4>
                                    <span class="text-xs font-semibold text-accent px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/30">${s.designation || 'Staff'}</span>
                                </div>
                            </div>
                        `).join('') || '<p class="text-gray-500">No non-teaching staff records found.</p>'}
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}

// Initialization (called by data.js when DB state is ready)
window.initApp = () => {
    window.appInitialized = true;
    updateCollegeHeader();
    if (currentUser) {
        navigate(currentUser.role);
    } else {
        navigate('home');
    }
};

// Show loading state initially
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('app-content').innerHTML = `
        <div class="flex flex-col items-center justify-center h-full min-h-[50vh]">
            <i class="fas fa-circle-notch fa-spin text-4xl text-primary mb-4"></i>
            <p class="text-xl font-semibold text-gray-700 dark:text-gray-300">Connecting to Server...</p>
        </div>
    `;
});

// Carousel Navigation
window.triggerTypewriter = (slideIndex) => {
    const slides = document.querySelectorAll('.leadership-slide');
    if (slides[slideIndex]) {
        const p = slides[slideIndex].querySelector('.typewriter-text');
        if (p) {
            const rawText = p.getAttribute('data-text') || '';
            const paragraphs = rawText.split(/\n+/).filter(Boolean);
            
            p.innerHTML = '';
            if(p.typingInterval) clearInterval(p.typingInterval);
            
            let pIndex = 0;
            let charIndex = 0;
            let currentSpan = null;

            p.typingInterval = setInterval(() => {
                if (pIndex < paragraphs.length) {
                    if (!currentSpan) {
                        currentSpan = document.createElement('span');
                        if (pIndex > 0) {
                            p.appendChild(document.createElement('br'));
                            p.appendChild(document.createElement('br'));
                        }
                        p.appendChild(currentSpan);
                    }
                    
                    if (charIndex < paragraphs[pIndex].length) {
                        currentSpan.textContent += paragraphs[pIndex].charAt(charIndex);
                        charIndex++;
                    } else {
                        pIndex++;
                        charIndex = 0;
                        currentSpan = null;
                    }
                } else {
                    clearInterval(p.typingInterval);
                }
            }, 35); // Medium speed
        }
    }
};

window.moveCarousel = (dir) => {
    if(!window.totalCarouselSlides) return;
    window.currentCarouselSlide = (window.currentCarouselSlide + dir + window.totalCarouselSlides) % window.totalCarouselSlides;
    
    const container = document.getElementById('leadershipCarousel');
    if(container) {
        const shiftPct = (window.currentCarouselSlide * (100 / window.totalCarouselSlides));
        container.style.transform = `translateX(-${shiftPct}%)`;
        
        const dots = document.querySelectorAll('.carousel-dot');
        dots.forEach((dot, i) => {
            dot.className = `carousel-dot w-2 h-2 rounded-full transition-all ${i === window.currentCarouselSlide ? 'bg-primary scale-125' : 'bg-gray-300 dark:bg-gray-600'}`;
        });
        
        // Trigger typewriter for the new slide
        if(window.triggerTypewriter) window.triggerTypewriter(window.currentCarouselSlide);
    }
};

// --- Welcome Gallery Popup ---
window.showWelcomeGalleryPopup = function(gallery) {
    if (!gallery || gallery.length === 0) return;
    
    sessionStorage.setItem('welcomeGalleryShown', 'true');
    
    const container = document.getElementById('welcomeGalleryModalContainer');
    
    let dotsHtml = '';
    let slidesHtml = '';
    
    gallery.forEach((img, index) => {
        slidesHtml += `
            <div class="welcome-gallery-slide absolute inset-0 transition-opacity duration-500 ${index === 0 ? 'opacity-100' : 'opacity-0'}" data-index="${index}">
                <img src="${img.url}" class="w-full h-full object-contain bg-black" alt="Welcome Image">
            </div>
        `;
        dotsHtml += `<div class="welcome-carousel-dot w-2 h-2 rounded-full cursor-pointer transition-all ${index === 0 ? 'bg-primary scale-125' : 'bg-gray-400'}" onclick="changeWelcomeGallerySlide(${index})"></div>`;
    });

    container.innerHTML = `
        <div id="welcomeGalleryModal" class="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center animate-fade-in p-4">
            <div class="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full shadow-2xl overflow-hidden relative border border-gray-200 dark:border-gray-700">
                <button onclick="closeWelcomeGalleryModal()" class="absolute top-4 right-4 z-20 w-10 h-10 bg-black/50 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors">
                    <i class="fas fa-times text-xl"></i>
                </button>
                
                <div class="relative w-full aspect-video bg-black">
                    ${slidesHtml}
                    
                    ${gallery.length > 1 ? `
                        <button onclick="moveWelcomeGallerySlide(-1)" class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-primary text-white rounded-full flex items-center justify-center transition-colors z-20">
                            <i class="fas fa-chevron-left text-xl"></i>
                        </button>
                        <button onclick="moveWelcomeGallerySlide(1)" class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-primary text-white rounded-full flex items-center justify-center transition-colors z-20">
                            <i class="fas fa-chevron-right text-xl"></i>
                        </button>
                    ` : ''}
                </div>
                
                ${gallery.length > 1 ? `
                    <div class="p-4 bg-white dark:bg-gray-800 flex justify-center space-x-2">
                        ${dotsHtml}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    window.currentWelcomeGallerySlide = 0;
    window.totalWelcomeGallerySlides = gallery.length;
    
    // Auto-slide every 3 seconds
    if (window.welcomeGalleryInterval) clearInterval(window.welcomeGalleryInterval);
    if (gallery.length > 1) {
        window.welcomeGalleryInterval = setInterval(() => {
            moveWelcomeGallerySlide(1);
        }, 3000);
    }
};

window.closeWelcomeGalleryModal = function() {
    if (window.welcomeGalleryInterval) {
        clearInterval(window.welcomeGalleryInterval);
    }
    const modal = document.getElementById('welcomeGalleryModal');
    if (modal) modal.remove();
};

window.changeWelcomeGallerySlide = function(index) {
    window.currentWelcomeGallerySlide = index;
    updateWelcomeGalleryUI();
};

window.moveWelcomeGallerySlide = function(direction) {
    let newIndex = window.currentWelcomeGallerySlide + direction;
    if (newIndex >= window.totalWelcomeGallerySlides) newIndex = 0;
    if (newIndex < 0) newIndex = window.totalWelcomeGallerySlides - 1;
    window.currentWelcomeGallerySlide = newIndex;
    updateWelcomeGalleryUI();
};

function updateWelcomeGalleryUI() {
    const slides = document.querySelectorAll('.welcome-gallery-slide');
    const dots = document.querySelectorAll('.welcome-carousel-dot');
    
    slides.forEach((s, i) => {
        if (i === window.currentWelcomeGallerySlide) {
            s.classList.remove('opacity-0');
            s.classList.add('opacity-100');
            s.classList.add('z-10');
            s.classList.remove('z-0');
        } else {
            s.classList.remove('opacity-100');
            s.classList.add('opacity-0');
            s.classList.add('z-0');
            s.classList.remove('z-10');
        }
    });
    
    dots.forEach((d, i) => {
        if (i === window.currentWelcomeGallerySlide) {
            d.classList.replace('bg-gray-400', 'bg-primary');
            d.classList.add('scale-125');
        } else {
            d.classList.replace('bg-primary', 'bg-gray-400');
            d.classList.remove('scale-125');
        }
    });
}
