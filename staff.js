// Staff Dashboard with 3-section layout

// Global Navigation State
window.currentStaffView = window.currentStaffView || 'dashboard';

window.navigateStaff = (view) => {
    window.currentStaffView = view;
    if (window.currentViewName === 'staff') {
        if (typeof setAppContent === 'function') {
            setAppContent(renderStaffDashboard());
        } else {
            const appElement = document.getElementById('app-content');
            if (appElement) appElement.innerHTML = renderStaffDashboard();
        }
    }
};

window.toggleStaffSidebar = () => {
    const sidebar = document.getElementById('staff-sidebar');
    const overlay = document.getElementById('staff-sidebar-overlay');
    if(sidebar && overlay) {
        sidebar.classList.toggle('-translate-x-full');
        overlay.classList.toggle('hidden');
    }
};

function renderStaffDashboard() {
    const staff = DB.getStaff().find(s => s.id === currentUser.id);
    if (!staff) return `<div class="p-8 text-center text-red-500">Staff Profile Not Found</div>`;

    const isTeaching = staff && staff.type === 'Teaching';
    const isPeon = staff && ((staff.post && staff.post.toLowerCase().includes('peon')) || (staff.designation && staff.designation.toLowerCase().includes('peon')));
    const isPrincipal = staff && staff.designation === 'Principal';

    // Build Sidebar HTML
    const navItems = [
        { id: 'dashboard', icon: 'fa-tachometer-alt', label: 'Dashboard', condition: true },
        { id: 'profile', icon: 'fa-user', label: 'My Profile', condition: true },
        { id: 'attendance', icon: 'fa-clipboard-check', label: 'Attendance', condition: isTeaching },
        { id: 'tests', icon: 'fa-file-alt', label: 'Class Tests', condition: isTeaching },
        { id: 'notices', icon: 'fa-bullhorn', label: 'Notices', condition: true },
        { id: 'principal', icon: 'fa-crown', label: 'Principal Powers', condition: isPrincipal },
        { id: 'logout', icon: 'fa-sign-out-alt', label: 'Logout', condition: true, isLogout: true }
    ];

    const sidebarContent = navItems
        .filter(item => item.condition)
        .map(item => {
            const isActive = window.currentStaffView === item.id;
            const activeClasses = isActive 
                ? 'bg-blue-50 text-primary dark:bg-gray-800 dark:text-blue-400 font-bold border-r-4 border-primary' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-primary transition-colors';
            
            const clickHandler = item.isLogout 
                ? 'logout()' 
                : `navigateStaff('${item.id}'); if(window.innerWidth < 1024) toggleStaffSidebar();`;
                
            return `
                <button onclick="${clickHandler}" class="w-full flex items-center px-6 py-3.5 text-left ${activeClasses}">
                    <i class="fas ${item.icon} w-6 text-center mr-3 ${isActive ? 'text-primary' : 'text-gray-400'}"></i>
                    <span class="flex-1">${item.label}</span>
                </button>
            `;
        }).join('');

    const sidebar = `
        <!-- Sidebar Overlay for Mobile -->
        <div id="staff-sidebar-overlay" onclick="toggleStaffSidebar()" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 hidden lg:hidden"></div>
        
        <!-- Sidebar -->
        <aside id="staff-sidebar" class="fixed inset-y-0 left-0 transform -translate-x-full lg:relative lg:translate-x-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 transition-transform duration-300 ease-in-out flex flex-col shadow-2xl lg:shadow-none h-full shrink-0">
            <div class="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                        ${staff.name.charAt(0)}
                    </div>
                    <div>
                        <h2 class="font-bold text-gray-800 dark:text-white text-sm truncate w-32">${staff.name}</h2>
                        <p class="text-xs text-gray-500">${staff.designation || staff.type}</p>
                    </div>
                </div>
                <button onclick="toggleStaffSidebar()" class="lg:hidden text-gray-500">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>
            
            <nav class="flex-1 overflow-y-auto py-4 custom-scrollbar">
                ${sidebarContent}
            </nav>
        </aside>
    `;

    const header = `
        <header class="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30 shrink-0">
            <div class="flex items-center justify-between px-4 py-3">
                <div class="flex items-center">
                    <button onclick="toggleStaffSidebar()" class="mr-4 lg:hidden text-gray-600 dark:text-gray-300 hover:text-primary focus:outline-none">
                        <i class="fas fa-bars text-xl"></i>
                    </button>
                    <h1 class="text-xl font-bold text-gray-800 dark:text-white">Staff Portal</h1>
                </div>
                <div class="flex items-center space-x-4">
                    <button onclick="toggleTheme()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">
                        <i class="fas fa-moon"></i>
                    </button>
                </div>
            </div>
        </header>
    `;

    return `
        <div class="flex h-[100dvh] bg-gray-50 dark:bg-gray-950 font-sans overflow-hidden">
            ${sidebar}
            <div class="flex-1 flex flex-col h-full overflow-hidden w-full relative z-0">
                ${header}
                <main class="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
                    <div class="max-w-6xl mx-auto w-full animate-fade-in">
                        ${renderStaffContent(staff, isTeaching, isPeon, isPrincipal)}
                    </div>
                </main>
            </div>
        </div>
        
        <!-- Modals are kept outside the main layout flow -->
        ${renderStaffModals(isTeaching, isPrincipal)}
    `;
}

function renderStaffContent(staff, isTeaching, isPeon, isPrincipal) {
    switch(window.currentStaffView) {
        case 'dashboard': return renderStaffDashboardHome(staff, isTeaching, isPeon);
        case 'profile': return renderStaffProfile(staff);
        case 'notices': return renderStaffNotices();
        case 'attendance': return renderStaffAttendance(isTeaching);
        case 'tests': return renderStaffTests(isTeaching);
        case 'principal': return renderStaffPrincipalPowers(isPrincipal);
        default: return renderStaffDashboardHome(staff, isTeaching, isPeon);
    }
}

// ------------------------------------------------------------------------------------------
// VIEWS
// ------------------------------------------------------------------------------------------

function renderStaffDashboardHome(staff, isTeaching, isPeon) {
    return `
        <div class="w-full rounded-3xl mb-8 p-8 md:p-12 relative overflow-hidden shadow-xl bg-gradient-to-br from-indigo-900 via-primary to-purple-900 text-white flex flex-col md:flex-row items-center justify-between group">
            <div class="absolute inset-0 bg-black opacity-10"></div>
            <div class="absolute -top-24 -right-24 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            
            <div class="relative z-10 text-center md:text-left mb-6 md:mb-0">
                <h1 class="text-4xl md:text-5xl font-extrabold mb-2 tracking-tight">Welcome, <span class="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500">${(staff.name || 'Staff').split(' ')[0]}</span>!</h1>
                <p class="text-indigo-200 text-lg">${staff.designation ? staff.designation : staff.type + ' Staff'} - ID: ${staff.id}</p>
            </div>
            <div class="relative z-10 flex space-x-3 mt-4 md:mt-0 text-right">
                 <p class="text-sm font-medium opacity-80">${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div class="glass-card p-6 flex items-center hover:shadow-lg transition cursor-pointer" onclick="navigateStaff('profile')">
                <div class="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl mr-4">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div>
                    <h3 class="font-bold text-gray-800 dark:text-white">My Profile</h3>
                    <p class="text-sm text-gray-500">View your details</p>
                </div>
            </div>
            
            <div class="glass-card p-6 flex items-center hover:shadow-lg transition cursor-pointer" onclick="navigateStaff('notices')">
                <div class="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xl mr-4">
                    <i class="fas fa-bullhorn"></i>
                </div>
                <div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Notices</h3>
                    <p class="text-sm text-gray-500">${DB.getNotices().length} Notices available</p>
                </div>
            </div>
            
            ${isTeaching ? `
            <div class="glass-card p-6 flex items-center hover:shadow-lg transition cursor-pointer" onclick="navigateStaff('attendance')">
                <div class="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xl mr-4">
                    <i class="fas fa-clipboard-check"></i>
                </div>
                <div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Attendance</h3>
                    <p class="text-sm text-gray-500">Mark student attendance</p>
                </div>
            </div>
            <div class="glass-card p-6 flex items-center hover:shadow-lg transition cursor-pointer" onclick="navigateStaff('tests')">
                <div class="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xl mr-4">
                    <i class="fas fa-file-alt"></i>
                </div>
                <div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Class Tests</h3>
                    <p class="text-sm text-gray-500">Manage test marks</p>
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

function renderStaffProfile(staff) {
    return `
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6">Staff Profile</h2>
        <div class="glass-card overflow-hidden">
            <div class="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
            <div class="px-6 pb-6 relative">
                <div class="flex justify-between items-end -mt-16 mb-6">
                    <div class="w-32 h-32 bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg border-4 border-white dark:border-gray-900">
                        ${staff.imageUrl ? 
                            `<img src="${staff.imageUrl}" class="w-full h-full rounded-full object-cover">` : 
                            `<div class="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-4xl text-gray-400">
                                <i class="fas fa-user"></i>
                            </div>`
                        }
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Name</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.name}</p>
                    </div>
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Staff ID</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.id}</p>
                    </div>
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Designation</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.designation || '-'}</p>
                    </div>
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Staff Type</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.type}</p>
                    </div>
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Mobile No</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.mobile || '-'}</p>
                    </div>
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Email</h3>
                        <p class="font-medium text-gray-900 dark:text-white text-lg">${staff.email || '-'}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderStaffNotices() {
    const notices = DB.getNotices();
    return `
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6">College Notices</h2>
        <div class="glass-card p-6">
            <div class="space-y-4">
                ${notices.length ? notices.map(n => {
                    const isNew = n.createdAt && (Date.now() - new Date(n.createdAt).getTime() <= 48 * 60 * 60 * 1000);
                    return `
                <div onclick="openPublicNoticeModal('${n.id}')" class="cursor-pointer p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border-l-4 border-primary hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                    <h4 class="font-semibold text-gray-800 dark:text-white mb-1">
                        ${n.title}
                        ${isNew ? '<span class="bg-red-500 text-white text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ml-2 animate-pulse shadow-sm inline-block transform -translate-y-0.5">New</span>' : ''}
                    </h4>
                    <span class="text-xs text-gray-500">${n.date}</span>
                </div>
            `}).join('') : '<p class="text-gray-500">No notices available.</p>'}
            </div>
        </div>
    `;
}

function renderStaffAttendance(isTeaching) {
    if(!isTeaching) return `<div class="p-8 text-center text-red-500">Access Denied</div>`;
    
    return `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Mark Attendance</h2>
            <button onclick="document.getElementById('attendanceModal').classList.remove('hidden')" class="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-blue-800 transition shadow-sm">
                <i class="fas fa-plus mr-2"></i> New Attendance
            </button>
        </div>
        <div class="glass-card p-6">
            <h3 class="text-lg font-bold mb-4 text-gray-800 dark:text-white">Recent Attendance Logs</h3>
            ${renderRecentAttendanceLogs(currentUser.id)}
        </div>
    `;
}

function renderStaffTests(isTeaching) {
    if(!isTeaching) return `<div class="p-8 text-center text-red-500">Access Denied</div>`;
    
    const staffTests = DB.getClassTests().filter(t => t.staffId === currentUser.id);
    
    return `
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Manage Class Tests</h2>
            <button onclick="document.getElementById('createTestModal').classList.remove('hidden')" class="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-blue-800 transition shadow-sm">
                <i class="fas fa-plus mr-2"></i> Create New Test
            </button>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${staffTests.map(test => `
                <div class="glass-card p-6 border-t-4 border-primary relative group">
                    <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
                        <button onclick="handleDeleteTest('${test.id}')" class="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-full" title="Delete Test">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="flex justify-between items-start mb-4">
                        <h4 class="font-bold text-lg text-gray-800 dark:text-white">${test.subjectName}</h4>
                        <span class="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300">${test.targetYear || 'All'}</span>
                    </div>
                    <div class="text-sm text-gray-600 dark:text-gray-400 space-y-2 mb-6">
                        <p><i class="far fa-calendar-alt w-5"></i> ${test.date}</p>
                        <p><i class="fas fa-star w-5"></i> Max Marks: ${test.totalMarks}</p>
                        <p><i class="fas fa-users w-5"></i> Entries: ${Object.keys(test.results).length}</p>
                        <p><i class="fas fa-globe w-5"></i> Status: <span class="font-bold ${test.isPublished ? 'text-green-500' : 'text-yellow-500'}">${test.isPublished ? 'Published' : 'Draft'}</span></p>
                    </div>
                    <button onclick="openTestMarksModal('${test.id}')" class="w-full px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-white rounded-lg transition font-medium">
                        ${test.isPublished ? '<i class="fas fa-eye mr-2"></i> View Marks' : '<i class="fas fa-edit mr-2"></i> Edit Marks'}
                    </button>
                </div>
            `).join('')}
            ${staffTests.length === 0 ? '<div class="col-span-full p-8 text-center text-gray-500 glass-card">No class tests created yet.</div>' : ''}
        </div>
    `;
}

function renderStaffPrincipalPowers(isPrincipal) {
    if(!isPrincipal) return `<div class="p-8 text-center text-red-500">Access Denied</div>`;
    
    return `
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
            <i class="fas fa-crown text-yellow-500 mr-3"></i> Principal Powers
        </h2>
        
        <div class="glass-card p-6 flex flex-col md:flex-row gap-4 items-center justify-between border-l-4 border-yellow-500 mb-6">
            <div>
                <h4 class="font-bold text-lg text-gray-800 dark:text-white">Export Student Credentials</h4>
                <p class="text-sm text-gray-600 dark:text-gray-400">Download the Excel list of student IDs and system passwords by year.</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
                <button onclick="exportStudentCredentials('+2 1st year')" class="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-md transition font-bold flex items-center whitespace-nowrap">
                    <i class="fas fa-file-excel mr-2"></i> 1st Year
                </button>
                <button onclick="exportStudentCredentials('+2 2nd year')" class="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-md transition font-bold flex items-center whitespace-nowrap">
                    <i class="fas fa-file-excel mr-2"></i> 2nd Year
                </button>
            </div>
        </div>
        
        <div class="glass-card p-6 flex flex-col md:flex-row gap-4 items-center justify-between border-l-4 border-yellow-500">
            <div>
                <h4 class="font-bold text-lg text-gray-800 dark:text-white">Student Portals Access</h4>
                <p class="text-sm text-gray-600 dark:text-gray-400">View any student's dashboard and data exactly as they see it.</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2 items-center">
                <select id="impersonateYear" class="px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                    <option value="+2 1st year">+2 1st year</option>
                    <option value="+2 2nd year">+2 2nd year</option>
                </select>
                <input type="text" id="impersonateRoll" placeholder="Roll Number (e.g. 101)" class="px-4 py-2 w-48 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <button onclick="impersonateStudent()" class="px-4 py-2 bg-yellow-500 text-white font-bold rounded-lg hover:bg-yellow-600 transition shadow-sm whitespace-nowrap">
                    <i class="fas fa-sign-in-alt mr-2"></i> View Dashboard
                </button>
            </div>
            <div id="impersonateError" class="hidden mt-2 p-3 bg-red-100 text-red-700 rounded text-sm font-bold w-full"></div>
        </div>
    `;
}

// ------------------------------------------------------------------------------------------
// MODALS & HELPER LOGIC (Preserved exactly as original)
// ------------------------------------------------------------------------------------------

function renderStaffModals(isTeaching, isPrincipal) {
    if (!isTeaching) return '';
    return `
        <!-- Mark Attendance Modal -->
        <div id="attendanceModal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div class="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-4xl w-full shadow-2xl max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                    <h3 class="text-xl font-bold text-gray-800 dark:text-white">Mark Daily Attendance</h3>
                        <div class="flex items-center space-x-2">
                            <select id="attTargetYear" class="px-3 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="" disabled selected>Select Year</option>
                                <option value="+2 1st year">+2 1st year</option>
                                <option value="+2 2nd year">+2 2nd year</option>
                            </select>
                            <select id="attSubject" class="px-3 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white w-40" required>
                                <option value="" disabled selected>Select Subject</option>
                            </select>
                            <button onclick="generateAttendanceList()" class="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-blue-800">Fetch</button>
                        </div>
                </div>
                
                <div class="flex-1 overflow-y-auto mb-6 custom-scrollbar">
                    <div id="attendanceListContainer" class="hidden">
                        <div class="flex justify-between items-center mb-4 bg-gray-100 dark:bg-gray-700 p-3 rounded">
                            <span class="font-bold text-gray-700 dark:text-gray-300" id="attDateDisplay">Date: ${new Date().toISOString().split('T')[0]}</span>
                            <div class="space-x-4">
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="globalAtt" value="Present" onclick="markAllAttendance('Present')" class="text-green-500 focus:ring-green-500">
                                    <span class="ml-2 text-sm font-medium text-green-600">Mark All Present</span>
                                </label>
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="globalAtt" value="Absent" onclick="markAllAttendance('Absent')" class="text-red-500 focus:ring-red-500">
                                    <span class="ml-2 text-sm font-medium text-red-600">Mark All Absent</span>
                                </label>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" id="attStudentsGrid">
                            <!-- Injected by JS -->
                        </div>
                    </div>
                </div>
                
                <div class="flex justify-end space-x-3 border-t dark:border-gray-700 pt-4 mt-auto">
                    <button type="button" onclick="document.getElementById('attendanceModal').classList.add('hidden')" class="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 dark:bg-gray-800 rounded-lg transition font-medium">Cancel</button>
                    <button onclick="submitAttendance()" id="submitAttBtn" class="hidden px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 transition font-bold shadow">Submit Attendance</button>
                </div>
            </div>
        </div>

        <!-- Create Class Test Modal -->
        <div id="createTestModal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div class="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
                <h3 class="text-xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Schedule Class Test</h3>
                <form onsubmit="handleCreateTest(event)">
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Subject Name</label>
                            <input type="text" id="testSubject" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="e.g. English Grammar">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Target Year (Optional)</label>
                            <select id="testTargetYear" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="">All Students</option>
                                <option value="+2 1st year">+2 1st year</option>
                                <option value="+2 2nd year">+2 2nd year</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Total Marks</label>
                            <input type="number" id="testMarks" required min="1" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="e.g. 50">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Date of Test</label>
                            <input type="date" id="testDate" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        </div>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" onclick="document.getElementById('createTestModal').classList.add('hidden')" class="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 dark:bg-gray-800 rounded-lg">Cancel</button>
                        <button type="submit" class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800">Create Test</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Enter/View Marks Modal -->
        <div id="testMarksModal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div class="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-3xl w-full shadow-2xl max-h-[90vh] flex flex-col">
                <h3 class="text-xl font-bold mb-4 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2" id="testMarksTitle">Marks</h3>
                
                <div class="flex-1 overflow-y-auto custom-scrollbar pr-2">
                    <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
                        <thead class="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 sticky top-0">
                            <tr>
                                <th class="px-4 py-3">Roll No</th>
                                <th class="px-4 py-3">Student Name</th>
                                <th class="px-4 py-3">Marks Obtained</th>
                            </tr>
                        </thead>
                        <tbody id="testMarksBody" class="divide-y divide-gray-200 dark:divide-gray-700 text-gray-800 dark:text-gray-300">
                        </tbody>
                    </table></div>
                </div>
                <div class="mt-4 pt-4 border-t dark:border-gray-700 flex justify-end space-x-3" id="testMarksActions">
                    <!-- Buttons injected via JS -->
                </div>
            </div>
        </div>
    `;
}

// Logic implementations

window.generateAttendanceList = () => {
    const year = document.getElementById('attTargetYear').value;
    const subject = document.getElementById('attSubject').value;
    if(!year) return showToast('Please select a target year');
    if(!subject) return showToast('Please select a subject');

    const today = new Date().toISOString().split('T')[0];
    const existingLog = DB.getAttendance().find(a => a.date === today && a.year === year && a.subject === subject);
    
    if (existingLog) {
        showToast('Attendance for this subject is already submitted today.', 'error');
        document.getElementById('attendanceListContainer').classList.add('hidden');
        document.getElementById('submitAttBtn').classList.add('hidden');
        return;
    }

    const students = DB.getStudents().filter(s => s.year === year);
    if(students.length === 0) {
        showToast('No students found for ' + year);
        return;
    }

    // Auto-select correct optional subjects logic based on what the staff is teaching
    let filteredStudents = students;
    if (subject !== 'MIL ODIA' && subject !== 'English') {
        const isOptional = ['Odia Optional', 'Education', 'Economics'].includes(subject);
        if (isOptional) {
            filteredStudents = students.filter(s => s.optionalSubject1 === subject || s.optionalSubject2 === subject);
        } else {
             filteredStudents = students.filter(s => s.subject1 === subject || s.subject2 === subject || s.subject3 === subject || s.subject4 === subject || s.subject5 === subject);
        }
    }

    if(filteredStudents.length === 0) {
        showToast('No students have opted for ' + subject);
        return;
    }

    const grid = document.getElementById('attStudentsGrid');
    grid.innerHTML = filteredStudents.map(s => `
        <div class="flex items-center justify-between p-3 border rounded-lg dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm">
            <div class="overflow-hidden">
                <p class="font-bold text-sm truncate">${s.name}</p>
                <p class="text-xs text-gray-500">${s.rollNo}</p>
            </div>
            <div class="flex space-x-2 shrink-0">
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="att_${s.rollNo}" value="Present" class="text-green-500 focus:ring-green-500">
                    <span class="ml-1 text-xs font-medium text-green-600">P</span>
                </label>
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="att_${s.rollNo}" value="Absent" class="text-red-500 focus:ring-red-500">
                    <span class="ml-1 text-xs font-medium text-red-600">A</span>
                </label>
            </div>
        </div>
    `).join('');

    document.getElementById('attendanceListContainer').classList.remove('hidden');
    document.getElementById('submitAttBtn').classList.remove('hidden');
};

window.markAllAttendance = (status) => {
    const radios = document.querySelectorAll(`input[type="radio"][value="${status}"]`);
    radios.forEach(r => r.checked = true);
};

window.submitAttendance = () => {
    const year = document.getElementById('attTargetYear').value;
    const subject = document.getElementById('attSubject').value;
    const date = new Date().toISOString().split('T')[0];
    
    // Check lock one more time before submitting to prevent race conditions
    const isLocked = DB.getAttendance().some(a => a.date === date && a.year === year && a.subject === subject);
    if(isLocked) {
        showToast('Submission blocked: Attendance for this subject is already logged today.', 'error');
        document.getElementById('attendanceModal').classList.add('hidden');
        return;
    }

    const studentDivs = document.querySelectorAll('#attStudentsGrid > div');
    const records = [];
    let allMarked = true;

    studentDivs.forEach(div => {
        const rollNo = div.querySelector('.text-xs.text-gray-500').innerText;
        const checked = div.querySelector(`input[name="att_${rollNo}"]:checked`);
        if(!checked) allMarked = false;
        else records.push({ rollNo, status: checked.value });
    });

    if(!allMarked) {
        showToast('Please mark attendance for all students shown on the list');
        return;
    }

    DB.addAttendance({
        id: 'ATT_' + Date.now(),
        date,
        year,
        subject,
        staffId: currentUser.id,
        records
    });

    showToast(`Attendance for ${subject} submitted successfully!`);
    document.getElementById('attendanceModal').classList.add('hidden');
    document.getElementById('attendanceListContainer').classList.add('hidden');
    document.getElementById('submitAttBtn').classList.add('hidden');
    navigateStaff('attendance'); // Refresh the view
};

function renderRecentAttendanceLogs(staffId) {
    const logs = DB.getAttendance().filter(a => a.staffId === staffId).sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    if(logs.length === 0) return '<p class="text-gray-500">No recent attendance records.</p>';

    return `
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm whitespace-nowrap">
                <thead class="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                    <tr>
                        <th class="px-4 py-3 rounded-tl-lg">Date</th>
                        <th class="px-4 py-3">Year</th>
                        <th class="px-4 py-3">Subject</th>
                        <th class="px-4 py-3 rounded-tr-lg">Summary</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                    ${logs.map(log => {
                        const total = log.records.length;
                        const present = log.records.filter(r => r.status === 'Present').length;
                        return `
                        <tr>
                            <td class="px-4 py-3 font-medium">${log.date}</td>
                            <td class="px-4 py-3">${log.year}</td>
                            <td class="px-4 py-3">${log.subject}</td>
                            <td class="px-4 py-3"><span class="text-green-600 font-bold">${present}</span> / ${total} Present</td>
                        </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Attach to window object for HTML onclick attributes
window.handleCreateTest = function(e) {
    e.preventDefault();
    const test = {
        id: 'CT_' + Date.now(),
        staffId: currentUser.id,
        subjectName: document.getElementById('testSubject').value,
        targetYear: document.getElementById('testTargetYear').value,
        totalMarks: parseInt(document.getElementById('testMarks').value),
        date: document.getElementById('testDate').value,
        isPublished: false,
        results: {}
    };
    DB.saveClassTest(test);
    
    DB.addNotice({
        title: `Class Test Scheduled: ${test.subjectName}`,
        content: `A new class test for ${test.subjectName} has been scheduled on ${test.date} by ${currentUser.name}. ${test.targetYear ? `This is for students in ${test.targetYear}.` : ''}`,
        author: currentUser.name,
        date: new Date().toISOString().split('T')[0],
        pinned: false
    });
    
    showToast('Class test created successfully!');
    document.getElementById('createTestModal').classList.add('hidden');
    navigateStaff('tests');
};

window.handleDeleteTest = function(id) {
    if(confirm('Delete this class test? This will remove all associated marks.')) {
        DB.deleteClassTest(id);
        showToast('Class test deleted');
        navigateStaff('tests');
    }
};

window.openTestMarksModal = function(id) {
    const test = DB.getClassTests().find(t => t.id === id);
    if(!test) return;
    window.currentStaffTest = test;
    
    document.getElementById('testMarksTitle').innerText = `Marks for ${test.subjectName} (Max: ${test.totalMarks})`;
    const tbody = document.getElementById('testMarksBody');
    const students = DB.getStudents().filter(s => !test.targetYear || s.year === test.targetYear);
    
    tbody.innerHTML = students.map(s => {
        const mark = test.results[s.rollNo] !== undefined ? test.results[s.rollNo] : '';
        return `
            <tr>
                <td class="px-4 py-3">${s.rollNo}</td>
                <td class="px-4 py-3">${s.name}</td>
                <td class="px-4 py-3">
                    <input type="number" data-roll="${s.rollNo}" value="${mark}" min="0" max="${test.totalMarks}" 
                        class="test-mark-input w-24 px-2 py-1 rounded border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        ${test.isPublished ? 'disabled' : ''}>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="3" class="px-4 py-8 text-center text-gray-500">No students available.</td></tr>';
    
    const actions = document.getElementById('testMarksActions');
    if (test.isPublished) {
        actions.innerHTML = `<button type="button" onclick="document.getElementById('testMarksModal').classList.add('hidden')" class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600">Close</button>`;
    } else {
        actions.innerHTML = `
            <button onclick="saveTestMarks(false)" class="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 dark:bg-gray-800 rounded-lg">Save Draft</button>
            <button onclick="saveTestMarks(true)" class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800">Publish Results</button>
        `;
    }
    
    document.getElementById('testMarksModal').classList.remove('hidden');
};

window.saveTestMarks = function(publish) {
    if (!window.currentStaffTest) return;
    const test = window.currentStaffTest;
    
    const inputs = document.querySelectorAll('.test-mark-input');
    inputs.forEach(input => {
        const roll = input.getAttribute('data-roll');
        const val = input.value;
        if (val !== '') {
            test.results[roll] = parseInt(val);
        } else {
            delete test.results[roll];
        }
    });
    
    if (publish) {
        if(confirm('Are you sure you want to publish these results? They will become visible to students immediately.')) {
            test.isPublished = true;
            DB.saveClassTest(test);
            
            DB.addNotice({
                title: `Class Test Results Published: ${test.subjectName}`,
                content: `The results for the ${test.subjectName} class test have been published by ${currentUser.name}. Students can now view their marks on their dashboard.`,
                author: currentUser.name,
                date: new Date().toISOString().split('T')[0],
                pinned: false
            });
            
            showToast('Test results published successfully!');
            document.getElementById('testMarksModal').classList.add('hidden');
            navigateStaff('tests');
        }
    } else {
        DB.saveClassTest(test);
        showToast('Marks saved as draft.');
        document.getElementById('testMarksModal').classList.add('hidden');
        navigateStaff('tests');
    }
};

window.exportStudentCredentials = (targetYear) => {
    const users = DB.getUsers().filter(u => u.role === 'student' && u.year === targetYear);
    
    if (users.length === 0) {
        return showToast(`No student credentials found for ${targetYear}.`);
    }
    
    users.sort((a, b) => a.id.localeCompare(b.id));

    let csv = `"Year","Roll No / ID","Name","System Password"\r\n`;

    users.forEach(u => {
        const safeYear = (u.year || "").replace(/"/g, '""');
        const safeId = (u.id || "").replace(/"/g, '""');
        const safeName = (u.name || "").replace(/"/g, '""');
        const safePassword = (u.password || "").replace(/"/g, '""');
        
        csv += `"${safeYear}","${safeId}","${safeName}","${safePassword}"\r\n`;
    });
    
    const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Student_Credentials_${targetYear.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Credentials for ${targetYear} exported successfully!`);
};

window.impersonateStudent = function() {
    const year = document.getElementById('impersonateYear').value;
    const rollNo = document.getElementById('impersonateRoll').value.trim();
    
    if(!rollNo) {
        document.getElementById('impersonateError').textContent = "Please enter a Roll Number";
        document.getElementById('impersonateError').classList.remove('hidden');
        return;
    }
    
    const student = DB.getStudents().find(s => s.year === year && String(s.rollNo) === String(rollNo));
    if(!student) {
        document.getElementById('impersonateError').textContent = "Student not found in this year.";
        document.getElementById('impersonateError').classList.remove('hidden');
        return;
    }
    
    window.impersonatingStudent = { year: student.year, rollNo: student.rollNo };
    window.currentViewName = 'student';
    navigate('student');
};

window.stopImpersonating = function() {
    window.impersonatingStudent = null;
    window.currentViewName = 'staff';
    window.currentStaffView = 'principal';
    navigate('staff');
};

// Listen for attendance year changes to populate subjects
document.addEventListener('change', function(e) {
    if(e.target && e.target.id === 'attTargetYear') {
        const year = e.target.value;
        const subSelect = document.getElementById('attSubject');
        if(!subSelect) return;
        
        let subjects = [];
        if(year === '+2 1st year' || year === '+2 2nd year') {
            subjects = ['MIL ODIA', 'English', 'Odia Optional', 'Education', 'Economics'];
        }
        
        subSelect.innerHTML = '<option value="" disabled selected>Select Subject</option>' + 
            subjects.map(s => `<option value="${s}">${s}</option>`).join('');
    }
});
