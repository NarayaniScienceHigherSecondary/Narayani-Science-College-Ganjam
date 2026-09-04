// Timetable Management for Admin

function renderAdminTimetable() {
    window.currentAdminView = 'timetable';
    const timetables = DB.getTimetables();

    const renderTimetableCard = (tt) => `
        <div class="glass-card p-6 rounded-xl hover:shadow-lg transition">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold text-gray-800 dark:text-white">${tt.year}</h3>
                    <p class="text-sm text-gray-500">${tt.session} | ${tt.courseClass}</p>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold ${tt.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}">
                    ${tt.isPublished ? 'Published' : 'Draft'}
                </span>
            </div>
            <div class="mt-4 flex space-x-2">
                <button onclick="manageTimetable('${tt.id}')" class="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 transition font-medium">
                    ${tt.isPublished ? '<i class="fas fa-eye mr-1"></i> View' : '<i class="fas fa-edit mr-1"></i> Edit'}
                </button>
                <button onclick="deleteTimetable('${tt.id}')" class="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;

    return `
    <div>
        <div class="flex justify-between items-center mb-6">
            <div>
                <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Class Timetables</h2>
                <p class="text-sm text-gray-500">Generate and publish weekly class timetables</p>
            </div>
            <button onclick="document.getElementById('createTimetableModal').classList.remove('hidden')" class="px-4 py-2 bg-primary text-white rounded-lg shadow hover:bg-blue-800 transition flex items-center">
                <i class="fas fa-plus mr-2"></i> Create Timetable
            </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${timetables.length > 0 ? timetables.map(renderTimetableCard).join('') : '<div class="col-span-full p-8 text-center text-gray-500 glass-card">No timetables found. Create one to get started.</div>'}
        </div>

        <!-- Create Timetable Modal -->
        <div id="createTimetableModal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div class="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
                <h3 class="text-xl font-bold mb-4 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Create Timetable</h3>
                <form onsubmit="handleCreateTimetable(event)">
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Target Year</label>
                            <select id="tt_year" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="+2 1st year">+2 1st year</option>
                                <option value="+2 2nd year">+2 2nd year</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Course / Stream</label>
                            <input type="text" id="tt_course" value="Science" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Academic Session</label>
                            <input type="text" id="tt_session" placeholder="e.g. 2023-24" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Number of Periods (per day)</label>
                            <input type="number" id="tt_periods" value="6" min="1" max="10" required class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        </div>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" onclick="document.getElementById('createTimetableModal').classList.add('hidden')" class="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 dark:bg-gray-800 rounded-lg">Cancel</button>
                        <button type="submit" class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800">Generate Grid</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    `;
}

window.handleCreateTimetable = (e) => {
    e.preventDefault();
    const year = document.getElementById('tt_year').value;
    const course = document.getElementById('tt_course').value;
    const session = document.getElementById('tt_session').value;
    const periods = parseInt(document.getElementById('tt_periods').value);

    // Initialize empty grid [Days][Periods]
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const grid = {};
    days.forEach(day => {
        grid[day] = Array(periods).fill({ subject: '', teacher: '', time: '' });
    });

    const tt = {
        id: 'TT_' + Date.now(),
        year: year,
        courseClass: course,
        session: session,
        periods: periods,
        grid: grid,
        isPublished: false,
        createdAt: new Date().toISOString()
    };

    DB.addTimetable(tt);
    document.getElementById('createTimetableModal').classList.add('hidden');
    showToast('Timetable generated. Please fill in the details.');
    manageTimetable(tt.id);
};

window.manageTimetable = (id) => {
    window.currentAdminView = 'timetable_manage_' + id;
    const tt = DB.getTimetables().find(t => t.id === id);
    if(!tt) return navigate('admin_timetable');

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    // Auto-generate Period Headers
    let ths = '<th class="px-4 py-3 font-semibold text-center border-r dark:border-gray-700 w-32">Day</th>';
    for(let i=0; i<tt.periods; i++) {
        ths += `<th class="px-2 py-3 font-semibold text-center min-w-[150px]">Period ${i+1}<br><input type="text" class="text-xs font-normal w-full mt-1 px-1 rounded border dark:bg-gray-700 dark:border-gray-600 time-input" data-period="${i}" placeholder="Time (e.g. 10:00-10:45)" value="${tt.grid['Monday'][i].time || ''}" ${tt.isPublished ? 'disabled' : ''}></th>`;
    }

    const rows = days.map(day => {
        let cells = `<td class="px-4 py-3 font-bold border-r dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">${day}</td>`;
        for(let i=0; i<tt.periods; i++) {
            const cell = tt.grid[day][i];
            cells += `
                <td class="p-2 border border-gray-100 dark:border-gray-700">
                    <input type="text" class="w-full text-sm font-bold px-2 py-1 mb-1 rounded border dark:bg-gray-700 dark:border-gray-600 subject-input" data-day="${day}" data-period="${i}" placeholder="Subject" value="${cell.subject}" ${tt.isPublished ? 'disabled' : ''}>
                    <input type="text" class="w-full text-xs px-2 py-1 rounded border dark:bg-gray-700 dark:border-gray-600 text-gray-500 teacher-input" data-day="${day}" data-period="${i}" placeholder="Teacher Name" value="${cell.teacher}" ${tt.isPublished ? 'disabled' : ''}>
                </td>
            `;
        }
        return `<tr>${cells}</tr>`;
    }).join('');

    const content = `
    <div>
        <div class="flex items-center mb-6">
            <button onclick="navigate('admin_timetable')" class="mr-4 text-gray-500 hover:text-primary transition p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                <i class="fas fa-arrow-left text-xl"></i>
            </button>
            <div class="flex-grow">
                <h2 class="text-2xl font-bold text-gray-800 dark:text-white">${tt.year} Timetable</h2>
                <p class="text-sm text-gray-500">${tt.session} | ${tt.courseClass}</p>
            </div>
            ${!tt.isPublished ? `
                <button onclick="saveTimetable('${tt.id}', false)" class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center shadow-md mr-3">
                    <i class="fas fa-save mr-2"></i> Save Draft
                </button>
                <button onclick="saveTimetable('${tt.id}', true)" class="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center shadow-md">
                    <i class="fas fa-bullhorn mr-2"></i> Publish
                </button>
            ` : `
                <span class="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-bold flex items-center border border-green-200 mr-3">
                    <i class="fas fa-check-circle mr-2"></i> Published
                </span>
                <button onclick="unpublishTimetable('${tt.id}')" class="px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition font-medium border border-red-200">
                    Unpublish
                </button>
            `}
        </div>

        <div class="glass-card overflow-hidden">
            <div class="overflow-x-auto custom-scrollbar">
                <table class="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                    <thead class="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-b dark:border-gray-700">
                        <tr>${ths}</tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                        ${rows}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    `;
    setAppContent(renderAdminLayout(content), true);
};

window.saveTimetable = (id, publish) => {
    let timetables = DB.getTimetables();
    let index = timetables.findIndex(t => t.id === id);
    if(index === -1) return;
    
    let tt = timetables[index];
    
    // Extract times
    const timeInputs = document.querySelectorAll('.time-input');
    const times = {};
    timeInputs.forEach(inp => {
        times[inp.dataset.period] = inp.value;
    });

    // Extract subjects and teachers
    const subjectInputs = document.querySelectorAll('.subject-input');
    const teacherInputs = document.querySelectorAll('.teacher-input');
    
    subjectInputs.forEach(inp => {
        const d = inp.dataset.day;
        const p = inp.dataset.period;
        tt.grid[d][p] = { ...tt.grid[d][p], subject: inp.value, time: times[p] };
    });
    teacherInputs.forEach(inp => {
        const d = inp.dataset.day;
        const p = inp.dataset.period;
        tt.grid[d][p] = { ...tt.grid[d][p], teacher: inp.value };
    });

    if(publish) {
        if(!confirm('Publishing will make this timetable visible to students and staff. Continue?')) return;
        tt.isPublished = true;
    }

    DB.set('timetables', timetables);
    showToast(publish ? 'Timetable Published!' : 'Draft Saved!');
    manageTimetable(id); // Reload view
};

window.unpublishTimetable = (id) => {
    if(!confirm('Are you sure you want to unpublish this timetable? Students will no longer see it.')) return;
    let timetables = DB.getTimetables();
    let tt = timetables.find(t => t.id === id);
    if(tt) tt.isPublished = false;
    DB.set('timetables', timetables);
    manageTimetable(id);
};

window.deleteTimetable = (id) => {
    if(!confirm('Delete this timetable completely?')) return;
    let timetables = DB.getTimetables();
    timetables = timetables.filter(t => t.id !== id);
    DB.set('timetables', timetables);
    navigate('admin_timetable');
};
