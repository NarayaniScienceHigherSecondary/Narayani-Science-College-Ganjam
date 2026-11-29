// ==========================================================================
// Public Portal View & Interactivity - Based on Aska Science College Design
// ==========================================================================

window.currentSlideIndex = 0;
window.sliderIntervalTimer = null;
window.currentDepartmentIndex = 0;

// Notice Timestamp Extractor
window.getNoticeTimestamp = function(n) {
    if (!n) return 0;
    if (n.createdAt) {
        const t = new Date(n.createdAt).getTime();
        if (!isNaN(t)) return t;
    }
    if (typeof n.id === 'number' && n.id > 1600000000000) return n.id;
    if (typeof n.id === 'string') {
        const digits = n.id.replace(/\D/g, '');
        const parsed = parseInt(digits, 10);
        if (!isNaN(parsed) && parsed > 1600000000000) return parsed;
    }
    if (n.date) {
        const t = new Date(n.date).getTime();
        if (!isNaN(t)) return t;
    }
    return 0;
};

// Check if notice was published within the past 72 hours
window.isNoticeWithin72Hours = function(n) {
    if (!n) return false;
    if (n.isNewTag === false) return false;
    const pubTime = window.getNoticeTimestamp(n);
    if (!pubTime) return false;
    const diffHours = (Date.now() - pubTime) / (1000 * 60 * 60);
    return diffHours >= -1 && diffHours <= 72;
};

// Touch pause/resume for LATEST UPDATES ticker
window.pauseLubTicker = function(el) {
    if (!el) return;
    const c = el.querySelector ? el.querySelector('.lub-ticker-content') : el;
    if (c) c.style.animationPlayState = 'paused';
};

window.resumeLubTicker = function(el) {
    if (!el) return;
    const c = el.querySelector ? el.querySelector('.lub-ticker-content') : el;
    if (c) c.style.animationPlayState = 'running';
};

// Render the complete Public Portal Home Page
window.renderPublicPortal = function(info, notices, holidays, gallery) {
    info = info || DB.getCollegeInfo();
    notices = notices || DB.getNotices();
    holidays = holidays || DB.getHolidays();
    gallery = gallery || DB.getGallery();

    const showcaseImages = (info.showcaseImages && info.showcaseImages.length > 0) 
        ? info.showcaseImages 
        : [
            { id: 'slide_1', url: 'images/gate.svg', title: 'College Main Gate', showEmblem: true },
            { id: 'slide_2', url: 'images/gallery1.svg', title: 'Campus Event & YRC Day Celebration', showEmblem: false }
        ];

    const quickLinks = (info.quickLinks && info.quickLinks.length > 0) ? info.quickLinks : [];
    const departments = (info.departments && info.departments.length > 0) ? info.departments : [];
    const importantLinks = (info.importantLinks && info.importantLinks.length > 0) ? info.importantLinks : [];

    // Determine up to two newest notices published within the last 72 hours for LATEST UPDATES ticker
    const newNotices = notices.filter(n => window.isNoticeWithin72Hours(n));
    newNotices.sort((a, b) => window.getNoticeTimestamp(b) - window.getNoticeTimestamp(a));
    const activeUpdates = newNotices.slice(0, 2);

    return `
    <div class="public-portal" id="public-portal-root">
        
        <!-- Header / Masthead -->
        <header class="masthead">
            <div class="mast-brand">
                <img class="crest" src="${info.logoUrl || '/api/image/6a775a38ea2eb01bf7f9ed39'}" alt="College Crest" onerror="this.src='images/logo.svg'">
                <div class="mast-text">
                    <h1>${info.name || 'Narayani Science Higher Secondary School , Athagadapatana'}</h1>
                    <p class="odia" lang="or">${info.odiaName || 'ନାରାୟଣୀ ବିଜ୍ଞାନ ମହାବିଦ୍ୟାଳୟ , ଆଠଗଡ଼ପାଟଣା ଗଞ୍ଜାମ'}</p>
                </div>
            </div>
        </header>

        <!-- Sticky Navigation Bar -->
        <nav class="navbar" aria-label="Main Navigation">
            <div class="nav-container">
                <div class="nav-mobile-bar">
                    <button class="burger" id="asc-burger" aria-label="Toggle menu" aria-expanded="false" onclick="toggleAscMenu()">
                        <div class="burger-lines">
                            <span></span><span></span><span></span>
                        </div>
                        <span>MENU</span>
                    </button>
                </div>
                <ul class="menu" id="asc-menu">
                    <li><a href="#home" onclick="closeAscMenu()"><i class="fas fa-home md:hidden mr-2"></i> Home</a></li>
                    <li><a href="#welcome" onclick="closeAscMenu()"><i class="fas fa-info-circle md:hidden mr-2"></i> About Us</a></li>
                    <li><a href="#tiles" onclick="closeAscMenu()"><i class="fas fa-user-shield md:hidden mr-2"></i> Administration</a></li>
                    <li><a href="#departments" onclick="closeAscMenu()"><i class="fas fa-graduation-cap md:hidden mr-2"></i> Departments</a></li>
                    <li><a href="#notices" onclick="closeAscMenu()"><i class="fas fa-bullhorn md:hidden mr-2"></i> Notices</a></li>
                    <li><a href="#gallery" onclick="closeAscMenu()"><i class="fas fa-images md:hidden mr-2"></i> Gallery</a></li>
                    <li><a href="#contact" onclick="closeAscMenu()"><i class="fas fa-envelope md:hidden mr-2"></i> Contact</a></li>
                    <li><a href="javascript:void(0)" onclick="closeAscMenu(); openPublicLoginModal();" class="nav-login-item"><i class="fas fa-sign-in-alt mr-2"></i> Login</a></li>
                </ul>
            </div>
        </nav>

        <!-- Main Image Showcase (1st Show / Slider) -->
        <section class="slider" id="home" aria-label="Campus photos">
            ${showcaseImages.map((slide, idx) => `
                <div class="slide ${idx === 0 ? 'active' : ''}" data-index="${idx}">
                    <img src="${slide.url}" alt="${slide.title || 'College campus view'}" onerror="this.src='images/gate.svg'">
                    ${slide.showEmblem !== false ? `
                        <div class="slide-emblem">
                            <img src="${info.logoUrl || 'images/logo.svg'}" alt="College emblem">
                        </div>
                    ` : ''}
                    ${slide.title ? `<div class="slide-title">${slide.title}</div>` : ''}
                </div>
            `).join('')}
            <button class="arrow prev" onclick="navigateAscSlide(-1)" aria-label="Previous slide">&#10094;</button>
            <button class="arrow next" onclick="navigateAscSlide(1)" aria-label="Next slide">&#10095;</button>
            <div class="dots" id="asc-dots">
                ${showcaseImages.map((_, idx) => `
                    <button class="${idx === 0 ? 'on' : ''}" onclick="goToAscSlide(${idx})" aria-label="Slide ${idx + 1}"></button>
                `).join('')}
            </div>
        </section>

        <!-- Latest Updates Green Bar Line (Train-Type Right-to-Left Ticker with up to 2 updates) -->
        <section class="latest-updates-bar-line" id="latest-updates-bar">
            <div class="lub-container">
                <div class="lub-label">
                    <i class="fas fa-bolt mr-1.5 text-amber-300"></i>
                    <span>LATEST UPDATES</span>
                </div>
                <div class="lub-ticker-track" ontouchstart="pauseLubTicker(this)" ontouchend="resumeLubTicker(this)">
                    ${activeUpdates.length > 0 ? `
                        <div class="lub-ticker-content">
                            ${activeUpdates.map((n, idx) => `
                                <span class="lub-ticker-item" onclick="openPublicNoticeModal('${n.id}')" title="Click to view full notice">
                                    <span class="lub-new-badge">NEW</span>
                                    <span class="lub-notice-title">${n.title}</span>
                                </span>
                                ${idx < activeUpdates.length - 1 ? `<span class="lub-ticker-sep"><i class="fas fa-star text-amber-300 text-[10px]"></i></span>` : ''}
                            `).join('')}
                        </div>
                    ` : `
                        <div class="lub-ticker-empty"></div>
                    `}
                </div>
            </div>
        </section>

        <!-- Student Strength Counter (Unique Animated Widget) -->
        <section class="wrap student-counter-section" id="student-strength">
            <div class="student-counter-box">
                <div class="student-counter-header">
                    <div class="sc-header-left">
                        <span class="sc-badge"><i class="fas fa-graduation-cap mr-1 text-teal-600"></i> ENROLLMENT STRENGTH</span>
                        <h3 class="sc-title">Students Strength Overview</h3>
                    </div>
                </div>

                <div class="student-cards-grid">
                    <!-- +2 1st Year Card -->
                    <div class="sc-card sc-card-y1">
                        <div class="sc-card-top">
                            <span class="sc-emoji" role="img" aria-label="1st Year Student">🧑‍🎓</span>
                            <span class="sc-batch-badge sc-batch-y1">+2 1st Year</span>
                        </div>
                        <div class="sc-content">
                            <div class="sc-number-row">
                                <span class="sc-count" id="countY1">0</span>
                                <span class="sc-count-max">/ 128</span>
                            </div>
                            <h4 class="sc-card-name">+2 1st Year Students</h4>
                            <p class="sc-card-sub">Junior Batch Enrolled</p>
                        </div>
                        <div class="sc-meter">
                            <div class="sc-meter-fill sc-fill-y1" id="meterY1"></div>
                        </div>
                    </div>

                    <!-- +2 2nd Year Card -->
                    <div class="sc-card sc-card-y2">
                        <div class="sc-card-top">
                            <span class="sc-emoji" role="img" aria-label="2nd Year Student">👨‍🎓</span>
                            <span class="sc-batch-badge sc-batch-y2">+2 2nd Year</span>
                        </div>
                        <div class="sc-content">
                            <div class="sc-number-row">
                                <span class="sc-count" id="countY2">0</span>
                                <span class="sc-count-max">/ 128</span>
                            </div>
                            <h4 class="sc-card-name">+2 2nd Year Students</h4>
                            <p class="sc-card-sub">Senior Batch Enrolled</p>
                        </div>
                        <div class="sc-meter">
                            <div class="sc-meter-fill sc-fill-y2" id="meterY2"></div>
                        </div>
                    </div>

                    <!-- Total Students Card -->
                    <div class="sc-card sc-card-total">
                        <div class="sc-card-top">
                            <span class="sc-emoji" role="img" aria-label="Total Students">👥</span>
                            <span class="sc-batch-badge sc-batch-total">Total Strength</span>
                        </div>
                        <div class="sc-content">
                            <div class="sc-number-row">
                                <span class="sc-count sc-total-count" id="countTotal">0</span>
                                <span class="sc-count-max">/ 256</span>
                            </div>
                            <h4 class="sc-card-name">Total Enrolled Students</h4>
                            <p class="sc-card-sub">All Batches Combined</p>
                        </div>
                        <div class="sc-meter">
                            <div class="sc-meter-fill sc-fill-total" id="meterTotal"></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Running Announcement Marquee -->
        <div class="marquee-row">
            <span class="mega" aria-hidden="true">
                <i class="fas fa-bullhorn text-white text-base"></i>
            </span>
            <div class="marquee">
                <span>${info.marqueeText || 'Welcome to Narayani Science Higher Secondary School  • Admissions and notices are published on this website • Verify your exam schedules and department updates regularly'}</span>
            </div>
        </div>

        <!-- Action Tiles Section (4 Core Tiles: Administration, Course Offered, Anti-Ragging Committee, Scholarship) -->
        <section class="wrap tiles-section" id="tiles">
            <div class="tiles four-tiles">
                <div class="tile t-slate" onclick="openActionTileModal('Administration')">
                    <svg viewBox="0 0 64 64"><path d="M8 20V8h12M44 8h12v12M56 44v12H44M20 56H8V44"/><circle cx="32" cy="26" r="7"/><path d="M19 46c0-8 6-12 13-12s13 4 13 12z"/></svg>
                    <span>Administration</span>
                </div>
                <div class="tile t-green" onclick="openActionTileModal('Course Offered')">
                    <svg viewBox="0 0 64 64"><path d="M6 12h22c3 0 4 2 4 4v38c0-2-1-4-4-4H6zM58 12H36c-3 0-4 2-4 4v38c0-2 1-4 4-4h22z"/><path d="M12 20h14M12 27h14M12 34h14M38 20h14M38 27h14M38 34h14"/></svg>
                    <span>Course Offered</span>
                </div>
                <div class="tile t-amber" onclick="openActionTileModal('Anti-Ragging Committee')">
                    <svg viewBox="0 0 64 64"><circle cx="16" cy="14" r="5"/><circle cx="32" cy="14" r="5"/><circle cx="48" cy="14" r="5"/><path d="M6 30c0-6 4-9 10-9s10 3 10 9M22 30c0-6 4-9 10-9s10 3 10 9M38 30c0-6 4-9 10-9s10 3 10 9"/><circle cx="24" cy="40" r="5"/><circle cx="40" cy="40" r="5"/><path d="M14 56c0-7 4-10 10-10s10 3 10 10M30 56c0-7 4-10 10-10s10 3 10 10"/></svg>
                    <span>Anti-Ragging Committee</span>
                </div>
                <div class="tile t-peach" onclick="openActionTileModal('Scholarship')">
                    <svg viewBox="0 0 64 64"><path d="M32 8L6 20l26 12 26-12z"/><path d="M16 26v10c0 5 7 9 16 9s16-4 16-9V26M54 22v16"/><path d="M22 58c0-8 4-12 10-12s10 4 10 12"/></svg>
                    <span>Scholarship</span>
                </div>
            </div>
        </section>

        <!-- Welcome to College Section -->
        <section class="wrap welcome" id="welcome">
            <h2 class="red-title">${info.welcomeTitle || 'Welcome to Narayani Science Higher Secondary School'}</h2>
            <div class="welcome-text-content">
                ${(info.welcomeText || '').split('\n\n').map(p => `<p>${p}</p>`).join('') || `
                    <p>Narayani Science Higher Secondary School is located in the southern part of Odisha and is well connected by road to the important places of the State. Growth of towns and the spread of education have made it a centre of social and economic activity in the region.</p>
                `}
            </div>
            <a class="readmore" href="javascript:void(0)" onclick="openWelcomeReadMoreModal()">&lt;&lt;<b>Read More</b>&gt;&gt;</a>
        </section>

        <!-- Principal I/C Section -->
        <section class="wrap principal">
            <h2 class="bar-sm">Principal I/C</h2>
            <figure>
                <img src="${info.principalImageUrl || '/api/image/6b0bb547b87f886124f86ad6'}" alt="Principal" onerror="this.src='images/principal.svg'">
                <figcaption>PRINCIPAL</figcaption>
            </figure>
            <p class="pname">${info.principal || 'Mr. Pranaba Prasad Panda'}</p>
            <p class="pqual">${info.principalQualification || 'M.A MPHILL'}</p>
            <div class="pbtns">
                <button class="btn dark" onclick="openPrincipalProfileModal()">View Profile</button>
                <button class="btn plum" onclick="openPrincipalMessageModal()">Principal's Message</button>
            </div>
        </section>

        <!-- Simple Auto-Scrolling Notice Board Section -->
        <section class="wrap notice-board-section" id="notices">
            <div class="simple-notice-box">
                <div class="simple-notice-header">
                    <div class="simple-notice-title-wrap">
                        <i class="fas fa-bullhorn mr-2"></i>
                        <h3 class="simple-notice-title">NOTICE BOARD</h3>
                    </div>
                    <span class="simple-notice-count">${notices.length} Notices</span>
                </div>

                <div class="simple-notice-viewport" id="trainNoticeViewport" onmouseenter="pauseTrainNotice()" onmouseleave="resumeTrainNotice()" ontouchstart="pauseTrainNotice()" ontouchend="resumeTrainNotice()">
                    <ul class="simple-notice-list" id="trainNoticeTrack">
                        ${notices.length > 0 ? notices.map((n, idx) => `
                            <li class="simple-notice-item" onclick="openPublicNoticeModal('${n.id}')">
                                <div class="simple-notice-date-badge">
                                    <span class="s-day">${(n.date || '').split('-')[2] || (idx + 1)}</span>
                                    <span class="s-month">${formatNoticeMonth(n.date)}</span>
                                </div>
                                <div class="simple-notice-body">
                                    <div class="simple-notice-meta">
                                        ${window.isNoticeWithin72Hours(n) ? `<span class="simple-new-tag">NEW</span>` : ''}
                                        ${n.noticeNumber ? `<span class="simple-ref-tag">Ref: ${n.noticeNumber}</span>` : ''}
                                        <span class="simple-notice-full-date">${n.date || 'Recent'}</span>
                                    </div>
                                    <h4 class="simple-notice-title-text">${n.title}</h4>
                                    ${n.attachmentName || n.attachmentData ? `
                                        <div class="simple-notice-attach">
                                            <i class="fas fa-paperclip mr-1"></i>
                                            <span>${n.attachmentName || 'Attachment Available'}</span>
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="simple-notice-arrow">
                                    <i class="fas fa-chevron-right"></i>
                                </div>
                            </li>
                        `).join('') : `
                            <li class="simple-notice-item empty-notice text-center p-8 text-gray-500">
                                <i class="fas fa-folder-open text-3xl mb-2 text-teal-600"></i>
                                <p class="font-bold text-base">No college notices published yet.</p>
                            </li>
                        `}
                    </ul>
                </div>
            </div>
        </section>

        <!-- Departments Section -->
        <section class="wrap" id="departments">
            <h2 class="sec">DEPARTMENTS</h2>
            <div class="dep-wrap">
                <button class="dnav" id="dprev" onclick="navigateAscDepartment(-1)" aria-label="Previous department">&#10094;</button>
                <div class="dep" id="currentDepCard">
                    <div class="dep-badge" id="dBadge">
                        ${departments.length > 0 && departments[0].logoUrl ? `<img src="${departments[0].logoUrl}" alt="${departments[0].name}">` : (departments.length > 0 ? (departments[0].badge || departments[0].name.charAt(0)) : 'O')}
                    </div>
                    <h3 id="dName">${departments.length > 0 ? departments[0].name : 'ODIA'}</h3>
                    <button class="btn rose" onclick="viewDepartmentDetailsModal()">VIEW DEPARTMENT</button>
                </div>
                <button class="dnav" id="dnext" onclick="navigateAscDepartment(1)" aria-label="Next department">&#10095;</button>
            </div>
            
            ${departments.length > 1 ? `
                <div class="dep-dots" id="depDots">
                    ${departments.map((_, idx) => `
                        <button class="dep-dot ${idx === 0 ? 'active' : ''}" onclick="selectAscDepartment(${idx})" aria-label="Department ${idx + 1}"></button>
                    `).join('')}
                </div>
            ` : ''}
        </section>

        <!-- Image Gallery Section -->
        <section class="wrap" id="gallery">
            <h2 class="sec">IMAGE GALLERY</h2>
            <div class="ggrid">
                ${gallery.slice(0, 4).map(item => `
                    <figure class="gitem" onclick="openAllGalleryModal('${item.id}')">
                        <img src="${item.url}" alt="${item.title || 'Gallery image'}" onerror="this.src='images/gallery1.svg'">
                        <figcaption>${item.title || 'COLLEGE EVENT'}</figcaption>
                    </figure>
                `).join('')}
            </div>
            <p class="center gallery-action-wrap">
                <button class="btn red" onclick="openAllGalleryModal()">View All</button>
            </p>
        </section>

        <!-- Important Links Section with Logos -->
        <section class="wrap" id="important-links">
            <h2 class="sec">IMPORTANT LINKS</h2>
            <div class="ilinks">
                ${importantLinks.map(l => `
                    <a href="${l.url || '#'}" ${l.url && l.url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} title="${l.fullName || l.title}">
                        ${l.logoUrl ? `<img class="ilink-logo" src="${l.logoUrl}" alt="${l.title}">` : ''}
                        <b>${l.title}</b>
                        ${l.fullName ? `<span>${l.fullName}</span>` : ''}
                    </a>
                `).join('')}
            </div>
        </section>

        <!-- Footer -->
        <footer class="foot" id="contact">
            <div class="wrap foot-top">
                <img src="${info.logoUrl || '/api/image/6a775a38ea2eb01bf7f9ed39'}" alt="Emblem" width="110" style="margin:0 auto 12px;" onerror="this.src='images/logo.svg'">
                <h3>${info.name || 'Narayani Science Higher Secondary School , Athagadapatana'}</h3>
                <p>${info.address || 'Athagada patana Ganjam , Odisha, 761105'}</p>
                <p>Phone : ${info.contactNumber || '+91 9438076636'}</p>
                <a class="mail" href="mailto:${info.email || 'Narayani@gmail.com'}">
                    <i class="fas fa-envelope mr-2"></i> ${info.email || 'Narayani@gmail.com'}
                </a>
            </div>

            <!-- College Location Map -->
            <div class="map-container">
                <iframe
                    src="${info.mapsUrl || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3758.542406084658!2d84.8076924681919!3d19.60409550591891!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a22ae62e565bbad%3A0x513232a55c0daed7!2sNarayani%20Science%20College!5e0!3m2!1sen!2sin'}"
                    width="100%"
                    height="450"
                    style="border:0;"
                    allowfullscreen
                    loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade">
                </iframe>
                <div class="map-action-bar">
                    <a href="https://maps.google.com/?q=Narayani+Science+College+Nuagam+Athagadapatana+Ganjam" target="_blank" rel="noopener" class="map-direct-btn">
                        <i class="fas fa-directions mr-2 text-teal-300"></i> Open in Google Maps
                    </a>
                </div>
            </div>

            <p class="copy">
                &copy; <span id="asc-current-year">${new Date().getFullYear()}</span> ${info.name || 'Narayani Science Higher Secondary School'}. All rights reserved.
            </p>
        </footer>

    </div>

    <!-- Modal Containers -->
    <div id="ascModalContainer"></div>
    `;
};

// ==========================================================================
// Interactive Handlers (Slider, Burger, Tabs, Carousel, Modals)
// ==========================================================================

// Initialize after DOM inserted
window.initPublicPortal = function() {
    window.currentSlideIndex = 0;
    window.currentDepartmentIndex = 0;
    
    // Bind year
    const yrEl = document.getElementById('asc-current-year');
    if (yrEl) yrEl.textContent = new Date().getFullYear();

    // Start slider timer
    resetAscSliderTimer();

    // Start continuous notice ticker
    setTimeout(() => {
        initTrainNotice();
    }, 400);

    // Start animated student strength counter cleanly ONCE
    setTimeout(() => {
        initStudentCounterAnimation();
    }, 300);
};

// --- Rapid Animated Student Strength Counter Engine (Single Continuous Sequence) ---
window.studentCounterAnimId = null;
window.studentCounterRunning = false;

window.initStudentCounterAnimation = function() {
    if (window.studentCounterRunning) return;

    if (window.studentCounterAnimId) {
        cancelAnimationFrame(window.studentCounterAnimId);
        window.studentCounterAnimId = null;
    }

    const elY1 = document.getElementById('countY1');
    const elY2 = document.getElementById('countY2');
    const elTot = document.getElementById('countTotal');
    const meterY1 = document.getElementById('meterY1');
    const meterY2 = document.getElementById('meterY2');
    const meterTot = document.getElementById('meterTotal');
    if (!elY1 || !elY2 || !elTot) return;

    window.studentCounterRunning = true;

    const targetY1 = 128;
    const targetY2 = 128;
    const targetTotal = 256;

    elY1.textContent = '0';
    elY2.textContent = '0';
    elTot.textContent = '0';
    if (meterY1) meterY1.style.width = '0%';
    if (meterY2) meterY2.style.width = '0%';
    if (meterTot) meterTot.style.width = '0%';

    let startTime = null;
    const p1Duration = 380; // ms for +2 1st Year (very fast count 1 to 128)
    const p2Duration = 380; // ms for +2 2nd Year (very fast count 1 to 128)
    const totalDuration = p1Duration + p2Duration;

    function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;

        if (elapsed <= p1Duration) {
            const prog1 = elapsed / p1Duration;
            const curY1 = Math.min(Math.floor(prog1 * targetY1), targetY1);
            elY1.textContent = curY1;
            if (meterY1) meterY1.style.width = `${Math.min(prog1 * 100, 100)}%`;
            elTot.textContent = curY1;
            if (meterTot) meterTot.style.width = `${Math.min((curY1 / targetTotal) * 100, 100)}%`;
            window.studentCounterAnimId = requestAnimationFrame(step);
        } else if (elapsed <= totalDuration) {
            elY1.textContent = targetY1;
            if (meterY1) meterY1.style.width = '100%';

            const prog2 = (elapsed - p1Duration) / p2Duration;
            const curY2 = Math.min(Math.floor(prog2 * targetY2), targetY2);
            elY2.textContent = curY2;
            if (meterY2) meterY2.style.width = `${Math.min(prog2 * 100, 100)}%`;

            const curTot = Math.min(targetY1 + curY2, targetTotal);
            elTot.textContent = curTot;
            if (meterTot) meterTot.style.width = `${Math.min((curTot / targetTotal) * 100, 100)}%`;
            window.studentCounterAnimId = requestAnimationFrame(step);
        } else {
            elY1.textContent = targetY1;
            elY2.textContent = targetY2;
            elTot.textContent = targetTotal;
            if (meterY1) meterY1.style.width = '100%';
            if (meterY2) meterY2.style.width = '100%';
            if (meterTot) meterTot.style.width = '100%';
            window.studentCounterRunning = false;
            window.studentCounterAnimId = null;
        }
    }

    window.studentCounterAnimId = requestAnimationFrame(step);
};

// --- Mobile Burger Menu ---
window.toggleAscMenu = function() {
    const burger = document.getElementById('asc-burger');
    const menu = document.getElementById('asc-menu');
    if (burger && menu) {
        const isOpen = menu.classList.toggle('open');
        burger.setAttribute('aria-expanded', isOpen);
    }
};

window.closeAscMenu = function() {
    const burger = document.getElementById('asc-burger');
    const menu = document.getElementById('asc-menu');
    if (burger && menu) {
        menu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
    }
};

// --- Slider Control ---
window.goToAscSlide = function(n, isUserAction = true) {
    const slides = Array.from(document.querySelectorAll('.public-portal .slide'));
    const dotsContainer = document.getElementById('asc-dots');
    if (slides.length === 0) return;

    window.currentSlideIndex = (n + slides.length) % slides.length;
    slides.forEach((s, idx) => {
        s.classList.toggle('active', idx === window.currentSlideIndex);
    });

    if (dotsContainer) {
        const dots = Array.from(dotsContainer.children);
        dots.forEach((d, idx) => {
            d.classList.toggle('on', idx === window.currentSlideIndex);
        });
    }

    if (isUserAction) resetAscSliderTimer();
};

window.navigateAscSlide = function(delta) {
    goToAscSlide(window.currentSlideIndex + delta, true);
};

function resetAscSliderTimer() {
    clearInterval(window.sliderIntervalTimer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.sliderIntervalTimer = setInterval(() => {
            goToAscSlide(window.currentSlideIndex + 1, false);
        }, 5000);
    }
}

// --- Format Date to Month Abbreviation ---
function formatNoticeMonth(dateStr) {
    if (!dateStr) return 'NOT';
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    try {
        const parts = dateStr.split('-');
        if (parts.length >= 2) {
            const m = parseInt(parts[1], 10);
            if (!isNaN(m) && m >= 1 && m <= 12) return months[m - 1];
        }
    } catch(e) {}
    return 'NOT';
}

// --- Simple Bottom-to-Top Auto-Scrolling Notice Board Engine (Zero Duplicates) ---
window.trainNoticeAnimId = null;
window.trainNoticePaused = false;

window.initTrainNotice = function() {
    if (window.trainNoticeAnimId) {
        cancelAnimationFrame(window.trainNoticeAnimId);
        window.trainNoticeAnimId = null;
    }
    const vp = document.getElementById('trainNoticeViewport');
    const track = document.getElementById('trainNoticeTrack');
    if (!vp || !track) return;
    
    // Stop if empty notices placeholder
    if (track.querySelector('.empty-notice') || track.children.length === 0) {
        track.style.transform = 'none';
        return;
    }

    window.trainNoticePaused = false;
    let currentY = 0;
    track.style.transform = 'translateY(0px)';

    let lastTime = performance.now();
    const speed = 35; // medium reading speed (~35px/s)
    let initialDelay = 1.8; // pause for 1.8s initially so user can read first notices

    function scrollStep(now) {
        if (!document.getElementById('trainNoticeViewport')) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (initialDelay > 0) {
            if (!window.trainNoticePaused) {
                initialDelay -= dt;
            }
            window.trainNoticeAnimId = requestAnimationFrame(scrollStep);
            return;
        }

        if (!window.trainNoticePaused) {
            const vpH = vp.clientHeight || 340;
            const trackH = track.offsetHeight || 200;

            currentY -= speed * dt;
            // When all notices have completely scrolled past the top
            if (currentY <= -trackH) {
                // Re-enter smoothly from bottom of the viewport
                currentY = vpH;
            }
            track.style.transform = `translateY(${currentY}px)`;
        }
        window.trainNoticeAnimId = requestAnimationFrame(scrollStep);
    }
    window.trainNoticeAnimId = requestAnimationFrame(scrollStep);
};

window.pauseTrainNotice = function() {
    window.trainNoticePaused = true;
};

window.resumeTrainNotice = function() {
    window.trainNoticePaused = false;
};

// --- Departments Carousel ---
window.navigateAscDepartment = function(delta) {
    const info = DB.getCollegeInfo();
    const departments = (info.departments && info.departments.length > 0) ? info.departments : [];
    if (departments.length === 0) return;

    window.currentDepartmentIndex = (window.currentDepartmentIndex + delta + departments.length) % departments.length;
    updateDepartmentCard(departments[window.currentDepartmentIndex]);
};

window.selectAscDepartment = function(idx) {
    const info = DB.getCollegeInfo();
    const departments = (info.departments && info.departments.length > 0) ? info.departments : [];
    if (!departments[idx]) return;

    window.currentDepartmentIndex = idx;
    updateDepartmentCard(departments[idx]);
};

function updateDepartmentCard(dep) {
    const nameEl = document.getElementById('dName');
    const badgeEl = document.getElementById('dBadge');
    if (nameEl) nameEl.textContent = dep.name;
    if (badgeEl) {
        if (dep.logoUrl) {
            badgeEl.innerHTML = `<img src="${dep.logoUrl}" alt="${dep.name}">`;
        } else {
            badgeEl.textContent = dep.badge || dep.name.charAt(0);
        }
    }

    // Update dots active status
    document.querySelectorAll('.dep-dot').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === window.currentDepartmentIndex);
    });
}

// ==========================================================================
// Interactive Modals (Login, Profile, Message, Departments, Gallery, MarkSheet)
// ==========================================================================

// Helper to open modal
function openAscModal(title, htmlContent) {
    let container = document.getElementById('ascModalContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'ascModalContainer';
        document.body.appendChild(container);
    }

    container.innerHTML = `
        <div id="ascModalOverlay" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-fade-in" onclick="if(event.target === this) closeAscModal()">
            <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden relative border border-gray-100">
                <!-- Header -->
                <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h3 class="text-xl font-bold text-gray-800 flex items-center gap-2">
                        ${title}
                    </h3>
                    <button onclick="closeAscModal()" class="w-8 h-8 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition">
                        <i class="fas fa-times text-lg"></i>
                    </button>
                </div>
                <!-- Body -->
                <div class="p-6 overflow-y-auto text-gray-700 leading-relaxed">
                    ${htmlContent}
                </div>
            </div>
        </div>
    `;
}

window.closeAscModal = function() {
    const overlay = document.getElementById('ascModalOverlay');
    if (overlay) overlay.remove();
};

// 1. Portal Login Modal
window.openPublicLoginModal = function() {
    const info = DB.getCollegeInfo();
    const content = `
        <div class="text-center mb-6">
            <img src="${info.logoUrl || '/api/image/6a775a38ea2eb01bf7f9ed39'}" class="w-20 h-20 mx-auto object-contain mb-3" alt="Logo" onerror="this.src='images/logo.svg'">
            <h4 class="text-xl font-bold text-primary">${info.name || 'Narayani Science Higher Secondary School'}</h4>
            <p class="text-sm text-gray-500">Student, Staff & Administrator Portal</p>
        </div>
        
        <form onsubmit="handlePublicLogin(event)" class="space-y-4 max-w-md mx-auto">
            <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">User ID / Roll No</label>
                <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                        <i class="fas fa-user"></i>
                    </span>
                    <input type="text" id="public_userid" required 
                           class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none transition" 
                           placeholder="Enter Roll No or Staff ID (or 'admin')">
                </div>
            </div>
            
            <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                        <i class="fas fa-lock"></i>
                    </span>
                    <input type="password" id="public_password" required 
                           class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none transition" 
                           placeholder="••••••••">
                </div>
            </div>
            
            <div class="flex items-center justify-between text-sm">
                <label class="flex items-center text-gray-600 cursor-pointer">
                    <input type="checkbox" id="public_remember" class="mr-2 rounded text-teal-600"> Remember me
                </label>
                <a href="javascript:void(0)" onclick="showToast('Please visit the Administrative Office with your College ID to reset credentials.', 'info')" class="text-teal-700 font-semibold hover:underline">
                    Forgot Password?
                </a>
            </div>
            
            <button type="submit" id="public_login_btn" class="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold text-lg shadow-md transition flex items-center justify-center gap-2">
                <i class="fas fa-sign-in-alt"></i> Login Now
            </button>
        </form>
    `;
    openAscModal('<i class="fas fa-shield-alt text-teal-700"></i> Portal Login', content);
};

window.handlePublicLogin = async function(e) {
    e.preventDefault();
    const id = document.getElementById('public_userid').value.trim();
    const password = document.getElementById('public_password').value.trim();
    const btn = document.getElementById('public_login_btn');
    
    if (!id || !password) {
        showToast('Please enter both User ID and Password', 'error');
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Authenticating...';
    }

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, password })
        });
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            sessionStorage.setItem('cms_token', data.token);
            sessionStorage.setItem('cms_currentUser', JSON.stringify(data.user));
            sessionStorage.setItem('cms_user', JSON.stringify(data.user));
            if (window.socket) window.socket.emit('get_full_state', { token: data.token });
            closeAscModal();
            showToast(`Welcome back, ${currentUser.name}!`);
            
            const staffRecord = (typeof DB !== 'undefined' && typeof DB.getStaff === 'function') 
                ? DB.getStaff().find(s => String(s.id).toLowerCase() === String(currentUser.id).toLowerCase()) 
                : null;
            const isLib = (currentUser.role === 'librarian') || 
                          (currentUser.designation && currentUser.designation.toLowerCase() === 'librarian') ||
                          (staffRecord && staffRecord.designation && staffRecord.designation.toLowerCase() === 'librarian');

            if (isLib) {
                currentUser.designation = 'Librarian';
                currentUser.role = 'librarian';
                sessionStorage.setItem('cms_currentUser', JSON.stringify(currentUser));
                setTimeout(() => navigate('librarian'), 100);
            } else {
                setTimeout(() => navigate(currentUser.role), 100);
            }
        } else {
            showToast(data.error || 'Invalid User ID or Password', 'error');
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login Now';
            }
        }
    } catch (err) {
        console.warn('API error, attempting local testing fallback', err);
        if (id.toLowerCase() === 'admin' && (password === 'Jagannath#1234!' || password === 'admin')) {
            currentUser = { id: 'admin', role: 'admin', name: 'System Administrator' };
            sessionStorage.setItem('cms_currentUser', JSON.stringify(currentUser));
            sessionStorage.setItem('cms_user', JSON.stringify(currentUser));
            closeAscModal();
            showToast(`Welcome back, ${currentUser.name}!`);
            navigate('admin');
            return;
        }
        showToast('Login request failed. Check server connection.', 'error');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login Now';
        }
    }
};

// 2. MarkSheet / Results Search Modal
window.openMarkSheetSearchModal = function() {
    const content = `
        <div class="text-center mb-6">
            <h4 class="text-xl font-bold text-gray-800">Student Marksheet & Result Verification</h4>
            <p class="text-sm text-gray-500">Enter your Academic Year and Roll Number to view results</p>
        </div>
        <div class="space-y-4 max-w-md mx-auto">
            <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Select Year</label>
                <select id="ms_search_year" class="w-full px-4 py-2.5 rounded-lg border border-gray-300">
                    <option value="+2 1st year">+2 1st Year</option>
                    <option value="+2 2nd year">+2 2nd Year</option>
                </select>
            </div>
            <div>
                <label class="block text-sm font-semibold text-gray-700 mb-1">Enter Roll Number</label>
                <input type="text" id="ms_search_roll" class="w-full px-4 py-2.5 rounded-lg border border-gray-300" placeholder="e.g. 101 or Roll-01">
            </div>
            <button onclick="executePublicMarksheetSearch()" class="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold shadow transition">
                <i class="fas fa-search mr-2"></i> Search Marksheet
            </button>
            <div id="ms_search_result" class="mt-4"></div>
        </div>
    `;
    openAscModal('<i class="fas fa-graduation-cap text-teal-700"></i> Download MarkSheet', content);
};

window.executePublicMarksheetSearch = function() {
    const year = document.getElementById('ms_search_year').value;
    const roll = document.getElementById('ms_search_roll').value.trim();
    const resultDiv = document.getElementById('ms_search_result');
    if (!roll) {
        showToast('Please enter a roll number', 'error');
        return;
    }

    const students = DB.getStudents();
    const student = students.find(s => s.year === year && String(s.rollNo).toLowerCase() === roll.toLowerCase());

    if (!student) {
        resultDiv.innerHTML = `<div class="p-4 bg-red-50 text-red-700 rounded-lg text-center font-medium">No student record found with Roll Number "${roll}" in ${year}.</div>`;
        return;
    }

    const exams = DB.getExams().filter(e => e.targetYear === year && e.published && e.results && e.results[student.rollNo]);

    resultDiv.innerHTML = `
        <div class="p-4 bg-green-50 rounded-lg border border-green-200">
            <h5 class="font-bold text-green-900 text-lg">${student.name}</h5>
            <p class="text-sm text-green-700 mb-3">Roll No: <b>${student.rollNo}</b> | Stream: Science | ${year}</p>
            
            ${exams.length > 0 ? `
                <div class="space-y-2">
                    <p class="font-semibold text-gray-800 text-sm">Published Examination Results:</p>
                    ${exams.map(e => `
                        <div class="flex justify-between items-center p-2 bg-white rounded border border-gray-200 text-sm">
                            <span class="font-medium">${e.title}</span>
                            <button onclick="closeAscModal(); openPublicLoginModal(); showToast('Please log in with Roll No ${student.rollNo} to view and print your full certified Marksheet', 'info');" class="px-3 py-1 bg-teal-700 text-white rounded text-xs font-bold hover:bg-teal-800">
                                <i class="fas fa-file-download mr-1"></i> View Marksheet
                            </button>
                        </div>
                    `).join('')}
                </div>
            ` : `<p class="text-xs text-gray-500 italic">No published exam results currently found for this batch.</p>`}
        </div>
    `;
};

// 3. Principal Profile Modal
window.openPrincipalProfileModal = function() {
    const info = DB.getCollegeInfo();
    const content = `
        <div class="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <div class="w-36 h-36 rounded-full overflow-hidden border-4 border-teal-700 shadow-md shrink-0 bg-gray-100">
                <img src="${info.principalImageUrl || 'images/principal.svg'}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
            </div>
            <div>
                <h4 class="text-2xl font-bold text-gray-900">${info.principal || 'Mr. Pranaba Prasad Panda'}</h4>
                <p class="text-teal-700 font-bold text-lg mb-2">${info.principalDesignation || 'Principal I/C'}</p>
                <p class="text-sm text-gray-600 font-medium mb-4">${info.principalQualification || 'M.A MPHILL'}</p>
                <div class="border-t pt-3 text-gray-700 leading-relaxed">
                    <p>${info.principalProfile || 'Serving as Principal with dedication to quality higher secondary education, disciplined learning, and holistic character development for the students.'}</p>
                </div>
            </div>
        </div>
    `;
    openAscModal('<i class="fas fa-user-tie text-teal-700"></i> Principal Profile', content);
};

// 4. Principal Message Modal
window.openPrincipalMessageModal = function() {
    const info = DB.getCollegeInfo();
    const content = `
        <div class="space-y-4">
            <div class="flex items-center gap-4 border-b pb-4">
                <img src="${info.principalImageUrl || '/api/image/6b0bb547b87f886124f86ad6'}" class="w-16 h-16 rounded-full object-cover border-2 border-teal-700" onerror="this.src='images/principal.svg'">
                <div>
                    <h5 class="font-bold text-lg text-gray-900">${info.principal || 'Mr. Pranaba Prasad Panda'}</h5>
                    <p class="text-xs text-teal-700 font-semibold">${info.principalDesignation || 'Principal I/C'} • ${info.name || 'Narayani Science Higher Secondary School'}</p>
                </div>
            </div>
            <div class="text-gray-700 text-base leading-relaxed italic bg-teal-50 p-6 rounded-xl border border-teal-100">
                <i class="fas fa-quote-left text-teal-600 text-2xl mr-2"></i>
                ${info.principalMessage || 'Welcome to Narayani Science Higher Secondary School. Our institution is dedicated to academic excellence, character building, and holistic development for every student. We inspire each student to pursue knowledge with integrity and compassion.'}
                <i class="fas fa-quote-right text-teal-600 text-2xl ml-2"></i>
            </div>
        </div>
    `;
    openAscModal('<i class="fas fa-comment-dots text-teal-700"></i> Principal\'s Message', content);
};

// 5. Welcome Read More Modal
window.openWelcomeReadMoreModal = function() {
    const info = DB.getCollegeInfo();
    const content = `
        <div class="space-y-4">
            <h4 class="text-2xl font-bold text-red-600">${info.welcomeTitle || 'Welcome to Narayani Science Higher Secondary School'}</h4>
            <div class="text-gray-700 leading-relaxed space-y-3">
                ${(info.welcomeText || '').split('\n\n').map(p => `<p>${p}</p>`).join('')}
                ${info.welcomeReadMore ? `
                    <div class="mt-4 p-4 bg-gray-50 rounded-lg border-l-4 border-teal-700">
                        <h5 class="font-bold text-gray-900 mb-2">Our Heritage & Mission:</h5>
                        <p>${info.welcomeReadMore}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    openAscModal('<i class="fas fa-university text-teal-700"></i> About Our Institution', content);
};

// 6. Department Details Modal (Displays Department Overview & Per-Department Faculty & Staff)
window.viewDepartmentDetailsModal = function() {
    const info = DB.getCollegeInfo();
    const departments = (info.departments && info.departments.length > 0) ? info.departments : [];
    const dep = departments[window.currentDepartmentIndex] || { name: 'ODIA', description: 'Department of Odia language and literature.' };
    const staffList = dep.staff || [];

    const content = `
        <div class="space-y-6">
            <!-- Department Top Header -->
            <div class="flex items-center gap-4 border-b pb-4">
                <div class="w-16 h-16 rounded-full bg-slate-800 text-rose-400 font-bold text-2xl flex items-center justify-center border-4 border-rose-700 overflow-hidden shrink-0 shadow">
                    ${dep.logoUrl ? `<img src="${dep.logoUrl}" class="w-full h-full object-cover">` : (dep.badge || dep.name.charAt(0))}
                </div>
                <div>
                    <h4 class="text-2xl font-bold text-teal-800">Department of ${dep.name}</h4>
                    <p class="text-sm text-gray-500">Head of Department: <b>${dep.hod || 'Senior Faculty'}</b></p>
                </div>
            </div>
            
            ${(dep.description && !dep.description.includes('CHSE Odisha and Berhampur University')) ? `
                <div class="text-gray-700 leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-200 text-sm">
                    ${dep.description}
                </div>
            ` : ''}
            
            <!-- Department Faculty & Staff Section -->
            <div>
                <div class="flex items-center justify-between mb-3">
                    <h5 class="font-bold text-lg text-gray-900 flex items-center gap-2">
                        <i class="fas fa-chalkboard-teacher text-teal-700"></i> Department Faculty &amp; Staff
                    </h5>
                    <span class="text-xs bg-teal-100 text-teal-800 font-bold px-2.5 py-1 rounded-full">${staffList.length} Faculty Members</span>
                </div>

                ${staffList.length > 0 ? `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${staffList.map(st => `
                            <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col justify-between hover:border-teal-600 transition">
                                <div class="flex items-start gap-3">
                                    <div class="relative group/face cursor-pointer shrink-0" onclick="openStaffThoughtModal('${dep.id}', '${st.id}')" title="Click face to read message / thought from ${st.name}">
                                        <div class="w-16 h-16 rounded-full overflow-hidden border-2 border-teal-600 bg-gray-100 shadow-sm flex items-center justify-center transform group-hover/face:scale-105 transition-all ring-2 ring-teal-300 ring-offset-2">
                                            ${st.imageUrl ? `
                                                <img src="${st.imageUrl}" alt="${st.name}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
                                            ` : `
                                                <i class="fas fa-user-tie text-2xl text-teal-700"></i>
                                            `}
                                        </div>
                                        <span class="absolute -bottom-1 -right-1 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] shadow border border-white" title="Click to view message">
                                            <i class="fas fa-comment-dots"></i>
                                        </span>
                                    </div>
                                    <div class="flex-grow min-w-0">
                                        <h6 class="font-bold text-gray-900 text-base leading-tight">${st.name}</h6>
                                        <p class="text-xs font-bold text-teal-700 mt-0.5">${st.designation || 'Faculty Member'}</p>
                                        ${st.qualification ? `<p class="text-xs text-gray-500 font-medium">${st.qualification}</p>` : ''}
                                        <button type="button" onclick="openStaffThoughtModal('${dep.id}', '${st.id}')" class="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:text-teal-900 hover:underline">
                                            <i class="fas fa-comment-dots text-teal-600"></i> Read Thought / Message
                                        </button>
                                    </div>
                                </div>
                                ${(st.thought || st.message || st.about) ? `
                                    <div class="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-600 leading-relaxed italic bg-teal-50/50 p-2.5 rounded cursor-pointer hover:bg-teal-100/50 transition" onclick="openStaffThoughtModal('${dep.id}', '${st.id}')" title="Click to open full message">
                                        <i class="fas fa-quote-left text-teal-600 mr-1 text-[10px]"></i>${st.thought || st.message || st.about}
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="p-6 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <i class="fas fa-users text-3xl text-gray-400 mb-2"></i>
                        <p class="font-medium text-sm">Faculty profiles for this department will be published shortly by the college administration.</p>
                    </div>
                `}
            </div>
        </div>
    `;
    openAscModal(`<i class="fas fa-book-open text-teal-700"></i> Department of ${dep.name}`, content);
};

// Staff Thought / Message Modal (Opened when pressing staff face)
window.openStaffThoughtModal = function(depId, staffId) {
    const info = DB.getCollegeInfo();
    const departments = (info.departments && info.departments.length > 0) ? info.departments : [];
    const dep = departments.find(d => d.id === depId) || departments[window.currentDepartmentIndex] || { name: 'Department' };
    const staff = (dep.staff || []).find(s => s.id === staffId);
    if (!staff) return;

    const thoughtMessage = staff.thought || staff.message || staff.about || 'Welcome to our department! Strive for academic excellence, intellectual curiosity, and dedicated learning in all your endeavors.';

    const modalHtml = `
        <div class="text-center p-2">
            <!-- Staff Face Avatar -->
            <div class="relative inline-block mx-auto mb-3">
                <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-teal-600 bg-gray-100 shadow-lg mx-auto flex items-center justify-center ring-4 ring-teal-100">
                    ${staff.imageUrl ? `
                        <img src="${staff.imageUrl}" alt="${staff.name}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
                    ` : `
                        <i class="fas fa-user-tie text-4xl text-teal-700"></i>
                    `}
                </div>
                <div class="absolute bottom-0 right-0 bg-teal-600 text-white rounded-full p-1.5 shadow border-2 border-white">
                    <i class="fas fa-quote-right text-xs"></i>
                </div>
            </div>

            <!-- Staff Identity -->
            <h3 class="text-xl font-extrabold text-gray-900">${staff.name}</h3>
            <p class="text-sm font-bold text-teal-700 mt-0.5">${staff.designation || 'Faculty Member'}</p>
            ${staff.qualification ? `<p class="text-xs text-gray-500 font-medium">${staff.qualification}</p>` : ''}
            <p class="text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">Department of ${dep.name}</p>

            <!-- Staff Thought / Message Card -->
            <div class="mt-5 bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 rounded-2xl p-6 text-left relative shadow-sm">
                <i class="fas fa-quote-left text-teal-300 text-3xl absolute top-3 left-4 opacity-50"></i>
                <div class="relative z-10 pt-2">
                    <p class="text-xs font-bold text-teal-900 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <i class="fas fa-lightbulb text-amber-500"></i> Faculty Thought &amp; Message
                    </p>
                    <p class="text-gray-800 text-base leading-relaxed italic font-serif">
                        "${thoughtMessage}"
                    </p>
                </div>
            </div>

            ${staff.about && staff.about !== thoughtMessage ? `
                <div class="mt-4 text-left p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 leading-relaxed">
                    <b class="text-gray-800">Academic Background &amp; Bio:</b> ${staff.about}
                </div>
            ` : ''}

            <div class="mt-6 flex items-center justify-center gap-3">
                <button onclick="viewDepartmentDetailsModal()" class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold text-sm transition flex items-center gap-2">
                    <i class="fas fa-arrow-left"></i> Back to Department
                </button>
                <button onclick="closeAscModal()" class="px-6 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold text-sm shadow transition">
                    Close
                </button>
            </div>
        </div>
    `;
    openAscModal(`<i class="fas fa-comment-dots text-teal-600 mr-2"></i> Message from ${staff.name}`, modalHtml);
};

// 7. Full Image Gallery Modal / Lightbox
window.openAllGalleryModal = function(selectedId) {
    const gallery = DB.getGallery();
    const content = `
        <div>
            <p class="text-sm text-gray-500 mb-4">Capturing moments of academic, cultural, and sports achievements at Narayani Science Higher Secondary School.</p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${gallery.map(img => `
                    <div class="rounded-lg overflow-hidden shadow border border-gray-200 bg-white">
                        <img src="${img.url}" class="w-full aspect-video object-cover" alt="${img.title || 'Gallery'}">
                        <div class="p-3 text-center font-bold text-gray-800 text-sm bg-gray-50">
                            ${img.title || 'College Event'}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    openAscModal('<i class="fas fa-images text-teal-700"></i> College Photo Gallery', content);
};

// Anti-Ragging Committee Detailed Modal
window.openAntiRaggingModal = function() {
    const info = DB.getCollegeInfo();
    const members = (info.antiRaggingCommittee && info.antiRaggingCommittee.length > 0) ? info.antiRaggingCommittee : [];

    const content = `
        <div class="space-y-6">
            <!-- Zero Tolerance Banner -->
            <div class="p-4 bg-red-50 rounded-xl border border-red-200 text-red-900 flex items-start gap-3">
                <i class="fas fa-shield-alt text-2xl text-red-600 mt-1 shrink-0"></i>
                <div>
                    <h5 class="font-bold text-lg mb-1">Zero Tolerance for Ragging</h5>
                    <p class="text-sm leading-relaxed">
                        In accordance with Supreme Court regulations, UGC guidelines, and Berhampur University statutes, ragging in any form inside or outside the institution campus is strictly prohibited. Exemplary disciplinary action, suspension, expulsion, and FIR registration will be initiated against violators.
                    </p>
                </div>
            </div>

            <!-- 24x7 Helplines -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div class="p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <p class="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1"><i class="fas fa-phone-alt mr-1"></i> National Toll-Free Helpline (24x7)</p>
                    <p class="text-lg font-extrabold text-amber-900">1800-180-5522</p>
                </div>
                <div class="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p class="text-xs font-bold text-blue-800 uppercase tracking-wider mb-1"><i class="fas fa-envelope mr-1"></i> Official Anti-Ragging Email</p>
                    <p class="text-base font-bold text-blue-900 break-all">helpline@antiragging.in</p>
                </div>
            </div>

            <!-- Committee Members Table -->
            <div>
                <h5 class="font-bold text-lg text-gray-900 mb-3 flex items-center justify-between">
                    <span><i class="fas fa-users text-teal-700 mr-2"></i> Anti-Ragging Committee Members</span>
                    <span class="text-xs bg-teal-100 text-teal-800 font-bold px-2.5 py-1 rounded-full">${members.length} Members</span>
                </h5>

                <div class="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-teal-700 text-white font-bold uppercase text-xs tracking-wider">
                            <tr>
                                <th class="px-3 py-3 text-center w-12">Sl No</th>
                                <th class="px-3 py-3 text-center w-20">Photograph</th>
                                <th class="px-4 py-3">Position in Committee</th>
                                <th class="px-4 py-3">Name</th>
                                <th class="px-4 py-3">Designation / Role</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100 bg-white">
                            ${members.map((m, idx) => `
                                <tr class="hover:bg-teal-50/50 transition">
                                    <td class="px-3 py-3 text-center font-bold text-gray-600">${m.slNo || (idx + 1)}</td>
                                    <td class="px-3 py-3 text-center">
                                        <div class="w-12 h-12 rounded-full overflow-hidden mx-auto border-2 border-teal-600 bg-gray-100 flex items-center justify-center shadow-sm">
                                            ${m.photoUrl ? `
                                                <img src="${m.photoUrl}" alt="${m.name}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
                                            ` : `
                                                <i class="fas fa-user text-teal-700 text-lg"></i>
                                            `}
                                        </div>
                                    </td>
                                    <td class="px-4 py-3 font-bold text-teal-900">
                                        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${m.position && m.position.toLowerCase().includes('chair') ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-gray-100 text-gray-800'}">
                                            ${m.position || 'Member'}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3 font-bold text-gray-900">${m.name}</td>
                                    <td class="px-4 py-3 text-gray-600 text-xs">${m.designation || 'Faculty Member'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    openAscModal('<i class="fas fa-shield-alt text-red-600"></i> Anti-Ragging Committee & Redressal Cell', content);
};

// 8. Action Tile Information Modal (4 Core Tiles: Administration, Course Offered, Anti-Ragging Committee, Scholarship)
window.openActionTileModal = function(tileName) {
    const info = DB.getCollegeInfo();
    const tilesContent = info.tilesContent || {};

    if (tileName === 'Anti-Ragging Committee') {
        openAntiRaggingModal();
        return;
    }

    let title = tileName;
    let body = '';

    switch(tileName) {
        case 'Administration':
            title = 'College Administration';
            body = `
                <div class="space-y-4">
                    <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 text-gray-800 leading-relaxed whitespace-pre-wrap text-sm">
${tilesContent.administration || `The administration of ${info.name || 'Narayani Science Higher Secondary School'} is headed by the Principal I/C, assisted by senior faculty members and administrative staff.

• Principal I/C: ${info.principal || 'Mr. Pranaba Prasad Panda'}
• Academic Bursar: Dr. S. K. Rath
• Accounts Bursar: Dr. R. C. Panda
• Office Contact: ${info.contactNumber || '+91 9438076636'}
• Official Email: ${info.email || 'Narayani@gmail.com'}`}
                    </div>
                </div>
            `;
            break;
        case 'Course Offered':
            title = 'Courses Offered';
            body = `
                <div class="space-y-4">
                    <div class="p-4 bg-green-50 rounded-xl border border-green-200 text-gray-800 leading-relaxed whitespace-pre-wrap text-sm">
${tilesContent.courseOffered || `${info.name || 'Narayani Science Higher Secondary School'} offers Higher Secondary (+2) and Degree courses across Science and Arts streams:

• +2 Science: Physics, Chemistry, Mathematics, Biology, Information Technology
• +2 Arts: History, Political Science, Economics, Odia, English`}
                    </div>
                </div>
            `;
            break;
        case 'Scholarship':
            title = 'Scholarships & Financial Aid';
            body = `
                <div class="space-y-4">
                    <div class="p-4 bg-amber-50 rounded-xl border border-amber-200 text-gray-800 leading-relaxed whitespace-pre-wrap text-sm">
${tilesContent.scholarship || `Eligible students can apply for diverse financial assistance programs:

• e-Medhabruti: Govt of Odisha merit scholarship for higher education.
• PRERANA Post-Matric Scholarship: SC/ST/OBC/SEBC welfare scholarship.
• National Scholarship Portal (NSP): Central government merit-cum-means assistance.
• Kalia Scholarship: Financial assistance for children of farmers.
• Banishree Scholarship: Financial support for differently-abled students.`}
                    </div>
                </div>
            `;
            break;
        default:
            body = `<p>Detailed information for ${tileName} will be announced soon.</p>`;
    }

    openAscModal(`<i class="fas fa-info-circle text-teal-700"></i> ${title}`, body);
};

window.handleQuickLinkClick = function(title) {
    openAscModal(`<i class="fas fa-external-link-alt text-teal-700"></i> ${title}`, `
        <div class="space-y-3">
            <h5 class="font-bold text-lg text-gray-900">${title}</h5>
            <p>Access for <b>${title}</b> is currently routed through the College Management System.</p>
            <p class="text-sm text-gray-500">Contact the Administrative Section for forms and documentation.</p>
        </div>
    `);
};
