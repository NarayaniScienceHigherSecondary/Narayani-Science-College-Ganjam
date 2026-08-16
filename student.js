// Student Dashboard Modern Redesign

window.currentStudentView = window.currentStudentView || 'dashboard';

window.navigateStudent = (view) => {
    window.currentStudentView = view;
    if (window.currentViewName === 'student') {
        if (typeof setAppContent === 'function') {
            setAppContent(renderStudentDashboard());
        } else {
            const appElement = document.getElementById('app-content');
            if (appElement) appElement.innerHTML = renderStudentDashboard();
        }
    }
};

window.toggleStudentSidebar = () => {
    const sidebar = document.getElementById('student-sidebar');
    const overlay = document.getElementById('student-sidebar-overlay');
    if(sidebar && overlay) {
        sidebar.classList.toggle('-translate-x-full');
        overlay.classList.toggle('hidden');
    }
};

// Main Entry Point
function renderStudentDashboard() {
    try {
        let student = null;
        
        if (window.impersonatingStudent) {
            student = DB.getStudents().find(s => s.year === window.impersonatingStudent.year && String(s.rollNo) === String(window.impersonatingStudent.rollNo));
        } else {
            student = DB.getStudents().find(s => {
                if (currentUser.id && s._id) return String(s._id) === String(currentUser.id);
                if (currentUser._id && s._id) return String(s._id) === String(currentUser._id);
                return (String(s.id) === String(currentUser.id) || String(s.rollNo) === String(currentUser.id)) && (s.year || '') === (currentUser.year || '');
            });
        }
        
        if (!student) {
            // Provide a dummy profile for preview if DB is empty or student not found
            student = {
                name: currentUser.name || "Test Student",
                rollNo: currentUser.id || "12345",
                year: currentUser.year || "+2 1st year",
                regNo: "REG-9999",
                councilRollNo: "CR-8888",
                mobileNo: "9876543210",
                email: "test@student.com",
                profilePhoto: "",
                optionalSubject1: "Odia Optional",
                optionalSubject2: "Education",
                dob: "2005-01-01"
            };
        }

        const info = DB.getCollegeInfo();
        
        const header = renderStudentHeader(student, info);
        const sidebar = renderStudentSidebar();
        const noticeBoard = renderStudentNoticeTicker();
        const editModal = renderStudentEditModal(student);
        
        let mainContent = '';
        switch(window.currentStudentView) {
            case 'dashboard':
                mainContent = renderStudentOverview(student, info);
                break;
            case 'information':
                mainContent = renderStudentInformation(student, info);
                break;
            case 'attendance':
                mainContent = renderStudentAttendanceView(student);
                break;
            case 'results':
                mainContent = renderStudentResultsView(student);
                break;
            case 'timetable':
                mainContent = `<div class="p-8 text-center text-gray-500 glass-card">Timetable Feature Coming Soon...</div>`;
                break;
            case 'notices':
                mainContent = renderStudentNoticesFull();
                break;
            case 'holidays':
                mainContent = renderStudentHolidaysFull();
                break;
            case 'scholarships':
                mainContent = renderStudentScholarshipsFull();
                break;
            default:
                mainContent = renderStudentOverview(student, info);
        }

        return `
        <div class="flex h-[100dvh] bg-gray-50 dark:bg-gray-900 font-sans overflow-hidden">
            
            ${sidebar}

            <div class="flex-1 flex flex-col h-full overflow-hidden w-full relative z-0">
                ${window.impersonatingStudent ? `
                    <div class="bg-red-600 text-white px-4 py-2 flex justify-between items-center z-50 shadow-md shrink-0">
                        <div class="font-bold flex items-center"><i class="fas fa-user-secret mr-2"></i> Impersonating Student: ${student.name} (${student.year})</div>
                        <button onclick="stopImpersonating()" class="px-3 py-1 bg-white text-red-600 rounded text-sm font-bold shadow hover:bg-gray-100 transition">Return to Dashboard</button>
                    </div>
                ` : ''}
                ${header}
                
                <main class="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar pb-[100px]">
                    <div class="max-w-7xl mx-auto w-full animate-fade-in">
                        ${mainContent}
                    </div>
                </main>

                ${noticeBoard}
            </div>

            ${editModal}
        </div>
        `;
    } catch (e) {
        console.error("Student Dashboard Render Error:", e);
        return `<div class="p-8 text-center text-red-500 font-sans mt-20 h-screen flex items-center justify-center">
            <div>
                <h2 class="text-3xl font-bold mb-4"><i class="fas fa-exclamation-triangle text-red-600 mr-2"></i>Dashboard Error</h2>
                <p class="font-mono text-sm bg-red-100 p-4 rounded text-red-800">${e.message}</p>
            </div>
        </div>`;
    }
}

// 1. Header
function renderStudentHeader(student, info) {
    const studentName = student.name ? student.name.split(' ')[0] : 'Student';
    return `
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-4 z-10 shrink-0">
        <!-- Mobile menu toggle & Logo -->
        <div class="flex items-center">
            <button onclick="toggleStudentSidebar()" class="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-primary focus:outline-none mr-2">
                <i class="fas fa-bars text-xl"></i>
            </button>
            <div class="flex items-center space-x-3 hidden sm:flex">
                <img src="${info.logoUrl}" alt="Logo" class="w-8 h-8 rounded-full object-cover border border-gray-200 shadow-sm" onerror="this.src='https://via.placeholder.com/100?text=Logo'">
                <div>
                    <h1 class="text-sm font-bold text-gray-800 dark:text-white leading-tight truncate max-w-[200px] md:max-w-[300px]">${info.name}</h1>
                    <p class="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Student Portal</p>
                </div>
            </div>
            <!-- Mobile Logo -->
            <div class="sm:hidden font-bold text-lg text-primary">Student Portal</div>
        </div>
        
        <!-- Right Icons -->
        <div class="flex items-center space-x-3 md:space-x-4">
            <div class="hidden md:block text-right mr-2">
                <p class="text-xs text-gray-500 font-medium">Welcome back,</p>
                <p class="text-sm font-bold text-gray-800 dark:text-white">${studentName}</p>
            </div>
            <button onclick="toggleTheme()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center justify-center shadow-sm">
                <i class="fas fa-moon"></i>
            </button>
            <div class="relative group cursor-pointer">
                <div class="w-9 h-9 rounded-full bg-indigo-100 border-2 border-indigo-200 dark:border-indigo-500 flex items-center justify-center text-indigo-600 shadow-sm overflow-hidden">
                    ${student.profilePhoto ? `<img src="${student.profilePhoto}" class="w-full h-full object-cover">` : `<i class="fas fa-user"></i>`}
                </div>
            </div>
        </div>
    </header>
    `;
}

// 2. Sidebar
function renderStudentSidebar() {
    const navItems = [
        { id: 'dashboard', icon: 'fa-home', label: 'Dashboard' },
        { id: 'information', icon: 'fa-user-graduate', label: 'Student Information' },
        { id: 'attendance', icon: 'fa-calendar-check', label: 'Attendance' },
        { id: 'results', icon: 'fa-chart-line', label: 'Results' },
        { id: 'timetable', icon: 'fa-clock', label: 'Timetable' },
        { id: 'notices', icon: 'fa-bullhorn', label: 'Notices' },
        { id: 'holidays', icon: 'fa-calendar-alt', label: 'Upcoming Holidays' },
        { id: 'scholarships', icon: 'fa-award', label: 'Scholarships' }
    ];

    const current = window.currentStudentView;

    return `
    <!-- Mobile Overlay -->
    <div id="student-sidebar-overlay" onclick="toggleStudentSidebar()" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 hidden lg:hidden transition-opacity"></div>
    
    <!-- Sidebar -->
    <aside id="student-sidebar" class="fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-xl border-r border-gray-200 dark:border-gray-700 transform -translate-x-full lg:translate-x-0 transition-transform duration-300 flex flex-col h-full shrink-0">
        
        <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between lg:hidden">
            <span class="font-bold text-xl text-primary">Menu</span>
            <button onclick="toggleStudentSidebar()" class="text-gray-500 hover:text-red-500">
                <i class="fas fa-times text-xl"></i>
            </button>
        </div>

        <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
            ${navItems.map(item => `
                <button onclick="navigateStudent('${item.id}'); if(window.innerWidth < 1024) toggleStudentSidebar();" 
                        class="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium ${current === item.id ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-blue-400 shadow-sm border border-primary/20' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}">
                    <i class="fas ${item.icon} w-5 text-center ${current === item.id ? 'text-primary' : 'text-gray-400 group-hover:text-gray-600'}"></i>
                    <span>${item.label}</span>
                </button>
            `).join('')}
        </nav>
        
        <div class="p-4 border-t border-gray-100 dark:border-gray-700">
            <button onclick="logout()" class="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 rounded-lg font-bold transition shadow-sm border border-red-100 dark:border-red-900/30">
                <i class="fas fa-sign-out-alt"></i>
                <span>Logout</span>
            </button>
        </div>
    </aside>
    `;
}

// 3. Components
function renderStudentOverview(student, info) {
    // Basic overview for the main dashboard home
    return `
    <div class="w-full rounded-2xl mb-8 p-8 relative overflow-hidden shadow-lg bg-gradient-to-r from-blue-700 via-indigo-800 to-purple-800 text-white flex flex-col md:flex-row items-center justify-between group">
        <div class="absolute inset-0 bg-black opacity-10"></div>
        <div class="relative z-10 text-center md:text-left">
            <h1 class="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">Welcome, <span class="text-yellow-300">${student.name}</span>!</h1>
            <p class="text-indigo-200 text-sm md:text-base">Batch: ${student.year || 'N/A'} | Roll No: ${student.rollNo || 'N/A'}</p>
        </div>
        <div class="relative z-10 mt-6 md:mt-0 flex space-x-3">
            <button onclick="navigateStudent('information')" class="px-5 py-2.5 bg-white/10 backdrop-blur border border-white/20 rounded-lg hover:bg-white/20 transition font-semibold text-sm shadow-sm flex items-center">
                <i class="fas fa-id-card mr-2"></i> View Profile
            </button>
        </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Quick Stat Cards -->
        <div class="glass-card p-6 flex items-center space-x-4 cursor-pointer hover:-translate-y-1 transition transform" onclick="navigateStudent('attendance')">
            <div class="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl shadow-inner"><i class="fas fa-calendar-check"></i></div>
            <div>
                <p class="text-sm font-semibold text-gray-500">Attendance</p>
                <p class="text-xl font-bold text-gray-800 dark:text-white">View Stats</p>
            </div>
        </div>
        <div class="glass-card p-6 flex items-center space-x-4 cursor-pointer hover:-translate-y-1 transition transform" onclick="navigateStudent('results')">
            <div class="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xl shadow-inner"><i class="fas fa-graduation-cap"></i></div>
            <div>
                <p class="text-sm font-semibold text-gray-500">Academics</p>
                <p class="text-xl font-bold text-gray-800 dark:text-white">Results</p>
            </div>
        </div>
        <div class="glass-card p-6 flex items-center space-x-4 cursor-pointer hover:-translate-y-1 transition transform" onclick="navigateStudent('timetable')">
            <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xl shadow-inner"><i class="fas fa-clock"></i></div>
            <div>
                <p class="text-sm font-semibold text-gray-500">Schedule</p>
                <p class="text-xl font-bold text-gray-800 dark:text-white">Timetable</p>
            </div>
        </div>
        <div class="glass-card p-6 flex items-center space-x-4 cursor-pointer hover:-translate-y-1 transition transform" onclick="navigateStudent('holidays')">
            <div class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl shadow-inner"><i class="fas fa-umbrella-beach"></i></div>
            <div>
                <p class="text-sm font-semibold text-gray-500">Calendar</p>
                <p class="text-xl font-bold text-gray-800 dark:text-white">Holidays</p>
            </div>
        </div>
    </div>
    
    <div class="glass-card p-6 border-l-4 border-indigo-500">
        <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-2"><i class="fas fa-info-circle text-indigo-500 mr-2"></i>Dashboard Updates</h3>
        <p class="text-sm text-gray-600 dark:text-gray-300">Welcome to the new Student Portal. Use the left navigation menu to explore your academic records, attendance, and college notices. Keep your profile information updated for seamless communication.</p>
    </div>
    `;
}

function renderStudentInformation(student, info) {
    return `
    <div class="flex justify-between items-end mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <div>
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Student Details</h2>
            <p class="text-sm text-gray-500 font-medium">Your personal and academic profile.</p>
        </div>
        <button onclick="openStudentModal('editProfileModal')" class="px-4 py-2 bg-primary text-white rounded-lg shadow-sm hover:bg-blue-800 font-bold transition flex items-center text-sm">
            <i class="fas fa-edit mr-2"></i> Edit Profile
        </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left Column: Profile Card -->
        <div class="lg:col-span-1 space-y-6">
            <div class="glass-card overflow-hidden">
                <div class="h-24 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
                <div class="px-6 pb-6 relative text-center">
                    <div class="w-24 h-24 mx-auto -mt-12 rounded-full border-4 border-white dark:border-gray-800 shadow-md bg-gray-100 dark:bg-gray-700 overflow-hidden flex items-center justify-center text-gray-400 mb-3">
                        ${student.profilePhoto ? `<img src="${student.profilePhoto}" class="w-full h-full object-cover">` : `<i class="fas fa-user text-4xl"></i>`}
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-1">${student.name || 'N/A'}</h3>
                    <p class="text-sm font-medium text-gray-500 mb-4">${student.year || 'N/A'}</p>
                    
                    <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 grid grid-cols-2 gap-2 text-left mb-4">
                        <div>
                            <p class="text-[10px] uppercase font-bold text-gray-400">Roll No</p>
                            <p class="text-sm font-semibold text-gray-800 dark:text-white">${student.rollNo || '-'}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase font-bold text-gray-400">Council Reg</p>
                            <p class="text-sm font-semibold text-gray-800 dark:text-white truncate">${student.regNo || '-'}</p>
                        </div>
                    </div>
                    
                    ${student.profileLocked ? `
                    <div class="text-xs bg-red-50 text-red-600 py-2 rounded-lg border border-red-100 font-bold">
                        <i class="fas fa-lock mr-1"></i> Profile Edit Locked by Admin
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="glass-card p-5">
                <h4 class="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-700 pb-2"><i class="fas fa-phone-alt text-primary mr-2"></i>Contact Info</h4>
                <div class="space-y-3 text-sm">
                    <div class="flex items-start">
                        <i class="fas fa-envelope text-gray-400 w-6 mt-1"></i>
                        <div>
                            <p class="text-xs font-semibold text-gray-500">Email</p>
                            <p class="font-medium text-gray-800 dark:text-gray-200">${student.email || '<span class="text-red-400 italic">Not provided</span>'}</p>
                        </div>
                    </div>
                    <div class="flex items-start">
                        <i class="fas fa-mobile-alt text-gray-400 w-6 mt-1"></i>
                        <div>
                            <p class="text-xs font-semibold text-gray-500">Mobile</p>
                            <p class="font-medium text-gray-800 dark:text-gray-200">${student.mobileNo || '<span class="text-red-400 italic">Not provided</span>'}</p>
                        </div>
                    </div>
                    <div class="flex items-start">
                        <i class="fas fa-map-marker-alt text-gray-400 w-6 mt-1"></i>
                        <div>
                            <p class="text-xs font-semibold text-gray-500">Address</p>
                            <p class="font-medium text-gray-800 dark:text-gray-200">${student.address || '<span class="text-red-400 italic">Not provided</span>'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Right Column: Details Lists -->
        <div class="lg:col-span-2 space-y-6">
            
            <!-- Personal Information -->
            <div class="glass-card p-6">
                <h4 class="text-md font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-700 pb-2 text-primary"><i class="fas fa-user text-primary mr-2"></i>Personal Information</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Father's Name</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.fatherName || '-'}</p>
                    </div>
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Mother's Name</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.motherName || '-'}</p>
                    </div>
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Date of Birth</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.dob || '-'}</p>
                    </div>
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Gender</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.gender || '-'}</p>
                    </div>
                </div>
            </div>

            <!-- Academic Information -->
            <div class="glass-card p-6">
                <h4 class="text-md font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-700 pb-2 text-primary"><i class="fas fa-book text-primary mr-2"></i>Academic Subjects</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-blue-50 dark:bg-gray-800/50 p-4 rounded-xl border border-blue-100 dark:border-gray-700">
                        <p class="text-xs font-bold text-blue-800 dark:text-blue-400 uppercase mb-2">Optional Subjects</p>
                        <ul class="list-disc list-inside space-y-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                            <li>${student.optionalSubject1 || 'Not Selected'}</li>
                            <li>${student.optionalSubject2 || 'Not Selected'}</li>
                        </ul>
                    </div>
                    <div class="bg-indigo-50 dark:bg-gray-800/50 p-4 rounded-xl border border-indigo-100 dark:border-gray-700">
                        <p class="text-xs font-bold text-indigo-800 dark:text-indigo-400 uppercase mb-2">Compulsory Subjects</p>
                        <div class="flex flex-wrap gap-2 mt-2">
                            ${(student.compulsorySubjects && student.compulsorySubjects.length > 0) ? 
                                student.compulsorySubjects.map(sub => `<span class="px-2 py-1 bg-white dark:bg-gray-700 border border-indigo-200 dark:border-gray-600 rounded text-xs font-bold text-gray-700 dark:text-gray-300 shadow-sm">${sub}</span>`).join('') 
                                : '<span class="text-sm font-semibold text-gray-500">None assigned</span>'}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Admission Details -->
            <div class="glass-card p-6">
                <h4 class="text-md font-bold text-gray-800 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-100 dark:border-gray-700 pb-2 text-primary"><i class="fas fa-university text-primary mr-2"></i>Admission Details</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Batch / Year</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.year || '-'}</p>
                    </div>
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Council Roll No</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.councilRollNo || '-'}</p>
                    </div>
                    <div>
                        <p class="text-xs font-semibold text-gray-500 uppercase">Registration No</p>
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${student.regNo || '-'}</p>
                    </div>
                </div>
            </div>

        </div>
    </div>
    `;
}

function renderStudentAttendanceView(student) {
    const attendance = DB.getAttendance();
    let totalClasses = 0;
    let presentClasses = 0;
    let subjectAttendance = {};
    let records = [];
    
    attendance.forEach(att => {
        if (!att.targetYear || att.targetYear === student?.year) {
            if (att.records && att.records[student.rollNo]) {
                totalClasses++;
                const status = att.records[student.rollNo];
                if (status === 'Present') presentClasses++;
                
                const subj = att.subjectName || 'General';
                if(!subjectAttendance[subj]) subjectAttendance[subj] = { total: 0, present: 0 };
                subjectAttendance[subj].total++;
                if (status === 'Present') subjectAttendance[subj].present++;
                
                records.push({ date: att.date, status, subjectName: subj });
            }
        }
    });
    
    records.sort((a,b) => new Date(b.date) - new Date(a.date));
    const attendancePercentage = totalClasses === 0 ? 0 : Math.round((presentClasses / totalClasses) * 100);

    return `
    <div class="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Attendance Analytics</h2>
        <p class="text-sm text-gray-500 font-medium">Overview of your class presence.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <!-- Overall Stats -->
        <div class="glass-card p-6 flex flex-col items-center justify-center text-center">
            <div class="w-32 h-32 rounded-full border-8 ${attendancePercentage >= 75 ? 'border-green-500' : attendancePercentage >= 50 ? 'border-yellow-500' : 'border-red-500'} flex items-center justify-center mb-4 shadow-inner bg-gray-50 dark:bg-gray-800">
                <span class="text-3xl font-extrabold text-gray-800 dark:text-white">${attendancePercentage}%</span>
            </div>
            <h3 class="font-bold text-lg text-gray-800 dark:text-white">Overall Attendance</h3>
            <p class="text-sm font-medium text-gray-500 mt-1">${presentClasses} / ${totalClasses} Classes Attended</p>
        </div>
        
        <!-- Subject Wise Breakdown -->
        <div class="glass-card p-6 lg:col-span-2">
            <h3 class="font-bold text-gray-800 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">Subject Wise Breakdown</h3>
            <div class="space-y-4 overflow-y-auto max-h-[200px] custom-scrollbar pr-2">
                ${Object.keys(subjectAttendance).length > 0 ? Object.keys(subjectAttendance).map(subj => {
                    const data = subjectAttendance[subj];
                    const pct = Math.round((data.present / data.total) * 100);
                    const color = pct >= 75 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500';
                    return `
                    <div>
                        <div class="flex justify-between text-sm font-semibold mb-1">
                            <span class="text-gray-700 dark:text-gray-200">${subj}</span>
                            <span class="${pct >= 75 ? 'text-green-600' : pct >= 50 ? 'text-yellow-600' : 'text-red-600'}">${pct}% (${data.present}/${data.total})</span>
                        </div>
                        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 shadow-inner">
                            <div class="${color} h-2.5 rounded-full" style="width: ${pct}%"></div>
                        </div>
                    </div>
                    `;
                }).join('') : '<p class="text-sm text-gray-500 italic">No subject data available.</p>'}
            </div>
        </div>
    </div>

    <!-- Recent Records Table -->
    <div class="glass-card overflow-hidden">
        <div class="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
            <h3 class="font-bold text-gray-800 dark:text-white">Recent Attendance Logs</h3>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <tr>
                        <th class="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Date</th>
                        <th class="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Subject</th>
                        <th class="px-6 py-3 font-semibold uppercase tracking-wider text-xs text-right">Status</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                    ${records.length > 0 ? records.slice(0, 20).map(r => `
                    <tr class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                        <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-gray-100">${r.date}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400 font-medium">${r.subjectName}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-right">
                            <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${r.status === 'Present' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : r.status === 'Late' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}">
                                ${r.status}
                            </span>
                        </td>
                    </tr>
                    `).join('') : `<tr><td colspan="3" class="px-6 py-8 text-center text-gray-500">No records found.</td></tr>`}
                </tbody>
            </table>
        </div>
    </div>
    `;
}

function renderStudentResultsView(student) {
    const exams = DB.getExams().filter(e => e.isPublished && e.results && e.results[student?.rollNo] && (!e.targetYear || e.targetYear === student?.year));
    const tests = DB.getClassTests().filter(t => t.isPublished && (!t.targetYear || t.targetYear === student?.year));
    
    return `
    <div class="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Academic Results</h2>
        <p class="text-sm text-gray-500 font-medium">Your performance in examinations and class tests.</p>
    </div>

    <div class="space-y-8">
        <div>
            <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4 border-l-4 border-primary pl-3">Term Examinations</h3>
            ${exams.length > 0 ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${exams.map(e => {
                    const marks = e.results[student.rollNo].marks;
                    const resultTotal = Object.values(marks).reduce((sum, m) => sum + Number(m), 0);
                    const isPass = resultTotal >= e.passMarks;
                    return `
                    <div class="glass-card overflow-hidden border border-gray-200 dark:border-gray-700">
                        <div class="p-4 ${isPass ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'} border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h4 class="font-bold text-gray-800 dark:text-white text-lg">${e.examName}</h4>
                            <span class="px-2 py-1 text-xs font-bold rounded ${isPass ? 'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200' : 'bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200'}">${isPass ? 'PASS' : 'FAIL'}</span>
                        </div>
                        <div class="p-4">
                            <div class="space-y-2 mb-4">
                                ${Object.keys(marks).map(sub => `
                                    <div class="flex justify-between items-center text-sm border-b border-gray-100 dark:border-gray-700 pb-1 border-dashed">
                                        <span class="font-medium text-gray-600 dark:text-gray-300">${sub}</span>
                                        <span class="font-bold text-gray-800 dark:text-white">${marks[sub]}</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-600">
                                <span class="font-bold text-gray-700 dark:text-gray-300 uppercase text-xs">Total Marks</span>
                                <span class="text-xl font-extrabold ${isPass ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}">${resultTotal} <span class="text-sm text-gray-400">/ ${e.fullMarks}</span></span>
                            </div>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
            ` : `<div class="glass-card p-8 text-center text-gray-500 italic">No examination results published yet.</div>`}
        </div>

        <div>
            <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4 border-l-4 border-primary pl-3">Class Tests</h3>
            ${tests.length > 0 ? `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${tests.map(t => {
                    const studentRes = t.results && t.results[student.rollNo];
                    const mark = studentRes ? studentRes.marks : '-';
                    return `
                    <div class="glass-card p-4 border border-gray-200 dark:border-gray-700 flex justify-between items-center hover:shadow-md transition">
                        <div>
                            <h4 class="font-bold text-gray-800 dark:text-white">${t.testName}</h4>
                            <p class="text-xs text-gray-500">${t.subjectName} | ${t.date}</p>
                        </div>
                        <div class="text-right">
                            <span class="block text-2xl font-extrabold text-primary">${mark}</span>
                            <span class="text-[10px] uppercase text-gray-400 font-bold">out of ${t.fullMarks}</span>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
            ` : `<div class="glass-card p-8 text-center text-gray-500 italic">No class test records found.</div>`}
        </div>
    </div>
    `;
}

function renderStudentNoticesFull() {
    const notices = DB.getNotices();
    return `
    <div class="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">All Notices & Announcements</h2>
        <p class="text-sm text-gray-500 font-medium">Archive of all college communications.</p>
    </div>
    <div class="space-y-4">
        ${notices.length > 0 ? notices.map(n => `
            <div class="glass-card p-5 border-l-4 ${n.important ? 'border-red-500 bg-red-50/30 dark:bg-red-900/10' : 'border-blue-500'} hover:shadow-md transition">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-lg text-gray-800 dark:text-white">${n.title}</h3>
                    <span class="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded">${n.date}</span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">${n.content}</p>
            </div>
        `).join('') : '<div class="glass-card p-8 text-center text-gray-500">No notices available.</div>'}
    </div>
    `;
}

function renderStudentHolidaysFull() {
    const holidays = DB.getHolidays();
    return `
    <div class="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Holiday Calendar</h2>
        <p class="text-sm text-gray-500 font-medium">List of upcoming holidays and events.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${holidays.length > 0 ? holidays.map(h => `
            <div class="glass-card p-4 border border-gray-200 dark:border-gray-700 flex items-center space-x-4">
                <div class="w-12 h-12 shrink-0 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-lg border border-emerald-200 dark:border-emerald-800">
                    ${h.date.split('-')[2]}
                </div>
                <div>
                    <h4 class="font-bold text-gray-800 dark:text-white">${h.title}</h4>
                    <p class="text-xs text-gray-500">${new Date(h.date).toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</p>
                </div>
            </div>
        `).join('') : '<div class="glass-card p-8 col-span-full text-center text-gray-500">No upcoming holidays.</div>'}
    </div>
    `;
}

function renderStudentScholarshipsFull() {
    const scholarships = DB.getScholarships();
    return `
    <div class="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Scholarships</h2>
        <p class="text-sm text-gray-500 font-medium">Available financial aid and scholarship programs.</p>
    </div>
    <div class="space-y-4">
        ${scholarships.length > 0 ? scholarships.map(s => `
            <div class="glass-card p-5 border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h3 class="font-bold text-lg text-indigo-700 dark:text-indigo-400 mb-1">${s.name}</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-300">${s.details}</p>
                </div>
                <div class="text-left md:text-right shrink-0">
                    <p class="text-xs text-gray-500 font-bold uppercase mb-1">Deadline</p>
                    <span class="px-3 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded font-semibold text-sm">${s.deadline}</span>
                </div>
            </div>
        `).join('') : '<div class="glass-card p-8 text-center text-gray-500">No active scholarship programs available.</div>'}
    </div>
    `;
}

// 4. Notice Board (Bottom Ticker)
function renderStudentNoticeTicker() {
    const notices = DB.getNotices();
    if (notices.length === 0) return '';
    
    // We create a continuously scrolling marquee for notices using CSS animation
    return `
    <div class="fixed bottom-0 left-0 lg:left-64 right-0 bg-blue-900 text-white shadow-[0_-4px_10px_rgba(0,0,0,0.1)] z-20 flex items-center h-12">
        <div class="bg-red-600 text-white font-bold px-4 py-3 h-full flex items-center shrink-0 shadow-[4px_0_10px_rgba(0,0,0,0.2)] z-10 text-sm tracking-wider uppercase">
            <i class="fas fa-bullhorn mr-2"></i> Notices
        </div>
        <div class="flex-1 overflow-hidden relative h-full">
            <div class="absolute whitespace-nowrap h-full flex items-center animate-marquee hover:pause-animation">
                ${notices.map(n => `
                    <span class="mx-6 text-sm font-medium flex items-center">
                        ${n.important ? '<span class="px-2 py-0.5 bg-red-500 rounded text-xs mr-2 animate-pulse">URGENT</span>' : ''}
                        <span class="text-blue-200 mr-2">[${n.date}]</span> 
                        ${n.title}
                        <button onclick="navigateStudent('notices')" class="ml-3 text-xs underline text-blue-300 hover:text-white transition">View Details</button>
                    </span>
                    <span class="mx-4 text-blue-500 opacity-50">|</span>
                `).join('')}
                <!-- Duplicate for seamless loop -->
                ${notices.map(n => `
                    <span class="mx-6 text-sm font-medium flex items-center">
                        ${n.important ? '<span class="px-2 py-0.5 bg-red-500 rounded text-xs mr-2 animate-pulse">URGENT</span>' : ''}
                        <span class="text-blue-200 mr-2">[${n.date}]</span> 
                        ${n.title}
                        <button onclick="navigateStudent('notices')" class="ml-3 text-xs underline text-blue-300 hover:text-white transition">View Details</button>
                    </span>
                    <span class="mx-4 text-blue-500 opacity-50">|</span>
                `).join('')}
            </div>
        </div>
    </div>
    <style>
        .animate-marquee {
            animation: marquee 30s linear infinite;
        }
        .hover\\:pause-animation:hover {
            animation-play-state: paused;
        }
        @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
        }
    </style>
    `;
}

// 5. Edit Modal
function renderStudentEditModal(student) {
    return `
    <!-- Edit Profile Modal -->
    <div id="editProfileModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all">
            <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                <h3 class="text-xl font-bold text-gray-800 dark:text-white flex items-center"><i class="fas fa-user-edit text-primary mr-3 text-2xl"></i> Edit Profile Details</h3>
                <button onclick="closeStudentModal('editProfileModal')" class="w-8 h-8 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="p-6 overflow-y-auto custom-scrollbar flex-1">
                <form id="editProfileForm" onsubmit="handleProfileUpdate(event)">
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                        <!-- Contact Fields -->
                        <div class="md:col-span-2 border-b border-gray-100 dark:border-gray-700 pb-2 mb-2">
                            <h4 class="text-sm font-bold uppercase tracking-wider text-primary">Contact Information</h4>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Mobile Number</label>
                            <input type="text" id="s_mobileNo" value="${student.mobileNo || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Email Address</label>
                            <input type="email" id="s_email" value="${student.email || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div class="md:col-span-2">
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Current Address</label>
                            <textarea id="s_address" rows="2" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">${student.address || ''}</textarea>
                        </div>

                        <!-- Academic Identifiers -->
                        <div class="md:col-span-2 border-b border-gray-100 dark:border-gray-700 pb-2 mb-2 mt-2">
                            <h4 class="text-sm font-bold uppercase tracking-wider text-primary">Academic Identifiers</h4>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Council Registration Number</label>
                            <input type="text" id="s_regNo" value="${student.regNo || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Council Roll Number</label>
                            <input type="text" id="s_councilRollNo" value="${student.councilRollNo || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>

                        <!-- Academic Subjects -->
                        <div class="md:col-span-2 border-b border-gray-100 dark:border-gray-700 pb-2 mb-2 mt-2">
                            <h4 class="text-sm font-bold uppercase tracking-wider text-primary">Optional Subjects</h4>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Optional Subject 1</label>
                            <select id="s_optionalSubject1" onchange="validateOptionals('s')" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                                <option value="">Select Optional</option>
                                <option value="Odia Optional" ${student.optionalSubject1 === 'Odia Optional' ? 'selected' : ''}>Odia Optional</option>
                                <option value="Education" ${student.optionalSubject1 === 'Education' ? 'selected' : ''}>Education</option>
                                <option value="Economics" ${student.optionalSubject1 === 'Economics' ? 'selected' : ''}>Economics</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Optional Subject 2</label>
                            <select id="s_optionalSubject2" onchange="validateOptionals('s')" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                                <option value="">Select Optional</option>
                                <option value="Odia Optional" ${student.optionalSubject2 === 'Odia Optional' ? 'selected' : ''}>Odia Optional</option>
                                <option value="Education" ${student.optionalSubject2 === 'Education' ? 'selected' : ''}>Education</option>
                                <option value="Economics" ${student.optionalSubject2 === 'Economics' ? 'selected' : ''}>Economics</option>
                            </select>
                        </div>
                        
                        <!-- Additional Info -->
                        <div class="md:col-span-2 border-b border-gray-100 dark:border-gray-700 pb-2 mb-2 mt-2">
                            <h4 class="text-sm font-bold uppercase tracking-wider text-primary">Personal Details</h4>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Father's Name</label>
                            <input type="text" id="s_fname" value="${student.fatherName || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Mother's Name</label>
                            <input type="text" id="s_mname" value="${student.motherName || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Date of Birth</label>
                            <input type="date" id="s_dob" value="${student.dob || ''}" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Gender</label>
                            <select id="s_gender" class="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary outline-none transition">
                                <option value="">Select Gender</option>
                                <option value="Male" ${student.gender === 'Male' ? 'selected' : ''}>Male</option>
                                <option value="Female" ${student.gender === 'Female' ? 'selected' : ''}>Female</option>
                                <option value="Other" ${student.gender === 'Other' ? 'selected' : ''}>Other</option>
                            </select>
                        </div>
                    </div>
                    
                </form>
            </div>
            
            <div class="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex justify-end space-x-3">
                <button type="button" onclick="closeStudentModal('editProfileModal')" class="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-bold transition">Cancel</button>
                <button type="submit" form="editProfileForm" class="px-5 py-2.5 rounded-lg bg-primary text-white hover:bg-blue-800 font-bold shadow-sm transition flex items-center">
                    <i class="fas fa-save mr-2"></i> Save Changes
                </button>
            </div>
        </div>
    </div>
    `;
}

function handleProfileUpdate(e) {
    e.preventDefault();
    
    if (window.impersonatingStudent) {
        showToast('Profile cannot be edited while impersonating.', 'error');
        closeStudentModal('editProfileModal');
        return;
    }
    
    const students = DB.getStudents();
    const student = students.find(s => {
        if (currentUser._id) return s._id === currentUser._id;
        return String(s.rollNo) === String(currentUser.id) && (s.year || '') === (currentUser.year || '');
    });
    
    if (student && student.profileLocked) {
        return showToast('Your profile is locked by the administrator.', 'error');
    }

    const opt1 = document.getElementById('s_optionalSubject1').value;
    const opt2 = document.getElementById('s_optionalSubject2').value;
    
    if (opt1 === opt2) {
        return showToast('Optional subjects must be different', 'error');
    }

    // Prepare updated data with ONLY permitted fields
    const data = {
        mobileNo: document.getElementById('s_mobileNo').value,
        email: document.getElementById('s_email').value,
        address: document.getElementById('s_address').value,
        regNo: document.getElementById('s_regNo').value,
        councilRollNo: document.getElementById('s_councilRollNo').value,
        optionalSubject1: opt1,
        optionalSubject2: opt2,
        dob: document.getElementById('s_dob').value,
        fatherName: document.getElementById('s_fname').value,
        motherName: document.getElementById('s_mname').value,
        gender: document.getElementById('s_gender').value,
        profileComplete: true
    };
    
    DB.updateStudent(currentUser._id || currentUser.id, data, currentUser.year || '');
    showToast('Profile details updated successfully!');
    closeStudentModal('editProfileModal');
    
    // Refresh current view
    navigateStudent('information');
}

window.validateOptionals = function(prefix) {
    const opt1 = document.getElementById(prefix + '_optionalSubject1');
    const opt2 = document.getElementById(prefix + '_optionalSubject2');
    if (opt1 && opt2 && opt1.value && opt2.value && opt1.value === opt2.value) {
        opt2.setCustomValidity('Subjects must be different');
    } else if(opt2) {
        opt2.setCustomValidity('');
    }
};

function openStudentModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeStudentModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}
