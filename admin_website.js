// ==========================================================================
// Admin Website CMS & Content Management
// Allows Admin to control English/Odia names, Slider showcase, Principal I/C,
// Quick Links, Departments, Image Gallery, Important Links, and Contact info.
// ==========================================================================

window.activeWebsiteCmsTab = 'identity';

window.renderAdminWebsite = function() {
    window.currentAdminView = 'website';
    const info = DB.getCollegeInfo();
    const gallery = DB.getGallery();

    const showcaseImages = info.showcaseImages || [];
    const quickLinks = info.quickLinks || [];
    const departments = info.departments || [];
    const importantLinks = info.importantLinks || [];

    return `
    <div class="animate-fade-in pb-16">
        <!-- Top Title Bar -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="text-3xl font-extrabold text-gray-800 dark:text-white flex items-center gap-3">
                    <span class="p-2.5 bg-teal-600 text-white rounded-xl shadow-md">
                        <i class="fas fa-globe"></i>
                    </span>
                    Public Website CMS
                </h2>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Control all public-facing content: English/Odia names, showcase slider, Principal I/C, quick links, departments, gallery & important links.
                </p>
            </div>
            <div class="flex items-center gap-3">
                <button onclick="navigate('home')" target="_blank" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold rounded-lg transition flex items-center gap-2">
                    <i class="fas fa-external-link-alt"></i> Preview Public Page
                </button>
            </div>
        </div>

        <!-- CMS Navigation Tabs -->
        <div class="flex border-b border-gray-200 dark:border-gray-700 mb-6 overflow-x-auto custom-scrollbar bg-white dark:bg-gray-800 rounded-t-xl p-2 gap-2 shadow-sm">
            <button onclick="switchWebsiteCmsTab('identity')" id="tab-btn-identity" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'identity' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-id-card mr-1.5"></i> College Identity & Names
            </button>
            <button onclick="switchWebsiteCmsTab('slider')" id="tab-btn-slider" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'slider' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-images mr-1.5"></i> Showcase Slider (${showcaseImages.length})
            </button>
            <button onclick="switchWebsiteCmsTab('principal')" id="tab-btn-principal" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'principal' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-user-tie mr-1.5"></i> Principal I/C
            </button>
            <button onclick="switchWebsiteCmsTab('welcome')" id="tab-btn-welcome" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'welcome' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-university mr-1.5"></i> Welcome & About Us
            </button>
            <button onclick="switchWebsiteCmsTab('actiontiles')" id="tab-btn-actiontiles" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'actiontiles' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-th-large mr-1.5"></i> Action Tiles Content
            </button>
            <button onclick="switchWebsiteCmsTab('antiragging')" id="tab-btn-antiragging" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'antiragging' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-shield-alt mr-1.5"></i> Anti-Ragging Committee (${(info.antiRaggingCommittee || []).length})
            </button>
            <button onclick="switchWebsiteCmsTab('departments')" id="tab-btn-departments" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'departments' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-building mr-1.5"></i> Departments & Staff (${departments.length})
            </button>
            <button onclick="switchWebsiteCmsTab('quicklinks')" id="tab-btn-quicklinks" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'quicklinks' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-link mr-1.5"></i> Quick Links (${quickLinks.length})
            </button>
            <button onclick="switchWebsiteCmsTab('gallery')" id="tab-btn-gallery" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'gallery' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-camera-retro mr-1.5"></i> Image Gallery (${gallery.length})
            </button>
            <button onclick="switchWebsiteCmsTab('important')" id="tab-btn-important" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'important' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-external-link-square-alt mr-1.5"></i> Important Links (${importantLinks.length})
            </button>
            <button onclick="switchWebsiteCmsTab('contact')" id="tab-btn-contact" class="cms-nav-tab px-4 py-2.5 rounded-lg font-bold text-sm transition whitespace-nowrap ${window.activeWebsiteCmsTab === 'contact' ? 'bg-teal-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-map-marked-alt mr-1.5"></i> Contact & Map
            </button>
        </div>

        <!-- Tab 1: College Identity & Names -->
        <div id="cms-tab-identity" class="cms-tab-content ${window.activeWebsiteCmsTab === 'identity' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-4xl">
                <h3 class="text-xl font-bold mb-4 text-teal-800 dark:text-teal-400 border-b pb-2 flex items-center gap-2">
                    <i class="fas fa-id-card"></i> College Name, Odia Title & Crest
                </h3>
                <form onsubmit="handleSaveCmsIdentity(event)" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                                English Name of the College <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="cms_name" value="${info.name || ''}" required 
                                   class="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-bold text-lg"
                                   placeholder="e.g. ASKA SCIENCE COLLEGE, ASKA, GANJAM">
                            <p class="text-xs text-gray-500 mt-1">Displayed in the main header in italic bold typography.</p>
                        </div>

                        <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                                Odia Name of the College (ଓଡ଼ିଆ ନାମ) <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="cms_odia_name" value="${info.odiaName || ''}" required 
                                   class="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-bold text-lg"
                                   placeholder="e.g. ଆସିକା ବିଜ୍ଞାନ ମହାବିଦ୍ୟାଳୟ, ଆସିକା">
                            <p class="text-xs text-gray-500 mt-1">Displayed directly underneath the English name in genuine Odia script.</p>
                        </div>


                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                                College Crest / Logo Image
                            </label>
                            <div class="flex items-center gap-4 mb-2">
                                <img src="${info.logoUrl || 'images/logo.svg'}" class="h-20 w-20 object-contain p-1 border rounded bg-white" alt="Crest">
                                <div class="flex-grow">
                                    <input type="file" id="cms_logo_file" accept="image/*" class="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-600 file:text-white hover:file:bg-teal-700">
                                    <p class="text-xs text-gray-500 mt-1">Leave empty to keep current crest (SVG / PNG recommended).</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                                Running Marquee Announcement Text
                            </label>
                            <textarea id="cms_marquee" rows="3" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                      placeholder="WELCOME TO ASKA SCIENCE COLLEGE • Admissions and notices are published on this website...">${info.marqueeText || ''}</textarea>
                            <p class="text-xs text-gray-500 mt-1">Flows smoothly along the megaphone announcement ticker on the front page.</p>
                        </div>
                    </div>

                    <div class="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="submit" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow transition flex items-center gap-2">
                            <i class="fas fa-save"></i> Save College Identity
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Tab 2: Main Image Showcase (Slider) -->
        <div id="cms-tab-slider" class="cms-tab-content ${window.activeWebsiteCmsTab === 'slider' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-images"></i> Main Image Showcase (1st Show)
                        </h3>
                        <p class="text-sm text-gray-500">Manage the hero slides on the homepage. Each slide can have a title and optional college crest watermark.</p>
                    </div>
                    <button onclick="openAddSlideModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2">
                        <i class="fas fa-plus"></i> Add New Slide
                    </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6" id="cms-slides-list">
                    ${showcaseImages.map((slide, idx) => `
                        <div class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm relative group">
                            <div class="aspect-video relative bg-gray-100 dark:bg-gray-900">
                                <img src="${slide.url}" class="w-full h-full object-cover" onerror="this.src='images/gate.svg'">
                                ${slide.showEmblem !== false ? `
                                    <div class="absolute right-0 top-0 bottom-0 w-1/4 bg-white/90 border-l-4 border-yellow-400 flex items-center justify-center p-2">
                                        <img src="${info.logoUrl || 'images/logo.svg'}" class="max-h-16 object-contain">
                                    </div>
                                ` : ''}
                                <span class="absolute top-2 left-2 px-2.5 py-1 bg-black/70 text-white text-xs font-bold rounded">
                                    Slide ${idx + 1}
                                </span>
                            </div>
                            <div class="p-4 flex items-center justify-between">
                                <div>
                                    <h4 class="font-bold text-gray-800 dark:text-white text-sm">${slide.title || 'Campus Image'}</h4>
                                    <p class="text-xs text-gray-500">${slide.showEmblem !== false ? 'Crest Watermark: Enabled' : 'Crest Watermark: Hidden'}</p>
                                </div>
                                <button onclick="handleDeleteSlide('${slide.id}')" class="p-2 text-red-500 hover:bg-red-50 rounded-lg transition" title="Delete Slide">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Tab 3: Principal I/C -->
        <div id="cms-tab-principal" class="cms-tab-content ${window.activeWebsiteCmsTab === 'principal' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-4xl">
                <h3 class="text-xl font-bold mb-4 text-teal-800 dark:text-teal-400 border-b pb-2 flex items-center gap-2">
                    <i class="fas fa-user-tie"></i> Principal I/C Information & Message
                </h3>
                <form onsubmit="handleSaveCmsPrincipal(event)" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Principal Name</label>
                            <input type="text" id="cms_p_name" value="${info.principal || ''}" required 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-bold"
                                   placeholder="e.g. SRI BIBHUTI BHUSANA BEBARTA">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Designation</label>
                            <input type="text" id="cms_p_desig" value="${info.principalDesignation || 'Principal I/C'}" required 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                   placeholder="e.g. Principal I/C">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Academic Qualification</label>
                            <input type="text" id="cms_p_qual" value="${info.principalQualification || ''}" required 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                   placeholder="e.g. M.A (Reader Economics)">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Principal Photo</label>
                            <div class="flex items-center gap-4">
                                <img src="${info.principalImageUrl || 'images/principal.svg'}" class="w-16 h-16 rounded-full object-cover border-2 border-teal-600" onerror="this.src='images/principal.svg'">
                                <input type="file" id="cms_p_photo" accept="image/*" class="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-teal-600 file:text-white">
                            </div>
                        </div>

                        <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Principal Profile / Biography (View Profile Modal)</label>
                            <textarea id="cms_p_profile" rows="3" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                      placeholder="Distinguished career profile and academic contributions...">${info.principalProfile || ''}</textarea>
                        </div>

                        <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Principal's Message (Message Modal)</label>
                            <textarea id="cms_p_message" rows="4" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                      placeholder="Welcome message for students, faculty and visitors...">${info.principalMessage || ''}</textarea>
                        </div>
                    </div>

                    <div class="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="submit" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow transition flex items-center gap-2">
                            <i class="fas fa-save"></i> Save Principal Details
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Tab 4: Welcome & About Us -->
        <div id="cms-tab-welcome" class="cms-tab-content ${window.activeWebsiteCmsTab === 'welcome' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-4xl">
                <h3 class="text-xl font-bold mb-4 text-teal-800 dark:text-teal-400 border-b pb-2 flex items-center gap-2">
                    <i class="fas fa-university"></i> Welcome Section & Institutional History
                </h3>
                <form onsubmit="handleSaveCmsWelcome(event)" class="space-y-6">
                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Welcome Section Title</label>
                        <input type="text" id="cms_w_title" value="${info.welcomeTitle || 'Welcome to Narayani Science Higher Secondary School'}" required 
                               class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-bold">
                    </div>

                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Frontpage Welcome Paragraphs</label>
                        <textarea id="cms_w_text" rows="5" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white leading-relaxed"
                                  placeholder="Separate paragraphs with a blank line...">${info.welcomeText || ''}</textarea>
                        <p class="text-xs text-gray-500 mt-1">Displayed directly on the homepage welcome section.</p>
                    </div>

                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Extended History / Mission (Read More Modal)</label>
                        <textarea id="cms_w_readmore" rows="4" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white leading-relaxed"
                                  placeholder="Extended institutional details, campus development, and accreditation achievements...">${info.welcomeReadMore || ''}</textarea>
                    </div>

                    <div class="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="submit" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow transition flex items-center gap-2">
                            <i class="fas fa-save"></i> Save About Us Section
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Tab: Action Tiles Content Manager -->
        <div id="cms-tab-actiontiles" class="cms-tab-content ${window.activeWebsiteCmsTab === 'actiontiles' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-4xl">
                <div class="mb-6 border-b pb-3">
                    <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                        <i class="fas fa-th-large"></i> Action Tiles Content Management
                    </h3>
                    <p class="text-sm text-gray-500">Edit the information displayed in the 4 homepage tiles: Administration, Course Offered, Anti-Ragging Committee, and Scholarship.</p>
                </div>

                <form onsubmit="handleSaveActionTilesContent(event)" class="space-y-6">
                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                            <i class="fas fa-user-shield text-slate-700 mr-1"></i> Administration Modal Content
                        </label>
                        <textarea id="cms_tile_admin" rows="5" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm" required>${(info.tilesContent && info.tilesContent.administration) || ''}</textarea>
                        <p class="text-xs text-gray-500 mt-1">Displayed when users click the "Administration" action tile.</p>
                    </div>

                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                            <i class="fas fa-graduation-cap text-green-700 mr-1"></i> Course Offered Modal Content
                        </label>
                        <textarea id="cms_tile_courses" rows="5" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm" required>${(info.tilesContent && info.tilesContent.courseOffered) || ''}</textarea>
                        <p class="text-xs text-gray-500 mt-1">Displayed when users click the "Course Offered" action tile.</p>
                    </div>

                    <div>
                        <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                            <i class="fas fa-award text-amber-700 mr-1"></i> Scholarship Modal Content
                        </label>
                        <textarea id="cms_tile_scholarship" rows="5" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm" required>${(info.tilesContent && info.tilesContent.scholarship) || ''}</textarea>
                        <p class="text-xs text-gray-500 mt-1">Displayed when users click the "Scholarship" action tile.</p>
                    </div>

                    <div class="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="submit" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow transition flex items-center gap-2">
                            <i class="fas fa-save"></i> Save Action Tiles Content
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Tab: Anti-Ragging Committee Management -->
        <div id="cms-tab-antiragging" class="cms-tab-content ${window.activeWebsiteCmsTab === 'antiragging' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-shield-alt text-red-600"></i> Anti-Ragging Committee Members
                        </h3>
                        <p class="text-sm text-gray-500">Manage committee members (Sl No, Position, Name, Designation, Photograph). This table is displayed publicly when students or parents click the Anti-Ragging Committee tile.</p>
                    </div>
                    <button onclick="openAddAntiRaggingMemberModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2 shrink-0">
                        <i class="fas fa-plus"></i> Add Committee Member
                    </button>
                </div>

                <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 font-bold uppercase text-xs text-gray-600 dark:text-gray-300">
                            <tr>
                                <th class="px-3 py-3 text-center w-14">Sl No</th>
                                <th class="px-3 py-3 text-center w-20">Photograph</th>
                                <th class="px-4 py-3">Position</th>
                                <th class="px-4 py-3">Name</th>
                                <th class="px-4 py-3">Designation / Role</th>
                                <th class="px-4 py-3 text-center w-28">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                            ${(info.antiRaggingCommittee || []).map((m, idx) => `
                                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                                    <td class="px-3 py-3 text-center font-bold text-gray-700 dark:text-gray-300">${m.slNo || (idx + 1)}</td>
                                    <td class="px-3 py-3 text-center">
                                        <div class="w-12 h-12 rounded-full overflow-hidden mx-auto border-2 border-teal-600 bg-gray-100 dark:bg-gray-700 flex items-center justify-center shadow-sm">
                                            ${m.photoUrl ? `
                                                <img src="${m.photoUrl}" alt="${m.name}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
                                            ` : `
                                                <i class="fas fa-user text-teal-700 dark:text-teal-400 text-lg"></i>
                                            `}
                                        </div>
                                    </td>
                                    <td class="px-4 py-3 font-bold text-teal-900 dark:text-teal-300">
                                        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${m.position && m.position.toLowerCase().includes('chair') ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}">
                                            ${m.position || 'Member'}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3 font-bold text-gray-900 dark:text-white">${m.name}</td>
                                    <td class="px-4 py-3 text-gray-600 dark:text-gray-300 text-xs">${m.designation || 'Faculty Member'}</td>
                                    <td class="px-4 py-3 text-center">
                                        <div class="flex items-center justify-center gap-2">
                                            <button onclick="openEditAntiRaggingMemberModal('${m.id}')" class="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition" title="Edit Member">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button onclick="handleDeleteAntiRaggingMember('${m.id}')" class="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition" title="Delete Member">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                            ${(!info.antiRaggingCommittee || info.antiRaggingCommittee.length === 0) ? `
                                <tr>
                                    <td colspan="6" class="p-8 text-center text-gray-500">No committee members added yet. Click "+ Add Committee Member" above.</td>
                                </tr>
                            ` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Tab: Departments & Staff Manager -->
        <div id="cms-tab-departments" class="cms-tab-content ${window.activeWebsiteCmsTab === 'departments' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-building"></i> Departments, Logos & Faculty Staff
                        </h3>
                        <p class="text-sm text-gray-500">Manage academic departments, department logos, and individual staff members (Photograph, Name, Designation, Qualification & Bio).</p>
                    </div>
                    <button onclick="openAddDepartmentModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2 shrink-0">
                        <i class="fas fa-plus"></i> Add Department
                    </button>
                </div>

                <div class="space-y-6">
                    ${departments.map(dep => `
                        <div class="p-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                            <!-- Department Top Row -->
                            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                                <div class="flex items-center gap-4">
                                    <div class="w-14 h-14 rounded-full bg-slate-800 text-rose-400 font-bold text-xl flex items-center justify-center border-2 border-rose-600 overflow-hidden shrink-0 shadow">
                                        ${dep.logoUrl ? `<img src="${dep.logoUrl}" class="w-full h-full object-cover">` : (dep.badge || dep.name.charAt(0))}
                                    </div>
                                    <div>
                                        <div class="flex items-center gap-2">
                                            <h4 class="font-extrabold text-lg text-gray-900 dark:text-white">Department of ${dep.name}</h4>
                                            <span class="text-xs px-2 py-0.5 bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-300 font-bold rounded">Badge: ${dep.badge || dep.code || 'Code'}</span>
                                        </div>
                                        <p class="text-xs text-gray-500 mt-0.5">Head of Department: <b>${dep.hod || 'Senior Faculty'}</b></p>
                                    </div>
                                </div>
                                <div class="flex items-center gap-2">
                                    <button onclick="openAddDepartmentStaffModal('${dep.id}')" class="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/40 dark:hover:bg-teal-900/60 text-teal-700 dark:text-teal-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5">
                                        <i class="fas fa-user-plus"></i> Add Staff
                                    </button>
                                    <button onclick="handleDeleteDepartment('${dep.id}')" class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition flex items-center gap-1.5">
                                        <i class="fas fa-trash"></i> Delete Dept
                                    </button>
                                </div>
                            </div>

                            <p class="text-xs text-gray-600 dark:text-gray-400 my-3 leading-relaxed">${dep.description || 'Department offering curriculum under CHSE & University.'}</p>

                            <!-- Staff List for this Department -->
                            <div class="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                                <div class="flex items-center justify-between mb-3">
                                    <h5 class="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                                        <i class="fas fa-chalkboard-teacher text-teal-600"></i> Department Staff Members (${(dep.staff || []).length})
                                    </h5>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    ${(dep.staff || []).map(st => `
                                        <div class="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex flex-col justify-between">
                                            <div class="flex items-start gap-3 mb-2">
                                                <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-teal-600 bg-white dark:bg-gray-800 shrink-0 flex items-center justify-center shadow-sm">
                                                    ${st.imageUrl ? `
                                                        <img src="${st.imageUrl}" alt="${st.name}" class="w-full h-full object-cover" onerror="this.src='images/principal.svg'">
                                                    ` : `
                                                        <i class="fas fa-user-tie text-teal-700 text-base"></i>
                                                    `}
                                                </div>
                                                <div class="flex-grow min-w-0">
                                                    <h6 class="font-bold text-gray-900 dark:text-white text-sm truncate">${st.name}</h6>
                                                    <p class="text-xs font-bold text-teal-600 dark:text-teal-400 truncate">${st.designation || 'Faculty'}</p>
                                                    ${st.qualification ? `<p class="text-[11px] text-gray-500 truncate">${st.qualification}</p>` : ''}
                                                </div>
                                            </div>
                                            ${(st.thought || st.message) ? `
                                                <p class="text-[11px] text-teal-700 dark:text-teal-300 italic mb-2 bg-teal-50 dark:bg-teal-900/30 p-1.5 rounded flex items-start gap-1">
                                                    <i class="fas fa-comment-dots mt-0.5 shrink-0 text-teal-600"></i>
                                                    <span class="line-clamp-2">"${st.thought || st.message}"</span>
                                                </p>
                                            ` : (st.about ? `
                                                <p class="text-[11px] text-gray-600 dark:text-gray-400 line-clamp-2 italic mb-2 bg-white dark:bg-gray-800 p-1.5 rounded">
                                                    "${st.about}"
                                                </p>
                                            ` : '')}
                                            <div class="flex justify-end gap-2 pt-2 border-t border-gray-200/60 dark:border-gray-700">
                                                <button onclick="openEditDepartmentStaffModal('${dep.id}', '${st.id}')" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                                                    <i class="fas fa-edit"></i> Edit
                                                </button>
                                                <button onclick="handleDeleteDepartmentStaff('${dep.id}', '${st.id}')" class="text-xs text-red-600 hover:text-red-800 font-semibold flex items-center gap-1">
                                                    <i class="fas fa-trash"></i> Delete
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                    ${(!dep.staff || dep.staff.length === 0) ? `
                                        <div class="col-span-full p-4 text-center text-xs text-gray-400 italic bg-gray-50/50 rounded-lg border border-dashed">
                                            No staff members added for this department yet. Click "+ Add Staff" above to add faculty details.
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Tab: Quick Links Manager -->
        <div id="cms-tab-quicklinks" class="cms-tab-content ${window.activeWebsiteCmsTab === 'quicklinks' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-link"></i> Quick Links Manager
                        </h3>
                        <p class="text-sm text-gray-500">Manage links displayed in the 4-column quick links grid.</p>
                    </div>
                    <button onclick="openAddQuickLinkModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2">
                        <i class="fas fa-plus"></i> Add Quick Link
                    </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${quickLinks.map(ql => `
                        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between shadow-sm">
                            <div class="flex items-center gap-3 overflow-hidden">
                                <div class="w-10 h-10 rounded-lg bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                                    <i class="${ql.icon || 'fas fa-link'} text-lg"></i>
                                </div>
                                <div class="truncate">
                                    <h5 class="font-bold text-gray-800 dark:text-white text-sm truncate">${ql.title}</h5>
                                    <p class="text-xs text-gray-400 truncate">${ql.url || '#'}</p>
                                </div>
                            </div>
                            <button onclick="handleDeleteQuickLink('${ql.id}')" class="text-red-500 hover:bg-red-50 p-2 rounded transition" title="Delete Link">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Tab: Image Gallery Manager -->
        <div id="cms-tab-gallery" class="cms-tab-content ${window.activeWebsiteCmsTab === 'gallery' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-camera-retro"></i> Image Gallery Photos
                        </h3>
                        <p class="text-sm text-gray-500">Upload and organize campus photos, annual sports, science exhibitions, and YRC drives.</p>
                    </div>
                    <button onclick="openAddGalleryPhotoModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2">
                        <i class="fas fa-upload"></i> Upload Photo
                    </button>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    ${gallery.map(img => `
                        <div class="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                            <img src="${img.url}" class="w-full aspect-video object-cover" onerror="this.src='images/gallery1.svg'">
                            <div class="p-2.5 text-center text-xs font-bold text-gray-800 dark:text-gray-200 truncate">
                                ${img.title || 'Event Photo'}
                            </div>
                            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button onclick="handleDeleteGalleryItem('${img.id}', '${img.file_id}')" class="bg-red-500 hover:bg-red-600 text-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg transition transform hover:scale-110">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Tab: Important Links Manager (with Edit Option) -->
        <div id="cms-tab-important" class="cms-tab-content ${window.activeWebsiteCmsTab === 'important' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-5xl">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h3 class="text-xl font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                            <i class="fas fa-external-link-square-alt"></i> Important Links with Logo Each
                        </h3>
                        <p class="text-sm text-gray-500">Manage portal links (BU, HRMS, EPFO, IFMS, UGC, SAMS) with Short Code, Full Name, URL, and Logos. Click Edit to update any link.</p>
                    </div>
                    <button onclick="openAddImportantLinkModal()" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-sm shadow transition flex items-center gap-2">
                        <i class="fas fa-plus"></i> Add Important Link
                    </button>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    ${importantLinks.map(l => `
                        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center justify-between shadow-sm relative group">
                            <div class="h-12 w-12 flex items-center justify-center mb-2">
                                ${l.logoUrl ? `<img src="${l.logoUrl}" class="max-h-full max-w-full object-contain">` : `<div class="w-10 h-10 rounded bg-teal-100 text-teal-800 font-bold flex items-center justify-center">${l.title.charAt(0)}</div>`}
                            </div>
                            <h5 class="font-bold text-gray-800 dark:text-white text-base">${l.title}</h5>
                            <p class="text-[11px] text-gray-500 mt-1 line-clamp-1">${l.fullName || l.url}</p>
                            
                            <div class="flex items-center justify-center gap-2 mt-3 pt-2 border-t border-gray-100 dark:border-gray-700 w-full">
                                <button onclick="openEditImportantLinkModal('${l.id}')" class="px-2 py-1 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded text-xs font-bold transition flex items-center gap-1" title="Edit Link">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button onclick="handleDeleteImportantLink('${l.id}')" class="px-2 py-1 bg-red-50 hover:bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 rounded text-xs font-bold transition flex items-center gap-1" title="Delete Link">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- Tab 9: Contact & Location -->
        <div id="cms-tab-contact" class="cms-tab-content ${window.activeWebsiteCmsTab === 'contact' ? '' : 'hidden'}">
            <div class="glass-card p-6 md:p-8 max-w-4xl">
                <h3 class="text-xl font-bold mb-4 text-teal-800 dark:text-teal-400 border-b pb-2 flex items-center gap-2">
                    <i class="fas fa-map-marked-alt"></i> Contact Details, Maps & Footer
                </h3>
                <form onsubmit="handleSaveCmsContact(event)" class="space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                            <input type="text" id="cms_c_phone" value="${info.contactNumber || ''}" required 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Official Email Address</label>
                            <input type="email" id="cms_c_email" value="${info.email || ''}" required 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Official Website URL</label>
                            <input type="text" id="cms_c_web" value="${info.website || ''}" 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white">
                        </div>

                        <div>
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Google Maps Search / Embed URL</label>
                            <input type="text" id="cms_c_map" value="${info.mapsUrl || ''}" 
                                   class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                   placeholder="e.g. https://www.google.com/maps/search/Aska+Science+College+Aska">
                        </div>

                        <div class="md:col-span-2">
                            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Full Postal Address</label>
                            <textarea id="cms_c_address" rows="3" class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white" required>${info.address || ''}</textarea>
                        </div>
                    </div>

                    <div class="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="submit" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow transition flex items-center gap-2">
                            <i class="fas fa-save"></i> Save Contact & Map Information
                        </button>
                    </div>
                </form>
            </div>
        </div>

    </div>

    <!-- Admin CMS Modals Container -->
    <div id="cmsModalContainer"></div>
    `;
};

// --- Tab Switching ---
window.switchWebsiteCmsTab = function(tabId) {
    window.activeWebsiteCmsTab = tabId;
    document.querySelectorAll('.cms-tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.cms-nav-tab').forEach(el => {
        el.classList.remove('bg-teal-600', 'text-white', 'shadow');
        el.classList.add('text-gray-600', 'dark:text-gray-300');
    });

    const activeContent = document.getElementById(`cms-tab-${tabId}`);
    const activeBtn = document.getElementById(`tab-btn-${tabId}`);
    if (activeContent) activeContent.classList.remove('hidden');
    if (activeBtn) {
        activeBtn.classList.add('bg-teal-600', 'text-white', 'shadow');
        activeBtn.classList.remove('text-gray-600', 'dark:text-gray-300');
    }
};

// --- Generic File Upload Helper ---
async function uploadCmsFile(file) {
    if (!file) return null;
    const formData = new FormData();
    formData.append('file', file);
    try {
        const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.success) return data.url;
        console.error('Upload failed:', data.error);
        return null;
    } catch (err) {
        console.error('Upload request failed:', err);
        return null;
    }
}

// 1. Save Identity
window.handleSaveCmsIdentity = async function(e) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    showToast('Saving College Identity...');

    info.name = document.getElementById('cms_name').value.trim();
    info.odiaName = document.getElementById('cms_odia_name').value.trim();
    info.marqueeText = document.getElementById('cms_marquee').value.trim();

    const logoFile = document.getElementById('cms_logo_file').files[0];
    if (logoFile) {
        const url = await uploadCmsFile(logoFile);
        if (url) info.logoUrl = url;
    }

    DB.updateCollegeInfo(info);
    updateCollegeHeader();
    showToast('College Identity updated successfully!');
};

// 2. Save Principal
window.handleSaveCmsPrincipal = async function(e) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    showToast('Saving Principal details...');

    info.principal = document.getElementById('cms_p_name').value.trim();
    info.principalDesignation = document.getElementById('cms_p_desig').value.trim();
    info.principalQualification = document.getElementById('cms_p_qual').value.trim();
    info.principalProfile = document.getElementById('cms_p_profile').value.trim();
    info.principalMessage = document.getElementById('cms_p_message').value.trim();

    const photoFile = document.getElementById('cms_p_photo').files[0];
    if (photoFile) {
        const url = await uploadCmsFile(photoFile);
        if (url) info.principalImageUrl = url;
    }

    DB.updateCollegeInfo(info);
    showToast('Principal I/C information updated successfully!');
};

// 3. Save Welcome
window.handleSaveCmsWelcome = function(e) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    info.welcomeTitle = document.getElementById('cms_w_title').value.trim();
    info.welcomeText = document.getElementById('cms_w_text').value.trim();
    info.welcomeReadMore = document.getElementById('cms_w_readmore').value.trim();

    DB.updateCollegeInfo(info);
    showToast('About Us & Welcome section updated successfully!');
};

// 4. Save Contact
window.handleSaveCmsContact = function(e) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    info.contactNumber = document.getElementById('cms_c_phone').value.trim();
    info.email = document.getElementById('cms_c_email').value.trim();
    info.website = document.getElementById('cms_c_web').value.trim();
    info.mapsUrl = document.getElementById('cms_c_map').value.trim();
    info.address = document.getElementById('cms_c_address').value.trim();

    DB.updateCollegeInfo(info);
    showToast('Contact & Location updated successfully!');
};

// --- Modal Helper for CMS ---
function openCmsModal(title, html) {
    let cont = document.getElementById('cmsModalContainer');
    if (!cont) {
        cont = document.createElement('div');
        cont.id = 'cmsModalContainer';
        document.body.appendChild(cont);
    }
    cont.innerHTML = `
        <div id="cmsModalOverlay" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-fade-in" onclick="if(event.target === this) closeCmsModal()">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                    <h4 class="font-bold text-gray-800 dark:text-white text-lg">${title}</h4>
                    <button onclick="closeCmsModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times text-lg"></i></button>
                </div>
                <div class="p-6">${html}</div>
            </div>
        </div>
    `;
}

window.closeCmsModal = function() {
    const el = document.getElementById('cmsModalOverlay');
    if (el) el.remove();
};

// --- Slider Actions ---
window.openAddSlideModal = function() {
    openCmsModal('<i class="fas fa-plus text-teal-600 mr-2"></i> Add Showcase Slide', `
        <form onsubmit="handleAddSlideSubmit(event)" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Slide Title / Caption</label>
                <input type="text" id="new_slide_title" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. College Main Gate">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Slide Image File</label>
                <input type="file" id="new_slide_file" accept="image/*" required class="w-full text-sm">
            </div>
            <div class="flex items-center">
                <input type="checkbox" id="new_slide_emblem" checked class="mr-2">
                <label for="new_slide_emblem" class="text-sm font-semibold">Display College Crest Box on right</label>
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Upload & Add Slide
            </button>
        </form>
    `);
};

window.handleAddSlideSubmit = async function(e) {
    e.preventDefault();
    const title = document.getElementById('new_slide_title').value.trim();
    const showEmblem = document.getElementById('new_slide_emblem').checked;
    const file = document.getElementById('new_slide_file').files[0];

    showToast('Uploading slide image...');
    const url = await uploadCmsFile(file);
    if (!url) {
        showToast('Image upload failed', 'error');
        return;
    }

    const info = DB.getCollegeInfo();
    info.showcaseImages = info.showcaseImages || [];
    info.showcaseImages.push({
        id: 'slide_' + Date.now(),
        url,
        title,
        showEmblem
    });

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Slide added successfully!');
    navigate('admin_website');
};

window.handleDeleteSlide = function(id) {
    if (!confirm('Are you sure you want to delete this slide?')) return;
    const info = DB.getCollegeInfo();
    info.showcaseImages = (info.showcaseImages || []).filter(s => s.id !== id);
    DB.updateCollegeInfo(info);
    showToast('Slide removed');
    navigate('admin_website');
};

// --- Quick Link Actions ---
window.openAddQuickLinkModal = function() {
    openCmsModal('<i class="fas fa-plus text-teal-600 mr-2"></i> Add Quick Link', `
        <form onsubmit="handleAddQuickLinkSubmit(event)" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Link Title</label>
                <input type="text" id="new_ql_title" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. e-Despatch">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Target URL</label>
                <input type="text" id="new_ql_url" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. https://edespatch.gov.in or #">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">FontAwesome Icon Class</label>
                <input type="text" id="new_ql_icon" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. fas fa-envelope-open-text">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Save Quick Link
            </button>
        </form>
    `);
};

window.handleAddQuickLinkSubmit = function(e) {
    e.preventDefault();
    const title = document.getElementById('new_ql_title').value.trim();
    const url = document.getElementById('new_ql_url').value.trim();
    const icon = document.getElementById('new_ql_icon').value.trim() || 'fas fa-link';

    const info = DB.getCollegeInfo();
    info.quickLinks = info.quickLinks || [];
    info.quickLinks.push({
        id: 'ql_' + Date.now(),
        title,
        url,
        icon
    });

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Quick Link added!');
    navigate('admin_website');
};

window.handleDeleteQuickLink = function(id) {
    if (!confirm('Are you sure you want to delete this Quick Link?')) return;
    const info = DB.getCollegeInfo();
    info.quickLinks = (info.quickLinks || []).filter(q => q.id !== id);
    DB.updateCollegeInfo(info);
    showToast('Quick Link deleted');
    navigate('admin_website');
};

// --- Department Actions ---
window.openAddDepartmentModal = function() {
    openCmsModal('<i class="fas fa-plus text-teal-600 mr-2"></i> Add Department', `
        <form onsubmit="handleAddDepartmentSubmit(event)" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Department Name</label>
                <input type="text" id="new_dep_name" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. COMPUTER SCIENCE">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Badge Letter / Code</label>
                    <input type="text" id="new_dep_badge" required maxlength="3" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white text-center font-bold" placeholder="CS">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Head of Department (HOD)</label>
                    <input type="text" id="new_dep_hod" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. Dr. A. Sharma">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Department Logo Image (Optional)</label>
                <input type="file" id="new_dep_logo_file" accept="image/*" class="w-full text-sm">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Department Description & Overview</label>
                <textarea id="new_dep_desc" rows="2" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="Department academic focus, labs, and offerings..."></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Save Department
            </button>
        </form>
    `);
};

window.handleAddDepartmentSubmit = async function(e) {
    e.preventDefault();
    const name = document.getElementById('new_dep_name').value.trim().toUpperCase();
    const badge = document.getElementById('new_dep_badge').value.trim().toUpperCase();
    const hod = document.getElementById('new_dep_hod').value.trim();
    const description = document.getElementById('new_dep_desc').value.trim();
    const logoFile = document.getElementById('new_dep_logo_file').files[0];

    let logoUrl = '';
    if (logoFile) {
        showToast('Uploading department logo...');
        logoUrl = await uploadCmsFile(logoFile);
    }

    const info = DB.getCollegeInfo();
    info.departments = info.departments || [];
    info.departments.push({
        id: 'dep_' + Date.now(),
        name,
        code: badge,
        badge,
        hod,
        description,
        logoUrl
    });

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Department added!');
    navigate('admin_website');
};

window.handleDeleteDepartment = function(id) {
    if (!confirm('Are you sure you want to delete this department?')) return;
    const info = DB.getCollegeInfo();
    info.departments = (info.departments || []).filter(d => d.id !== id);
    DB.updateCollegeInfo(info);
    showToast('Department deleted');
    navigate('admin_website');
};

// --- Gallery Actions ---
window.openAddGalleryPhotoModal = function() {
    openCmsModal('<i class="fas fa-upload text-teal-600 mr-2"></i> Upload Gallery Photo', `
        <form onsubmit="handleAddGallerySubmit(event)" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Photo Caption / Event Title</label>
                <input type="text" id="new_gal_title" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="e.g. ANNUAL SPORTS 2026">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Select Photo File</label>
                <input type="file" id="new_gal_file" accept="image/*" required class="w-full text-sm">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Upload to Gallery
            </button>
        </form>
    `);
};

window.handleAddGallerySubmit = async function(e) {
    e.preventDefault();
    const title = document.getElementById('new_gal_title').value.trim();
    const file = document.getElementById('new_gal_file').files[0];

    showToast('Uploading photo...');
    const url = await uploadCmsFile(file);
    if (!url) {
        showToast('Upload failed', 'error');
        return;
    }

    DB.addGalleryImage({
        id: 'g_' + Date.now(),
        url,
        title
    });

    closeCmsModal();
    showToast('Photo added to gallery!');
    navigate('admin_website');
};

window.handleDeleteGalleryItem = function(id, fileId) {
    if (!confirm('Are you sure you want to delete this photo from the gallery?')) return;
    DB.deleteGalleryImage(id);
    if (fileId) {
        fetch(`/api/image/${fileId}`, { method: 'DELETE' }).catch(console.error);
    }
    showToast('Photo deleted');
    navigate('admin_website');
};

// --- Important Links Actions ---
window.openAddImportantLinkModal = function() {
    openCmsModal('<i class="fas fa-plus text-teal-600 mr-2"></i> Add Important Link', `
        <form onsubmit="handleAddImportantLinkSubmit(event)" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Short Code / Title</label>
                    <input type="text" id="new_il_title" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white font-bold" placeholder="e.g. NAAC">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Full Organization Name</label>
                    <input type="text" id="new_il_fullname" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="National Assessment Council">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Official Portal URL</label>
                <input type="url" id="new_il_url" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white" placeholder="https://naac.gov.in">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Official Logo Image (Optional)</label>
                <input type="file" id="new_il_logo_file" accept="image/*" class="w-full text-sm">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Save Important Link
            </button>
        </form>
    `);
};

window.handleAddImportantLinkSubmit = async function(e) {
    e.preventDefault();
    const title = document.getElementById('new_il_title').value.trim();
    const fullName = document.getElementById('new_il_fullname').value.trim();
    const url = document.getElementById('new_il_url').value.trim();
    const logoFile = document.getElementById('new_il_logo_file').files[0];

    let logoUrl = '';
    if (logoFile) {
        showToast('Uploading link logo...');
        logoUrl = await uploadCmsFile(logoFile);
    }

    const info = DB.getCollegeInfo();
    info.importantLinks = info.importantLinks || [];
    info.importantLinks.push({
        id: 'il_' + Date.now(),
        title,
        fullName,
        url,
        logoUrl
    });

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Important Link saved!');
    navigate('admin_website');
};

window.handleDeleteImportantLink = function(id) {
    if (!confirm('Are you sure you want to delete this Important Link?')) return;
    const info = DB.getCollegeInfo();
    info.importantLinks = (info.importantLinks || []).filter(l => l.id !== id);
    DB.updateCollegeInfo(info);
    showToast('Important Link removed');
    navigate('admin_website');
};

// --- Action Tiles Content Actions ---
window.handleSaveActionTilesContent = function(e) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    info.tilesContent = info.tilesContent || {};
    info.tilesContent.administration = document.getElementById('cms_tile_admin').value.trim();
    info.tilesContent.courseOffered = document.getElementById('cms_tile_courses').value.trim();
    info.tilesContent.scholarship = document.getElementById('cms_tile_scholarship').value.trim();

    DB.updateCollegeInfo(info);
    showToast('Action Tiles content updated successfully!');
};

// --- Anti-Ragging Committee Actions ---
window.openAddAntiRaggingMemberModal = function() {
    const info = DB.getCollegeInfo();
    const nextSl = (info.antiRaggingCommittee || []).length + 1;
    openCmsModal('<i class="fas fa-shield-alt text-red-600 mr-2"></i> Add Anti-Ragging Committee Member', `
        <form onsubmit="handleAddAntiRaggingMemberSubmit(event)" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Sl No</label>
                    <input type="number" id="arc_slNo" value="${nextSl}" required min="1" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Position in Committee</label>
                    <input type="text" id="arc_position" required placeholder="e.g. Chairman / Member / Rep" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Member Name</label>
                <input type="text" id="arc_name" required placeholder="e.g. Sri Bibhuti Bhusana Bebarta" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Designation / Role / Affiliation</label>
                <input type="text" id="arc_designation" required placeholder="e.g. Principal I/C or IIC, Aska Police Station" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Member Photograph (Optional)</label>
                <input type="file" id="arc_photo_file" accept="image/*" class="w-full text-sm">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Save Committee Member
            </button>
        </form>
    `);
};

window.handleAddAntiRaggingMemberSubmit = async function(e) {
    e.preventDefault();
    const slNo = parseInt(document.getElementById('arc_slNo').value, 10) || 1;
    const position = document.getElementById('arc_position').value.trim();
    const name = document.getElementById('arc_name').value.trim();
    const designation = document.getElementById('arc_designation').value.trim();
    const photoFile = document.getElementById('arc_photo_file').files[0];

    let photoUrl = '';
    if (photoFile) {
        showToast('Uploading photograph...');
        photoUrl = await uploadCmsFile(photoFile);
    }

    const info = DB.getCollegeInfo();
    info.antiRaggingCommittee = info.antiRaggingCommittee || [];
    info.antiRaggingCommittee.push({
        id: 'arc_' + Date.now(),
        slNo,
        position,
        name,
        designation,
        photoUrl
    });

    info.antiRaggingCommittee.sort((a, b) => (a.slNo || 0) - (b.slNo || 0));

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Committee member added!');
    navigate('admin_website');
};

window.openEditAntiRaggingMemberModal = function(id) {
    const info = DB.getCollegeInfo();
    const member = (info.antiRaggingCommittee || []).find(m => m.id === id);
    if (!member) return;

    openCmsModal('<i class="fas fa-edit text-teal-600 mr-2"></i> Edit Committee Member', `
        <form onsubmit="handleEditAntiRaggingMemberSubmit(event, '${id}')" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Sl No</label>
                    <input type="number" id="edit_arc_slNo" value="${member.slNo || 1}" required min="1" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Position in Committee</label>
                    <input type="text" id="edit_arc_position" value="${member.position || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Member Name</label>
                <input type="text" id="edit_arc_name" value="${member.name || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Designation / Role</label>
                <input type="text" id="edit_arc_designation" value="${member.designation || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Member Photograph</label>
                ${member.photoUrl ? `
                    <div class="flex items-center gap-3 mb-2">
                        <img src="${member.photoUrl}" class="w-12 h-12 rounded-full object-cover border" alt="Current Photo">
                        <span class="text-xs text-gray-500">Current photo set. Upload new file below to change.</span>
                    </div>
                ` : ''}
                <input type="file" id="edit_arc_photo_file" accept="image/*" class="w-full text-sm">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Update Committee Member
            </button>
        </form>
    `);
};

window.handleEditAntiRaggingMemberSubmit = async function(e, id) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    const index = (info.antiRaggingCommittee || []).findIndex(m => m.id === id);
    if (index === -1) return;

    const slNo = parseInt(document.getElementById('edit_arc_slNo').value, 10) || 1;
    const position = document.getElementById('edit_arc_position').value.trim();
    const name = document.getElementById('edit_arc_name').value.trim();
    const designation = document.getElementById('edit_arc_designation').value.trim();
    const photoFile = document.getElementById('edit_arc_photo_file').files[0];

    info.antiRaggingCommittee[index].slNo = slNo;
    info.antiRaggingCommittee[index].position = position;
    info.antiRaggingCommittee[index].name = name;
    info.antiRaggingCommittee[index].designation = designation;

    if (photoFile) {
        showToast('Uploading new photograph...');
        const url = await uploadCmsFile(photoFile);
        if (url) info.antiRaggingCommittee[index].photoUrl = url;
    }

    info.antiRaggingCommittee.sort((a, b) => (a.slNo || 0) - (b.slNo || 0));

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Committee member updated!');
    navigate('admin_website');
};

window.handleDeleteAntiRaggingMember = function(id) {
    if (!confirm('Are you sure you want to delete this committee member?')) return;
    const info = DB.getCollegeInfo();
    info.antiRaggingCommittee = (info.antiRaggingCommittee || []).filter(m => m.id !== id);
    DB.updateCollegeInfo(info);
    showToast('Member removed');
    navigate('admin_website');
};

// --- Department Staff Actions ---
window.openAddDepartmentStaffModal = function(depId) {
    const info = DB.getCollegeInfo();
    const dep = (info.departments || []).find(d => d.id === depId);
    if (!dep) return;

    openCmsModal(`<i class="fas fa-user-plus text-teal-600 mr-2"></i> Add Staff to Department of ${dep.name}`, `
        <form onsubmit="handleAddDepartmentStaffSubmit(event, '${depId}')" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Staff Full Name <span class="text-red-500">*</span></label>
                <input type="text" id="staff_name" required placeholder="e.g. Dr. S. K. Rath" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Designation</label>
                    <input type="text" id="staff_desig" required placeholder="e.g. Reader & HOD / Lecturer" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Qualification</label>
                    <input type="text" id="staff_qual" placeholder="e.g. M.A., Ph.D." class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Staff Photograph / Image</label>
                <input type="file" id="staff_photo_file" accept="image/*" class="w-full text-sm">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">
                    <i class="fas fa-comment-dots text-teal-600 mr-1"></i> Staff Thought / Message
                    <span class="text-xs font-normal text-gray-500">(Opened when visitors click staff photo)</span>
                </label>
                <textarea id="staff_thought" rows="3" placeholder="Enter inspiring thought, advice for students, or academic message..." class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white text-sm"></textarea>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">About Staff (Bio / Specialization / Experience)</label>
                <textarea id="staff_about" rows="2" placeholder="Areas of specialization, research publications, awards, teaching experience..." class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white text-sm"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Save Department Staff
            </button>
        </form>
    `);
};

window.handleAddDepartmentStaffSubmit = async function(e, depId) {
    e.preventDefault();
    const name = document.getElementById('staff_name').value.trim();
    const designation = document.getElementById('staff_desig').value.trim();
    const qualification = document.getElementById('staff_qual').value.trim();
    const thought = (document.getElementById('staff_thought')?.value || '').trim();
    const about = document.getElementById('staff_about').value.trim();
    const photoFile = document.getElementById('staff_photo_file').files[0];

    let imageUrl = '';
    if (photoFile) {
        showToast('Uploading staff image...');
        imageUrl = await uploadCmsFile(photoFile);
    }

    const info = DB.getCollegeInfo();
    const dep = (info.departments || []).find(d => d.id === depId);
    if (!dep) return;

    dep.staff = dep.staff || [];
    dep.staff.push({
        id: 'st_' + Date.now(),
        name,
        designation,
        qualification,
        imageUrl,
        about,
        thought: thought,
        message: thought
    });

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast(`Staff member added to Department of ${dep.name}!`);
    navigate('admin_website');
};

window.openEditDepartmentStaffModal = function(depId, staffId) {
    const info = DB.getCollegeInfo();
    const dep = (info.departments || []).find(d => d.id === depId);
    if (!dep) return;
    const staff = (dep.staff || []).find(s => s.id === staffId);
    if (!staff) return;

    openCmsModal(`<i class="fas fa-edit text-teal-600 mr-2"></i> Edit Staff - ${staff.name}`, `
        <form onsubmit="handleEditDepartmentStaffSubmit(event, '${depId}', '${staffId}')" class="space-y-4">
            <div>
                <label class="block text-sm font-bold mb-1">Staff Full Name</label>
                <input type="text" id="edit_staff_name" value="${staff.name || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Designation</label>
                    <input type="text" id="edit_staff_desig" value="${staff.designation || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Qualification</label>
                    <input type="text" id="edit_staff_qual" value="${staff.qualification || ''}" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Staff Photograph</label>
                ${staff.imageUrl ? `
                    <div class="flex items-center gap-3 mb-2">
                        <img src="${staff.imageUrl}" class="w-12 h-12 rounded-full object-cover border" alt="Photo">
                        <span class="text-xs text-gray-500">Current photo set. Upload below to replace.</span>
                    </div>
                ` : ''}
                <input type="file" id="edit_staff_photo_file" accept="image/*" class="w-full text-sm">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">
                    <i class="fas fa-comment-dots text-teal-600 mr-1"></i> Staff Thought / Message
                    <span class="text-xs font-normal text-gray-500">(Opened when visitors click staff photo)</span>
                </label>
                <textarea id="edit_staff_thought" rows="3" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white text-sm" placeholder="Enter inspiring thought, advice for students, or academic message...">${staff.thought || staff.message || ''}</textarea>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">About Staff</label>
                <textarea id="edit_staff_about" rows="2" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white text-sm">${staff.about || ''}</textarea>
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Update Staff Member
            </button>
        </form>
    `);
};

window.handleEditDepartmentStaffSubmit = async function(e, depId, staffId) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    const dep = (info.departments || []).find(d => d.id === depId);
    if (!dep) return;
    const staff = (dep.staff || []).find(s => s.id === staffId);
    if (!staff) return;

    staff.name = document.getElementById('edit_staff_name').value.trim();
    staff.designation = document.getElementById('edit_staff_desig').value.trim();
    staff.qualification = document.getElementById('edit_staff_qual').value.trim();
    const editThought = (document.getElementById('edit_staff_thought')?.value || '').trim();
    staff.thought = editThought;
    staff.message = editThought;
    staff.about = document.getElementById('edit_staff_about').value.trim();

    const photoFile = document.getElementById('edit_staff_photo_file').files[0];
    if (photoFile) {
        showToast('Uploading new photo...');
        const url = await uploadCmsFile(photoFile);
        if (url) staff.imageUrl = url;
    }

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Staff member updated!');
    navigate('admin_website');
};

window.handleDeleteDepartmentStaff = function(depId, staffId) {
    if (!confirm('Are you sure you want to remove this staff member from the department?')) return;
    const info = DB.getCollegeInfo();
    const dep = (info.departments || []).find(d => d.id === depId);
    if (!dep) return;

    dep.staff = (dep.staff || []).filter(s => s.id !== staffId);
    DB.updateCollegeInfo(info);
    showToast('Staff member removed');
    navigate('admin_website');
};

// --- Important Links Actions (Add, Edit & Delete) ---
window.openEditImportantLinkModal = function(id) {
    const info = DB.getCollegeInfo();
    const link = (info.importantLinks || []).find(l => l.id === id);
    if (!link) return;

    openCmsModal(`<i class="fas fa-edit text-teal-600 mr-2"></i> Edit Important Link - ${link.title}`, `
        <form onsubmit="handleEditImportantLinkSubmit(event, '${id}')" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-sm font-bold mb-1">Short Code / Title</label>
                    <input type="text" id="edit_il_title" value="${link.title || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white font-bold">
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1">Full Organization Name</label>
                    <input type="text" id="edit_il_fullname" value="${link.fullName || ''}" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Official Portal URL</label>
                <input type="url" id="edit_il_url" value="${link.url || ''}" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white">
            </div>
            <div>
                <label class="block text-sm font-bold mb-1">Official Logo Image</label>
                ${link.logoUrl ? `
                    <div class="flex items-center gap-3 mb-2">
                        <img src="${link.logoUrl}" class="h-10 w-10 object-contain p-1 border rounded bg-white" alt="Logo">
                        <span class="text-xs text-gray-500">Current logo set. Upload new file below to replace.</span>
                    </div>
                ` : ''}
                <input type="file" id="edit_il_logo_file" accept="image/*" class="w-full text-sm">
            </div>
            <button type="submit" class="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow">
                Update Important Link
            </button>
        </form>
    `);
};

window.handleEditImportantLinkSubmit = async function(e, id) {
    e.preventDefault();
    const info = DB.getCollegeInfo();
    const index = (info.importantLinks || []).findIndex(l => l.id === id);
    if (index === -1) return;

    info.importantLinks[index].title = document.getElementById('edit_il_title').value.trim();
    info.importantLinks[index].fullName = document.getElementById('edit_il_fullname').value.trim();
    info.importantLinks[index].url = document.getElementById('edit_il_url').value.trim();

    const logoFile = document.getElementById('edit_il_logo_file').files[0];
    if (logoFile) {
        showToast('Uploading new logo...');
        const url = await uploadCmsFile(logoFile);
        if (url) info.importantLinks[index].logoUrl = url;
    }

    DB.updateCollegeInfo(info);
    closeCmsModal();
    showToast('Important Link updated successfully!');
    navigate('admin_website');
};
