// WebSocket State Management & Cache Hydration
// Hydrate from localStorage immediately to eliminate delay / flash on page refresh
const NS_CACHE_COLLEGE_INFO = 'ns_cached_college_info';
const NS_CACHE_NOTICES = 'ns_cached_notices';
const NS_CACHE_GALLERY = 'ns_cached_gallery';
const NS_CACHE_HOLIDAYS = 'ns_cached_holidays';
const NS_CACHE_LIBRARY_CARDS = 'ns_cached_library_cards';
const NS_CACHE_LIBRARY_BOOKS = 'ns_cached_library_books';
const NS_CACHE_STUDENTS = 'ns_cached_students';

let cachedCollegeInfo = null;
let cachedNotices = [];
let cachedGallery = [];
let cachedHolidays = [];
let cachedLibraryCards = [];
let cachedLibraryBooks = [];
let cachedStudents = [];

try {
    const rawInfo = localStorage.getItem(NS_CACHE_COLLEGE_INFO);
    if (rawInfo) cachedCollegeInfo = JSON.parse(rawInfo);
    const rawNotices = localStorage.getItem(NS_CACHE_NOTICES);
    if (rawNotices) cachedNotices = JSON.parse(rawNotices);
    const rawGallery = localStorage.getItem(NS_CACHE_GALLERY);
    if (rawGallery) cachedGallery = JSON.parse(rawGallery);
    const rawHolidays = localStorage.getItem(NS_CACHE_HOLIDAYS);
    if (rawHolidays) cachedHolidays = JSON.parse(rawHolidays);
    const rawCards = localStorage.getItem(NS_CACHE_LIBRARY_CARDS);
    if (rawCards) cachedLibraryCards = JSON.parse(rawCards);
    const rawBooks = localStorage.getItem(NS_CACHE_LIBRARY_BOOKS);
    if (rawBooks) cachedLibraryBooks = JSON.parse(rawBooks);
    const rawStudents = localStorage.getItem(NS_CACHE_STUDENTS);
    if (rawStudents) cachedStudents = JSON.parse(rawStudents);
} catch (e) {
    console.warn('Error reading from cache', e);
}

window._state = {
    collegeInfo: cachedCollegeInfo,
    users: [],
    students: cachedStudents,
    staff: [],
    notices: cachedNotices,
    holidays: cachedHolidays,
    attendance: [],
    exams: [],
    classTests: [],
    dcrSettings: [],
    dcrRecords: [],
    cashBookSettings: { openingBalance: 0 },
    cashBookTransactions: [],
    libraryCards: cachedLibraryCards,
    libraryBooks: cachedLibraryBooks,
    libraryFines: [],
    gallery: cachedGallery,
    moneyReceipts: [],
    messages: [],
    timetables: [],
    pendingResets: { dcr: null, cashbook: null }
};

// Connect to Socket.IO server: fallback to localhost:8080 if running on local Live Server (e.g. port 5500)
const socketUrl = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port !== '8080'
    ? 'http://localhost:8080'
    : undefined;
const socket = io(socketUrl);
window.socket = socket;

socket.on('connect', () => {
    console.log('Connected to backend Server. Requesting full state...');
    const token = sessionStorage.getItem('cms_token');
    socket.emit('get_full_state', { token });
});

const DEFAULT_DATA = {
    collegeInfo: {
        name: "Narayani Science Higher Secondary School , Athagadapatana",
        odiaName: "ନାରାୟଣୀ ବିଜ୍ଞାନ ମହାବିଦ୍ୟାଳୟ , ଆଠଗଡ଼ପାଟଣା ଗଞ୍ଜାମ",
        affiliation: "Affiliated by CHSE Odisha",
        tagline: "Empowering Minds, Shaping Futures",
        contactNumber: "+91 9438076636",
        email: "Narayani@gmail.com",
        website: "cms narayani science college ganjam",
        logoUrl: "/api/image/6a775a38ea2eb01bf7f9ed39",
        principal: "Mr. Pranaba Prasad Panda",
        principalDesignation: "Principal I/C",
        principalQualification: "M.A MPHILL",
        principalImageUrl: "/api/image/6b0bb547b87f886124f86ad6",
        principalProfile: "Serving as Principal with dedication to quality higher secondary education.",
        principalMessage: "Welcome to Narayani Science Higher Secondary School. Our institution is dedicated to academic excellence, discipline, and holistic student development.",
        marqueeText: "Welcome to Narayani Science Higher Secondary School  • Admissions and notices are published on this website • Verify your exam schedules and department updates regularly",
        welcomeTitle: "Welcome to Narayani Science Higher Secondary School",
        welcomeText: "Narayani Science Higher Secondary School is located in the southern part of Odisha and is well connected by road to the important places of the State. Growth of towns and the spread of education have made it a centre of social and economic activity in the region.",
        welcomeReadMore: "The college has grown from strength to strength, offering undergraduate courses across Arts, Streem. With a dedicated team of faculty members, , a central library with rich reference material, NSS, YRC, and sports facilities, the college strives to create well-rounded citizens ready to serve the nation.",
        showcaseImages: [
            { id: 'slide_1795930630535', url: '/api/image/6b0bba06b87f886124f86ae3', title: 'Collage Gate', showEmblem: true },
            { id: 'slide_1795930667775', url: '/api/image/6b0bba2bb87f886124f86ae8', title: 'Function', showEmblem: true }
        ],
        quickLinks: [
            { id: 'ql_1', title: 'e-Despatch', url: 'https://edespatch.gov.in', icon: 'fas fa-envelope-open-text' },
            { id: 'ql_2', title: 'Site Map', url: '#', icon: 'fas fa-sitemap' },
            { id: 'ql_3', title: 'Central Library', url: '#', icon: 'fas fa-book-reader' },
            { id: 'ql_4', title: 'College Regulation', url: '#', icon: 'fas fa-balance-scale' },
            { id: 'ql_5', title: 'Audit Report', url: '#', icon: 'fas fa-chart-line' },
            { id: 'ql_6', title: 'Academic Forms', url: '#', icon: 'fas fa-file-invoice' },
            { id: 'ql_7', title: 'Academic Calendar', url: '#', icon: 'fas fa-calendar-alt' },
            { id: 'ql_8', title: 'Photo Gallery', url: '#gallery', icon: 'fas fa-images' },
            { id: 'ql_9', title: 'Grievance Redressal Cell', url: '#', icon: 'fas fa-comments' },
            { id: 'ql_10', title: 'PM Internship Scheme', url: 'https://pminternship.mca.gov.in', icon: 'fas fa-graduation-cap' },
            { id: 'ql_11', title: 'Journals', url: '#', icon: 'fas fa-newspaper' },
            { id: 'ql_12', title: 'IQAC', url: '#', icon: 'fas fa-users-cog' }
        ],
        departments: [
            { 
                id: 'dep_1', name: 'ODIA', code: 'O', badge: 'O', 
                description: 'Department of Odia language, literature and culture offering Honours and Elective programs.', 
                hod: 'Dr. S. K. Rath',
                staff: [
                    { id: 'st_1', name: 'Dr. S. K. Rath', designation: 'Reader & HOD', qualification: 'M.A., Ph.D.', imageUrl: 'images/principal.svg', about: 'Specializes in Ancient & Medieval Odia Literature with over 22 years of academic leadership and research.' },
                    { id: 'st_2', name: 'Dr. M. K. Nayak', designation: 'Lecturer', qualification: 'M.A., M.Phil, Ph.D.', imageUrl: '', about: 'Expert in modern Odia fiction, literary criticism, and folklore studies.' }
                ]
            },
            { 
                id: 'dep_2', name: 'ENGLISH', code: 'E', badge: 'E', 
                description: 'Department of English language, communicative skills, and global literature.', 
                hod: 'Prof. A. K. Das',
                staff: [
                    { id: 'st_3', name: 'Prof. A. K. Das', designation: 'Lecturer & HOD', qualification: 'M.A., M.Phil', imageUrl: '', about: 'Focuses on 20th-century British poetry, phonetics, and communicative English proficiency.' },
                    { id: 'st_4', name: 'Smt. S. Pattnaik', designation: 'Assistant Professor', qualification: 'M.A. (English)', imageUrl: '', about: 'Specializes in Indian English literature, gender studies, and language pedagogy.' }
                ]
            },
            { 
                id: 'dep_3', name: 'HISTORY', code: 'H', badge: 'H', 
                description: 'Department of History studying ancient, medieval, modern Indian and world history.', 
                hod: 'Dr. P. Nayak',
                staff: [
                    { id: 'st_5', name: 'Dr. P. Nayak', designation: 'Reader & HOD', qualification: 'M.A., Ph.D.', imageUrl: '', about: 'Specialist in Odisha Temple Architecture, regional epigraphy, and maritime history of Kalinga.' }
                ]
            },
            { 
                id: 'dep_4', name: 'POLITICAL SCIENCE', code: 'P', badge: 'P', 
                description: 'Department of Political Science focusing on constitution, public administration and political theory.', 
                hod: 'Prof. M. Mishra',
                staff: [
                    { id: 'st_6', name: 'Prof. M. Mishra', designation: 'Reader & HOD', qualification: 'M.A., M.Phil', imageUrl: '', about: 'Scholarly focus on Indian Democratic Institutions, Public Administration, and International Relations.' }
                ]
            },
            { 
                id: 'dep_5', name: 'PHYSICS', code: 'P', badge: 'P', 
                description: 'Department of Physics with state-of-the-art laboratory facilities for optics, electronics, and mechanics.', 
                hod: 'Dr. R. C. Panda',
                staff: [
                    { id: 'st_7', name: 'Dr. R. C. Panda', designation: 'Reader & HOD', qualification: 'M.Sc., Ph.D.', imageUrl: '', about: 'Researcher in Condensed Matter Physics and Materials Science with multiple international publications.' },
                    { id: 'st_8', name: 'Sri B. K. Gouda', designation: 'Demonstrator / Lab In-Charge', qualification: 'B.Sc. (Hons)', imageUrl: '', about: 'Oversees optics, thermal physics, and electronics experimental apparatus.' }
                ]
            },
            { 
                id: 'dep_6', name: 'CHEMISTRY', code: 'C', badge: 'C', 
                description: 'Department of Chemistry with organic, inorganic, and physical chemistry research labs.', 
                hod: 'Dr. B. K. Sahu',
                staff: [
                    { id: 'st_9', name: 'Dr. B. K. Sahu', designation: 'Reader & HOD', qualification: 'M.Sc., Ph.D.', imageUrl: '', about: 'Specialist in Synthetic Organic Chemistry and Green Catalysis.' },
                    { id: 'st_10', name: 'Smt. R. Biswal', designation: 'Lecturer', qualification: 'M.Sc. (Physical Chem)', imageUrl: '', about: 'Focus on chemical kinetics, electrochemistry, and environmental chemistry.' }
                ]
            },
            { 
                id: 'dep_7', name: 'MATHEMATICS', code: 'M', badge: 'M', 
                description: 'Department of Mathematics offering pure and applied mathematical sciences.', 
                hod: 'Prof. K. C. Jena',
                staff: [
                    { id: 'st_11', name: 'Prof. K. C. Jena', designation: 'Reader & HOD', qualification: 'M.Sc., M.Phil', imageUrl: '', about: 'Dedicated academician in Differential Equations, Real Analysis, and Operations Research.' }
                ]
            },
            { 
                id: 'dep_8', name: 'BOTANY', code: 'B', badge: 'B', 
                description: 'Department of Botany with botanical garden, herbarium, and plant physiology facilities.', 
                hod: 'Dr. N. K. Tripathy',
                staff: [
                    { id: 'st_12', name: 'Dr. N. K. Tripathy', designation: 'Reader & HOD', qualification: 'M.Sc., Ph.D.', imageUrl: '', about: 'Specialist in Plant Ecology, Biodiversity Conservation, and Medicinal Flora of Southern Odisha.' }
                ]
            },
            { 
                id: 'dep_9', name: 'ZOOLOGY', code: 'Z', badge: 'Z', 
                description: 'Department of Zoology with museum, physiology, genetics, and biotechnology labs.', 
                hod: 'Dr. S. Mohapatra',
                staff: [
                    { id: 'st_13', name: 'Dr. S. Mohapatra', designation: 'Reader & HOD', qualification: 'M.Sc., Ph.D.', imageUrl: '', about: 'Expert in Entomology, Environmental Biology, and Molecular Cytogenetics.' }
                ]
            },
            { 
                id: 'dep_10', name: 'COMMERCE', code: 'C', badge: 'C', 
                description: 'Department of Commerce offering Accountancy, Business Studies, Taxation, and Finance.', 
                hod: 'Prof. D. K. Pradhan',
                staff: [
                    { id: 'st_14', name: 'Prof. D. K. Pradhan', designation: 'Reader & HOD', qualification: 'M.Com, M.Phil', imageUrl: '', about: 'Specializes in Advanced Financial Accounting, Corporate Taxation, and Auditing.' },
                    { id: 'st_15', name: 'Sri P. C. Mohanty', designation: 'Lecturer', qualification: 'M.Com, MBA', imageUrl: '', about: 'Focuses on Financial Management, Banking Regulation, and Entrepreneurship Development.' }
                ]
            }
        ],
        antiRaggingCommittee: [
            { id: 'arc_1', slNo: 1, position: 'Chairman', name: 'Mr. Pranaba Prasad Panda', designation: 'Principal I/C', photoUrl: '/api/image/6b0bb547b87f886124f86ad6', contact: '+91 9438076636' },
            { id: 'arc_2', slNo: 2, position: 'Member Secretary', name: 'Dr. S. K. Rath', designation: 'Reader in Odia & Academic Bursar', photoUrl: '', contact: '+91 9437123456' },
            { id: 'arc_3', slNo: 3, position: 'Faculty Member', name: 'Prof. A. K. Das', designation: 'Lecturer in English', photoUrl: '', contact: '+91 9861001122' },
            { id: 'arc_4', slNo: 4, position: 'Faculty Member', name: 'Dr. R. C. Panda', designation: 'Reader in Physics', photoUrl: '', contact: '+91 9438223344' },
            { id: 'arc_5', slNo: 5, position: 'Police Administration Rep.', name: 'Inspector-in-Charge', designation: 'IIC, Aska Police Station', photoUrl: '', contact: '06822-273033' },
            { id: 'arc_6', slNo: 6, position: 'Civil Administration Rep.', name: 'Tahasildar', designation: 'Executive Magistrate', photoUrl: '', contact: '06822-273022' },
            { id: 'arc_7', slNo: 7, position: 'Local Media Representative', name: 'Sri K. C. Sahu', designation: 'Senior Press Representative', photoUrl: '', contact: '+91 9437889900' }
        ],
        tilesContent: {
            administration: "The administration of Narayani Science Higher Secondary School is headed by the Principal I/C, assisted by senior faculty members and administrative staff.\n\n• Principal I/C: Mr. Pranaba Prasad Panda\n• Contact: +91 9438076636 / Narayani@gmail.com\n• Location: Athagada patana, Ganjam, Odisha - 761105",
            courseOffered: "Narayani Science Higher Secondary School offers Higher Secondary (+2) and Degree courses in Science and Arts:\n\n• +2 Science: Physics, Chemistry, Mathematics, Biology, Information Technology\n• +2 Arts: History, Political Science, Economics, Odia, English",
            scholarship: "Eligible students can apply for diverse financial assistance programs:\n\n• e-Medhabruti: Govt of Odisha merit scholarship for higher education.\n• PRERANA Post-Matric Scholarship: SC/ST/OBC/SEBC welfare scholarship.\n• National Scholarship Portal (NSP): Central government merit-cum-means assistance.\n• Kalia Scholarship: Financial assistance for children of farmers.\n• Banishree Scholarship: Financial support for differently-abled students."
        },
        importantLinks: [
            { id: 'il_1', title: 'BU', fullName: 'Berhampur University', url: 'https://www.buodisha.edu.in', logoUrl: '' },
            { id: 'il_2', title: 'HRMS', fullName: 'HRMS Odisha', url: 'https://hrmsodisha.gov.in', logoUrl: '' },
            { id: 'il_3', title: 'EPFO', fullName: 'Employees Provident Fund', url: 'https://www.epfindia.gov.in', logoUrl: '' },
            { id: 'il_4', title: 'IFMS', fullName: 'Integrated Financial Management', url: 'https://ifmsodisha.gov.in', logoUrl: '' },
            { id: 'il_5', title: 'UGC', fullName: 'University Grants Commission', url: 'https://www.ugc.gov.in', logoUrl: '' },
            { id: 'il_6', title: 'SAMS', fullName: 'Students Academic Management', url: 'https://samsodisha.gov.in', logoUrl: '' }
        ],
        address: "Athagada patana Ganjam , Odisha, 761105 ",
        mapsUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3758.542406084658!2d84.8076924681919!3d19.60409550591891!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a22ae62e565bbad%3A0x513232a55c0daed7!2sNarayani%20Science%20College!5e0!3m2!1sen!2sin",
        aboutUs: "Welcome to Narayani Science Higher Secondary School. We are dedicated to providing excellent education and fostering an environment of growth and innovation.",
        stats: { firstYear: 128, secondYear: 128, totalStudents: 256 },
        feeStructure: {
            admission_1st_yr: { general_boys: "5500", general_girls: "5400", scst_boys: "4900", scst_girls: "4800" },
            readmission_2nd_yr: { general_boys: "4500", general_girls: "4400", scst_boys: "4300", scst_girls: "4200" }
        }
    },
    gallery: [
        { id: 'g_1', url: 'images/gallery1.svg', title: 'YRC DAY CELEBRATION' },
        { id: 'g_2', url: 'images/gallery2.svg', title: 'NSS PLANTATION DRIVE' },
        { id: 'g_3', url: 'images/gallery3.svg', title: 'ANNUAL SPORTS' },
        { id: 'g_4', url: 'images/gallery4.svg', title: 'SCIENCE EXHIBITION' }
    ],
    users: [
        { id: "admin", password: "admin", role: "admin", name: "System Administrator" }
    ],
    dcrSettings: [
        { id: 'dcr_admissionFee', name: 'Admission Fee', amount: 0 },
        { id: 'dcr_libraryFee', name: 'Library Fee', amount: 0 },
        { id: 'dcr_sportsFee', name: 'Sports Fee', amount: 0 },
        { id: 'dcr_examFee', name: 'Examination Fee', amount: 0 },
        { id: 'dcr_nssFee', name: 'NSS Fees', amount: 0 },
        { id: 'dcr_yrcFee', name: 'Youth Red Cross (YRC) Fees', amount: 0 }
    ],
    cashBookSettings: { openingBalance: 0 }
};

socket.on('full_state_response', (state) => {
    console.log('Received full state from backend.');
    
    // Auto-seed empty database
    let seeded = false;
    if (!state.collegeInfo || Object.keys(state.collegeInfo).length === 0) {
        state.collegeInfo = DEFAULT_DATA.collegeInfo;
        socket.emit('update_state', { key: 'collegeInfo', data: DEFAULT_DATA.collegeInfo });
        seeded = true;
    }
    if (!state.users || state.users.length === 0) {
        state.users = DEFAULT_DATA.users;
        socket.emit('update_state', { key: 'users', data: DEFAULT_DATA.users });
        seeded = true;
    }
    if (!state.dcrSettings || state.dcrSettings.length === 0) {
        state.dcrSettings = DEFAULT_DATA.dcrSettings;
        socket.emit('update_state', { key: 'dcrSettings', data: DEFAULT_DATA.dcrSettings });
        seeded = true;
    }
    
    window._state = state;

    // Persist latest public data into cache for instant reload
    try {
        if (state.collegeInfo) localStorage.setItem(NS_CACHE_COLLEGE_INFO, JSON.stringify(state.collegeInfo));
        if (state.notices) localStorage.setItem(NS_CACHE_NOTICES, JSON.stringify(state.notices));
        if (state.gallery) localStorage.setItem(NS_CACHE_GALLERY, JSON.stringify(state.gallery));
        if (state.holidays) localStorage.setItem(NS_CACHE_HOLIDAYS, JSON.stringify(state.holidays));
        if (state.libraryCards && state.libraryCards.length > 0) localStorage.setItem(NS_CACHE_LIBRARY_CARDS, JSON.stringify(state.libraryCards));
        if (state.libraryBooks && state.libraryBooks.length > 0) localStorage.setItem(NS_CACHE_LIBRARY_BOOKS, JSON.stringify(state.libraryBooks));
        if (state.students && state.students.length > 0) localStorage.setItem(NS_CACHE_STUDENTS, JSON.stringify(state.students));
    } catch (e) {}
    
    // Trigger the initial app load if not already loaded
    if (window.initApp && !window.appInitialized) {
        window.initApp();
    } else if (window.appInitialized) {
        // Just re-render current view if we reconnected
        if (window.renderCurrentView) window.renderCurrentView();
    }
});

socket.on('state_updated', (payload) => {
    if (payload.key && payload.data !== undefined) {
        window._state[payload.key] = payload.data;

        // Keep local cache synced
        try {
            if (payload.key === 'collegeInfo') localStorage.setItem(NS_CACHE_COLLEGE_INFO, JSON.stringify(payload.data));
            if (payload.key === 'notices') localStorage.setItem(NS_CACHE_NOTICES, JSON.stringify(payload.data));
            if (payload.key === 'gallery') localStorage.setItem(NS_CACHE_GALLERY, JSON.stringify(payload.data));
            if (payload.key === 'holidays') localStorage.setItem(NS_CACHE_HOLIDAYS, JSON.stringify(payload.data));
            if (payload.key === 'libraryCards') localStorage.setItem(NS_CACHE_LIBRARY_CARDS, JSON.stringify(payload.data));
            if (payload.key === 'libraryBooks') localStorage.setItem(NS_CACHE_LIBRARY_BOOKS, JSON.stringify(payload.data));
            if (payload.key === 'students') localStorage.setItem(NS_CACHE_STUDENTS, JSON.stringify(payload.data));
        } catch (e) {}
        
        // Security Sync: If the user database changes, verify user exists
        if (payload.key === 'users' && window.currentUser) {
            const dbUser = payload.data.find(u => String(u.id) === String(window.currentUser.id));
            if (!dbUser) {
                // Account deleted on another device. Force logout instantly!
                if (window.logout) window.logout();
                return;
            }
        }
        
        // Re-render UI to reflect real-time changes
        if (window.renderCurrentView) window.renderCurrentView();
    }
});

socket.on('force_logout_user', (userId) => {
    if (window.currentUser && String(window.currentUser.id) === String(userId)) {
        if (window.logout) window.logout();
    }
});

socket.on('force_logout', () => {
    sessionStorage.removeItem('cms_currentUser');
    sessionStorage.removeItem('cms_token');
    window.location.reload();
});

// Helper functions for DB access
const DB = {
    get: (key) => window._state[key],
    set: (key, data) => {
        window._state[key] = data; // Update local cache instantly
        try {
            if (key === 'libraryCards') localStorage.setItem(NS_CACHE_LIBRARY_CARDS, JSON.stringify(data));
            if (key === 'libraryBooks') localStorage.setItem(NS_CACHE_LIBRARY_BOOKS, JSON.stringify(data));
            if (key === 'students') localStorage.setItem(NS_CACHE_STUDENTS, JSON.stringify(data));
        } catch (e) {}
        
        const payload = { key, data };
        
        // Attach JWT token for authenticated operations
        const token = sessionStorage.getItem('cms_token');
        if (token) {
            payload.token = token;
        }
        
        socket.emit('update_state', payload); // Send to backend
    },
    
    // Specific operations
    getUsers: () => DB.get('users') || [],
    getStudents: () => DB.get('students') || [],
    getStaff: () => DB.get('staff') || [],
    getNotices: () => {
        const notices = DB.get('notices') || [];
        let updated = false;
        notices.forEach(n => {
            if (!n.noticeNumber) {
                const d = n.createdAt ? new Date(n.createdAt) : new Date();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const rand = Math.floor(10000 + Math.random() * 90000);
                n.noticeNumber = `NSHSS-${month}-${rand}`;
                updated = true;
            }
            if (n.isNewTag === undefined) {
                n.isNewTag = true;
                updated = true;
            }
        });
        if (updated) DB.set('notices', notices);
        return notices;
    },
    getHolidays: () => DB.get('holidays') || [],
    getCollegeInfo: () => {
        const raw = DB.get('collegeInfo') || {};
        const def = DEFAULT_DATA.collegeInfo;

        // Ensure departments have staff list, fallback to default department staff
        const rawDeps = (raw.departments && raw.departments.length > 0) ? raw.departments : def.departments;
        const departments = rawDeps.map((d, idx) => {
            const defDep = def.departments.find(x => x.id === d.id || x.name === d.name) || def.departments[idx] || {};
            return {
                ...d,
                staff: (d.staff && d.staff.length > 0) ? d.staff : (defDep.staff || [])
            };
        });

        return {
            ...def,
            ...raw,
            name: raw.name || def.name,
            odiaName: raw.odiaName || def.odiaName,
            affiliation: raw.affiliation || def.affiliation,
            logoUrl: raw.logoUrl || def.logoUrl,
            principal: raw.principal || def.principal,
            principalDesignation: raw.principalDesignation || def.principalDesignation,
            principalQualification: raw.principalQualification || def.principalQualification,
            principalImageUrl: raw.principalImageUrl || def.principalImageUrl,
            principalProfile: raw.principalProfile || def.principalProfile,
            principalMessage: raw.principalMessage || def.principalMessage,
            marqueeText: raw.marqueeText || def.marqueeText,
            welcomeTitle: raw.welcomeTitle || def.welcomeTitle,
            welcomeText: raw.welcomeText || def.welcomeText,
            welcomeReadMore: raw.welcomeReadMore || def.welcomeReadMore,
            stats: { ...def.stats, ...(raw.stats || {}) },
            feeStructure: { ...def.feeStructure, ...(raw.feeStructure || {}) },
            showcaseImages: (raw.showcaseImages && raw.showcaseImages.length > 0) ? raw.showcaseImages : def.showcaseImages,
            quickLinks: (raw.quickLinks && raw.quickLinks.length > 0) ? raw.quickLinks : def.quickLinks,
            departments: departments,
            importantLinks: (raw.importantLinks && raw.importantLinks.length > 0) ? raw.importantLinks : def.importantLinks,
            antiRaggingCommittee: (raw.antiRaggingCommittee && raw.antiRaggingCommittee.length > 0) ? raw.antiRaggingCommittee : def.antiRaggingCommittee,
            tilesContent: { ...def.tilesContent, ...(raw.tilesContent || {}) }
        };
    },
    getAttendance: () => DB.get('attendance') || [],
    getExams: () => DB.get('exams') || [],
    getClassTests: () => DB.get('classTests') || [],
    getDcrSettings: () => DB.get('dcrSettings') || DEFAULT_DATA.dcrSettings,
    getDcrRecords: () => DB.get('dcrRecords') || [],
    getCashBookSettings: () => DB.get('cashBookSettings') || DEFAULT_DATA.cashBookSettings,
    getCashBookTransactions: () => DB.get('cashBookTransactions') || [],
    getLibraryCards: () => {
        let cards = DB.get('libraryCards') || [];
        let modified = false;
        if (cards && Array.isArray(cards)) {
            cards.forEach(c => {
                if (c.cardNumber && c.cardNumber.startsWith('LIB-')) {
                    const uniqueNum = Math.floor(100000 + Math.random() * 900000);
                    c.cardNumber = `NSHSS-${uniqueNum}`;
                    modified = true;
                }
            });
            if (modified) {
                // Save it back to localStorage (DB.set would cause an infinite loop if DB is referenced inside DB)
                // Actually DB.set is safe because DB is already initialized
                const str = JSON.stringify(cards);
                localStorage.setItem('libraryCards', str);
                if (window._state) window._state['libraryCards'] = cards;
            }
        }
        return cards;
    },
    getLibraryBooks: () => DB.get('libraryBooks') || [],
    getLibraryFines: () => DB.get('libraryFines') || [],
    getMoneyReceipts: () => DB.get('moneyReceipts') || [],
    getScholarships: () => DB.get('scholarships') || [],
    getGallery: () => {
        let g = DB.get('gallery') || [];
        if (!g || g.length === 0) return DEFAULT_DATA.gallery;
        return g;
    },
    getMessages: () => DB.get('messages') || [],
    getTimetables: () => DB.get('timetables') || [],

    // --- Messages ---
    addMessage: (msg) => {
        let messages = DB.getMessages();
        messages.push({
            ...msg,
            isStarred: false,
            isArchived: false,
            isDeleted: false
        });
        DB.set('messages', messages);
    },
    markMessageRead: (id) => {
        let messages = DB.getMessages();
        const msg = messages.find(m => m.id === id);
        if (msg) {
            msg.isRead = true;
            DB.set('messages', messages);
        }
    },
    toggleStarMessage: (id) => {
        let messages = DB.getMessages();
        const msg = messages.find(m => m.id === id);
        if (msg) {
            msg.isStarred = !msg.isStarred;
            DB.set('messages', messages);
        }
    },
    archiveMessage: (id) => {
        let messages = DB.getMessages();
        const msg = messages.find(m => m.id === id);
        if (msg) {
            if (msg.senderId === currentUser.id && msg.broadcastId) {
                messages.forEach(m => {
                    if (m.broadcastId === msg.broadcastId) m.isArchived = true;
                });
            } else {
                msg.isArchived = true;
            }
            DB.set('messages', messages);
        }
    },
    toggleStarMessage: (id) => {
        let messages = DB.getMessages();
        const msg = messages.find(m => m.id === id);
        if (msg) {
            const newState = !msg.isStarred;
            if (msg.senderId === currentUser.id && msg.broadcastId) {
                messages.forEach(m => {
                    if (m.broadcastId === msg.broadcastId) m.isStarred = newState;
                });
            } else {
                msg.isStarred = newState;
            }
            DB.set('messages', messages);
        }
    },
    deleteMessage: (id) => {
        let messages = DB.getMessages();
        const msg = messages.find(m => m.id === id);
        if (msg) {
            // If it's a broadcast message and sender is deleting it, delete all copies for sender
            if (msg.senderId === currentUser.id && msg.broadcastId) {
                messages.forEach(m => {
                    if (m.broadcastId === msg.broadcastId) {
                        m.deletedBySender = true;
                    }
                });
            } else {
                if (msg.senderId === currentUser.id) {
                    msg.deletedBySender = true;
                }
                if (msg.recipientId === currentUser.id) {
                    msg.deletedByRecipient = true;
                }
            }
            
            // Cleanup fully deleted messages
            messages = messages.filter(m => !(m.deletedBySender && m.deletedByRecipient));
            DB.set('messages', messages);
        }
    },

    getScholarships: () => DB.get('scholarships') || [],
    getSeatingArrangements: () => DB.get('seatingArrangements') || [],
    getPendingResets: () => {
        if (window._state.pendingResets && Object.keys(window._state.pendingResets).length > 0) {
            return window._state.pendingResets;
        }
        try {
            const local = localStorage.getItem('pendingResets');
            if (local) return JSON.parse(local);
        } catch(e) {}
        return { dcr: null, cashbook: null };
    },

    // Reset logic
    requestReset: (type) => {
        const resets = DB.getPendingResets();
        resets[type] = Date.now() + 30 * 60 * 1000;
        DB.set('pendingResets', resets);
        localStorage.setItem('pendingResets', JSON.stringify(resets));
        socket.emit('update_state', {
            key: 'pendingResets',
            data: resets
        });
    },
    cancelReset: (type) => {
        const resets = DB.getPendingResets();
        resets[type] = null;
        DB.set('pendingResets', resets);
        localStorage.setItem('pendingResets', JSON.stringify(resets));
        socket.emit('update_state', {
            key: 'pendingResets',
            data: resets
        });
    },
    checkPendingResets: () => {
        const pending = DB.getPendingResets();
        const now = Date.now();
        let updated = false;

        if (pending.dcr && pending.dcr <= now) {
            DB.set('dcrRecords', []);
            pending.dcr = null;
            updated = true;
        }
        if (pending.cashbook && pending.cashbook <= now) {
            DB.set('cashBookTransactions', []);
            pending.cashbook = null;
            updated = true;
        }
        
        if (updated) {
            DB.set('pendingResets', pending);
            localStorage.setItem('pendingResets', JSON.stringify(pending));
        }
    },

    // Scholarships Setters
    addScholarship: (scholarship) => {
        const scholarships = DB.getScholarships();
        scholarships.unshift({ ...scholarship, id: 'S' + Date.now() });
        DB.set('scholarships', scholarships);
    },
    updateScholarship: (id, updatedData) => {
        let scholarships = DB.getScholarships();
        scholarships = scholarships.map(s => s.id === id ? { ...s, ...updatedData } : s);
        DB.set('scholarships', scholarships);
    },
    deleteScholarship: (id) => {
        const scholarships = DB.getScholarships().filter(s => s.id !== id);
        DB.set('scholarships', scholarships);
    },

    addUser: (user) => {
        const users = DB.getUsers();
        users.push(user);
        DB.set('users', users);
    },
    updateUser: (id, newPassword, year = '') => {
        const users = DB.getUsers();
        const index = users.findIndex(u => {
            const matchId = u._id ? String(u._id) === String(id) : false;
            const matchRollNo = String(u.id) === String(id) && (u.year || '') === (year || '');
            return matchId || matchRollNo;
        });
        if(index !== -1) {
            users[index].password = newPassword;
            DB.set('users', users);
        } else {
            console.error("updateUser: User not found!", {id, year});
            alert("Error: Could not find user to update password.");
        }
    },
    addStudent: (student) => {
        const students = DB.getStudents();
        students.push(student);
        DB.set('students', students);
    },
    updateStudent: (id, data, year = '') => {
        const students = DB.getStudents();
        const index = students.findIndex(s => {
            if (s._id) return String(s._id) === String(id);
            return String(s.rollNo) === String(id) && (s.year || '') === (year || '');
        });
        if(index !== -1) {
            const oldStudent = students[index];
            const newStudent = { ...oldStudent, ...data };
            students[index] = newStudent;
            DB.set('students', students);
            
            // Auto-update library card info if year, rollNo, or name changed
            if (oldStudent.year !== newStudent.year || oldStudent.rollNo !== newStudent.rollNo || oldStudent.name !== newStudent.name) {
                let cards = DB.getLibraryCards() || [];
                const studentIdStr = String(newStudent.id || newStudent._id);
                
                cards.forEach(c => {
                    if ((String(c.rollNo) === String(oldStudent.rollNo) && String(c.year) === String(oldStudent.year))) {
                        
                        c.year = newStudent.year;
                        c.rollNo = newStudent.rollNo;
                        c.studentName = newStudent.name;
                    }
                });
                DB.set('libraryCards', cards);
            }
            
            // Auto-update users collection (credentials)
            let users = DB.getUsers();
            let userUpdated = false;
            users.forEach(u => {
                let match = false;
                if (u._id && oldStudent._id) match = String(u._id) === String(oldStudent._id);
                else match = u.role === 'student' && String(u.id) === String(oldStudent.rollNo) && (u.year || '') === (oldStudent.year || '');
                
                if (match) {
                    u.name = newStudent.name;
                    u.id = newStudent.rollNo;
                    u.year = newStudent.year;
                    userUpdated = true;
                }
            });
            if (userUpdated) {
                DB.set('users', users);
            }
        }
    },
    addStaff: (staff) => {
        const staffList = DB.getStaff();
        staffList.push(staff);
        DB.set('staff', staffList);
    },
    updateStaff: (id, data) => {
        const staffList = DB.getStaff();
        const index = staffList.findIndex(s => s.id === id);
        if(index !== -1) {
            staffList[index] = { ...staffList[index], ...data };
            DB.set('staff', staffList);
        }
    },
    addNotice: (notice) => {
        const notices = DB.getNotices();
        const now = new Date();
        notice.id = Date.now();
        notice.createdAt = now.toISOString();
        
        // Generate Notice Number: NSHSS-Month-RandomNumber
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const rand = Math.floor(10000 + Math.random() * 90000);
        notice.noticeNumber = notice.noticeNumber || `NSHSS-${month}-${rand}`;
        notice.isNewTag = notice.isNewTag !== undefined ? notice.isNewTag : true;
        
        notices.unshift(notice);
        DB.set('notices', notices);
    },
    toggleNoticeNewTag: (id) => {
        const notices = DB.getNotices();
        const notice = notices.find(n => String(n.id) === String(id));
        if (notice) {
            notice.isNewTag = !notice.isNewTag;
            DB.set('notices', notices);
        }
    },
    updateNotice: (id, updates) => {
        const notices = DB.getNotices();
        const index = notices.findIndex(n => String(n.id) === String(id));
        if (index !== -1) {
            notices[index] = { ...notices[index], ...updates };
            DB.set('notices', notices);
        }
    },
    deleteNotice: (id) => {
        DB.set('notices', DB.getNotices().filter(n => String(n.id) !== String(id)));
    },
    addHoliday: (holiday) => {
        const holidays = DB.getHolidays();
        holiday.id = Date.now();
        holiday.createdAt = new Date().toISOString();
        holidays.push(holiday);
        holidays.sort((a,b) => new Date(a.date) - new Date(b.date));
        DB.set('holidays', holidays);
    },
    deleteHoliday: (id) => {
        DB.set('holidays', DB.getHolidays().filter(h => h.id !== id));
    },
    saveClassTest: (test) => {
        const classTests = DB.getClassTests();
        const index = classTests.findIndex(t => t.id === test.id);
        if (index !== -1) {
            classTests[index] = test;
        } else {
            classTests.push(test);
        }
        DB.set('classTests', classTests);
    },
    deleteClassTest: (id) => {
        DB.set('classTests', DB.getClassTests().filter(t => t.id !== id));
    },
    updateCollegeInfo: (info) => {
        DB.set('collegeInfo', info);
    },
    saveAttendance: (date, targetYear, subjectName, records) => {
        const attendanceList = DB.getAttendance();
        const index = attendanceList.findIndex(a => a.date === date && a.targetYear === targetYear && a.subjectName === subjectName);
        if(index !== -1) {
            attendanceList[index].records = records;
        } else {
            attendanceList.push({ date, targetYear, subjectName, records });
        }
        DB.set('attendance', attendanceList);
    },
    
    // --- Exams & Results ---
    addExam: (exam) => {
        let exams = DB.getExams();
        exams.push(exam);
        DB.set('exams', exams);
    },
    updateExam: (id, data) => {
        let exams = DB.getExams();
        let index = exams.findIndex(e => e.id === id);
        if (index > -1) {
            exams[index] = { ...exams[index], ...data };
            DB.set('exams', exams);
        }
    },
    deleteExam: (id) => {
        let exams = DB.getExams();
        exams = exams.filter(e => e.id !== id);
        DB.set('exams', exams);
    },
    saveExamResult: (examId, rollNo, marks, attendancePct) => {
        let exams = DB.getExams();
        let index = exams.findIndex(e => e.id === examId);
        if (index > -1) {
            if (!exams[index].results) exams[index].results = {};
            exams[index].results[rollNo] = { marks, attendancePct };
            DB.set('exams', exams);
        }
    },
    updateDcrSettings: (settings) => {
        DB.set('dcrSettings', settings);
    },
    addDcrRecord: (record) => {
        let records = DB.getDcrRecords();
        records.push(record);
        DB.set('dcrRecords', records);
    },
    resetDcrRecords: () => {
        DB.set('dcrRecords', []);
    },
    removeFormFillUpDcrRecord: (rollNo) => {
        let records = DB.getDcrRecords();
        records = records.filter(r => !(r.isFormFillUp && String(r.rollNo) === String(rollNo) && r.year === '+2 2nd year'));
        DB.set('dcrRecords', records);
    },
    updateCashBookSettings: (settings) => {
        DB.set('cashBookSettings', settings);
    },
    addCashBookTransaction: (transaction) => {
        let transactions = DB.getCashBookTransactions();
        transactions.push(transaction);
        DB.set('cashBookTransactions', transactions);
    },
    updateCashBookTransaction: (updatedTransaction) => {
        let transactions = DB.getCashBookTransactions();
        const index = transactions.findIndex(t => t.id === updatedTransaction.id);
        if (index > -1) {
            transactions[index] = updatedTransaction;
            DB.set('cashBookTransactions', transactions);
        }
    },
    deleteCashBookTransaction: (id) => {
        const tr = DB.getCashBookTransactions();
        DB.set('cashBookTransactions', tr.filter(t => t.id !== id));
    },

    // --- Gallery ---
    getGallery: () => DB.get('gallery') || [],
    addGalleryImage: (imageObj) => {
        const gallery = DB.getGallery();
        gallery.push(imageObj);
        DB.set('gallery', gallery);
    },
    deleteGalleryImage: (id) => {
        const gallery = DB.getGallery();
        DB.set('gallery', gallery.filter(img => img.id !== id));
    },
    resetCashBookTransactions: () => {
        DB.set('cashBookTransactions', []);
        DB.set('cashBookSettings', { openingBalance: 0 });
    },

    // --- Library Management ---
    deleteLibraryCard: (cardId) => {
        let cards = DB.getLibraryCards();
        const card = cards.find(c => c.id === cardId || c.cardNumber === cardId);
        if(!card) return;
        
        card.status = 'Deleted';
        DB.set('libraryCards', cards);
        
        let students = DB.getStudents();
        let student = students.find(s => String(s.rollNo) === String(card.rollNo) && String(s.year) === String(card.year));
        if (student) {
            student.libraryCardRevoked = true;
            DB.set('students', students);
        }
    },
    
    createNewLibraryCard: (rollNo, year) => {
        let students = DB.getStudents();
        let student = students.find(s => String(s.rollNo) === String(rollNo) && String(s.year) === String(year));
        if (!student) return;

        let cards = DB.getLibraryCards() || [];
        
        // Remove any old/deleted cards for this student to prevent conflicts
        cards = cards.filter(c => !(
            (String(c.rollNo) === String(student.rollNo) && c.year === student.year)
        ));
        
        // Generate unique NSHSS number for the library card
        const uniqueNum = Math.floor(100000 + Math.random() * 900000);
        const cardNo = `NSHSS-${uniqueNum}`;
        
        cards.push({
            id: 'C' + Date.now() + Math.floor(Math.random() * 99999),
            studentId: student.id || student._id,
            studentName: student.name,
            rollNo: student.rollNo,
            year: student.year,
            cardNumber: cardNo,
            issueDate: new Date().toISOString().split('T')[0],
            status: 'Active'
        });
        
        DB.set('libraryCards', cards);
        student.libraryCardRevoked = false;
        DB.set('students', students);
    },
    
    generateAllLibraryCards: () => {
        let allStudentsRaw = DB.getStudents() || [];
        const seenStudent = new Set();
        const students = allStudentsRaw.filter(s => {
            const key = String(s.rollNo) + '-' + (s.year || '');
            if (seenStudent.has(key)) return false;
            seenStudent.add(key);
            return true;
        });

        let cards = DB.getLibraryCards() || [];
        let generatedCount = 0;
        let studentsModified = false;

        students.forEach(student => {
            // Find existing card for this student in this year
            const existingCard = cards.find(c => String(c.rollNo) === String(student.rollNo) && String(c.year) === String(student.year));
            
            // If student already has an Active or Suspended card, preserve it
            if (existingCard && (existingCard.status === 'Active' || existingCard.status === 'Suspended')) {
                return;
            }

            // If existing card was Deleted, remove it so we can issue a fresh active card
            if (existingCard && existingCard.status === 'Deleted') {
                cards = cards.filter(c => c !== existingCard);
            }

            // Generate unique card number
            let cardNo;
            do {
                const uniqueNum = Math.floor(100000 + Math.random() * 900000);
                cardNo = `NSHSS-${uniqueNum}`;
            } while (cards.some(c => c.cardNumber === cardNo));

            cards.push({
                id: 'C' + Date.now() + Math.floor(Math.random() * 999999),
                studentId: student.id || student._id,
                studentName: student.name,
                rollNo: student.rollNo,
                year: student.year,
                cardNumber: cardNo,
                issueDate: new Date().toISOString().split('T')[0],
                status: 'Active'
            });

            if (student.libraryCardRevoked) {
                student.libraryCardRevoked = false;
                studentsModified = true;
            }
            generatedCount++;
        });

        if (generatedCount > 0) {
            DB.set('libraryCards', cards);
            if (studentsModified) {
                DB.set('students', allStudentsRaw);
            }
        }
        return generatedCount;
    },
    
    generateLibraryCard: (cardId) => {
        let cards = DB.getLibraryCards();
        const card = cards.find(c => c.id === cardId || c.cardNumber === cardId);
        if(!card) return;
        
        card.status = 'Active';
        card.issueDate = new Date().toISOString().split('T')[0];
        DB.set('libraryCards', cards);
        
        let students = DB.getStudents();
        let student = students.find(s => String(s.rollNo) === String(card.rollNo) && String(s.year) === String(card.year));
        if (student) {
            student.libraryCardRevoked = false;
            DB.set('students', students);
        }
    },
    suspendLibraryCard: (cardId) => {
        let cards = DB.getLibraryCards();
        const card = cards.find(c => c.id === cardId || c.cardNumber === cardId);
        if(!card) return;
        
        card.status = 'Suspended';
        DB.set('libraryCards', cards);
        
        let students = DB.getStudents();
        let student = students.find(s => String(s.rollNo) === String(card.rollNo) && String(s.year) === String(card.year));
        if (student) {
            student.libraryCardRevoked = true;
            DB.set('students', students);
        }
    },
    renewLibraryCard: (cardId) => {
        let cards = DB.getLibraryCards();
        const card = cards.find(c => c.id === cardId || c.cardNumber === cardId);
        if(!card) return;
        
        card.status = 'Active';
        DB.set('libraryCards', cards);
        
        let students = DB.getStudents();
        let student = students.find(s => String(s.rollNo) === String(card.rollNo) && String(s.year) === String(card.year));
        if (student) {
            student.libraryCardRevoked = false;
            DB.set('students', students);
        }
    },
    addLibraryCard: (card) => {
        const cards = DB.getLibraryCards();
        cards.push(card);
        DB.set('libraryCards', cards);
    },
    addLibraryBook: (book) => {
        const books = DB.getLibraryBooks();
        books.push(book);
        DB.set('libraryBooks', books);
    },
    addLibraryFine: (fine) => {
        const fines = DB.getLibraryFines();
        fines.push(fine);
        DB.set('libraryFines', fines);
    },
    updateLibraryBook: (id, updates) => {
        const books = DB.getLibraryBooks();
        const index = books.findIndex(b => b.id === id);
        if(index > -1) {
            books[index] = { ...books[index], ...updates };
            DB.set('libraryBooks', books);
        }
    },
    deleteIssuedBook: (id) => {
        let books = DB.getLibraryBooks();
        books = books.filter(b => b.id !== id);
        DB.set('libraryBooks', books);
    },
    getMoneyReceipts: () => {
        return window._state.moneyReceipts || [];
    },
    saveMoneyReceipt: (receipt) => {
        const receipts = DB.getMoneyReceipts();
        // Generate unique number based on class
        if (!receipt.receiptNumber) {
            let nextNum = 1;
            const classReceipts = receipts.filter(r => r.class === receipt.class);
            if (classReceipts.length > 0) {
                const max = Math.max(...classReceipts.map(r => parseInt(r.receiptNumber) || 0));
                nextNum = max + 1;
            }
            receipt.receiptNumber = nextNum.toString().padStart(3, '0');
        }
        receipts.push(receipt);
        DB.set('moneyReceipts', receipts);
        return receipt;
    },
    deleteMoneyReceipt: (receiptNumber) => {
        let receipts = DB.getMoneyReceipts();
        receipts = receipts.filter(r => r.receiptNumber !== receiptNumber);
        DB.set('moneyReceipts', receipts);
    },
    
    // --- Timetables ---
    addTimetable: (timetable) => {
        let timetables = DB.getTimetables();
        timetables = timetables.filter(t => t.id !== timetable.id);
        timetables.push(timetable);
        DB.set('timetables', timetables);
    },
    
    deleteAllMoneyReceipts: (filterClass = 'all') => {
        if (filterClass === 'all') {
            DB.set('moneyReceipts', []);
        } else {
            let receipts = DB.getMoneyReceipts();
            receipts = receipts.filter(r => r.class !== filterClass);
            DB.set('moneyReceipts', receipts);
        }
    }
};

// Fallback for UI testing without Python backend (e.g., Live Server)
setTimeout(() => {
    if (!window.appInitialized) {
        console.warn('Backend server not connected after 1 second. Starting in local UI preview mode...');
        // Merge DEFAULT_DATA into state
        Object.keys(DEFAULT_DATA).forEach(key => {
            if (!window._state[key] || (Array.isArray(window._state[key]) && window._state[key].length === 0) || (typeof window._state[key] === 'object' && Object.keys(window._state[key]).length === 0)) {
                window._state[key] = DEFAULT_DATA[key];
            }
        });
        if (window.initApp) {
            window.initApp();
        } else {
            // If app.js hasn't set initApp yet, wait a bit more
            setTimeout(() => { if (window.initApp) window.initApp(); }, 500);
        }
    }
}, 1000);
