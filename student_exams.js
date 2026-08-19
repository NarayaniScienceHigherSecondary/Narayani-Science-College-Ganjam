// Student Exams Module

window.getGrade = function getGrade(obtained, full) {
    if (full === 0) return 'N/A';
    const pct = (obtained / full) * 100;
    if (pct >= 90) return 'O';
    if (pct >= 80) return 'E';
    if (pct >= 70) return 'A';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
}

window.getResultStatus = function getResultStatus(grade) {
    return grade === 'F' ? 'FAIL' : 'PASS';
}

window.viewExamResult = function viewExamResult(examId, studentRollNo) {
    const exam = DB.getExams().find(e => e.id === examId);
    let student = null;
    if (studentRollNo) {
        student = DB.getStudents().find(s => String(s.rollNo) === String(studentRollNo));
    }
    if (!student) {
        student = DB.getStudents().find(s => {
            if (currentUser && currentUser._id) return s._id === currentUser._id;
            return (s.id === (currentUser && currentUser.id) || s.rollNo === (currentUser && currentUser.id)) && (s.year || '') === ((currentUser && currentUser.year) || '');
        });
    }
    const collegeInfo = DB.getCollegeInfo();
    
    if (!exam || !student || !exam.isPublished) return;

    const result = exam.results[student.rollNo];
    if (!result || !result.marks) {
        showToast('Marks have not been uploaded for your roll number.');
        return;
    }

    let totalFull = 0;
    let totalObtained = 0;
    let hasFailed = false;

    const subjectsHtml = exam.subjects.map((subj, idx) => {
        const full = subj.fullMark;
        const obtained = result.marks[subj.name] !== undefined ? result.marks[subj.name] : 0;
        const grade = getGrade(obtained, full);
        const status = getResultStatus(grade);
        
        totalFull += full;
        totalObtained += obtained;
        if(status === 'FAIL') hasFailed = true;

        const rowBg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
        const statusColor = status === 'FAIL' ? '#ef4444' : '#16a34a';
        const gradeColor = grade === 'F' ? '#ef4444' : '#2563eb';

        return `
        <tr style="background:${rowBg}; border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 14px; font-size: 13px; color: #1e293b;">${idx + 1}. ${subj.name}</td>
            <td style="padding: 10px 14px; text-align: center; font-size: 13px; font-weight: 600;">${full}</td>
            <td style="padding: 10px 14px; text-align: center; font-size: 13px; font-weight: 700; color: #1e40af;">${obtained}</td>
            <td style="padding: 10px 14px; text-align: center; font-size: 13px; font-weight: 700; color: ${gradeColor};">${grade}</td>
            <td style="padding: 10px 14px; text-align: center; font-size: 12px; font-weight: 700; color: ${statusColor};">${status}</td>
        </tr>`;
    }).join('');

    const percentage = totalFull > 0 ? ((totalObtained / totalFull) * 100).toFixed(2) : 0;
    const overallGrade = getGrade(totalObtained, totalFull);
    const overallStatus = hasFailed ? 'FAIL' : 'PASS';
    const statusBg = overallStatus === 'PASS' ? '#dcfce7' : '#fee2e2';
    const statusTextColor = overallStatus === 'PASS' ? '#166534' : '#991b1b';
    const statusBorder = overallStatus === 'PASS' ? '#16a34a' : '#dc2626';

    // Calculate Attendance
    let totalClasses = 0;
    let presentClasses = 0;
    DB.getAttendance().forEach(att => {
        if (att.records[student.rollNo]) {
            totalClasses++;
            if (att.records[student.rollNo] === 'Present') presentClasses++;
        }
    });
    const realAttendancePct = totalClasses === 0 ? 'N/A' : Math.round((presentClasses / totalClasses) * 100) + '%';

    const signatureHtml = collegeInfo.signatureImageUrl
        ? `<img src="${collegeInfo.signatureImageUrl}" alt="Principal Signature" style="max-height:56px; object-fit:contain; display:block; margin:0 auto 4px;">`
        : `<div style="height: 40px;"></div>`;

    const logoHtml = collegeInfo.logoUrl
        ? `<img src="${collegeInfo.logoUrl}" alt="College Logo" style="height:80px; width:80px; object-fit:contain;">`
        : `<div style="height:80px; width:80px; background:#e2e8f0; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px; color:#94a3b8;">🏫</div>`;

    const modalHtml = `
    <style>
        #resultModal * { box-sizing: border-box; }
        #resultModal { font-family: 'Inter', 'Segoe UI', sans-serif; }
        .result-sheet-paper {
            background: white;
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 14mm 16mm;
            color: #1e293b;
            position: relative;
        }
        @media (max-width: 768px) {
            .result-sheet-paper {
                width: 100%;
                min-height: auto;
                padding: 8mm 5mm;
            }
            .result-sheet-paper table { font-size: 11px !important; }
            .result-sheet-paper td, .result-sheet-paper th { padding: 7px 8px !important; }
            .header-container {
                position: static !important;
            }
            .header-meta-left, .header-meta-right {
                position: static !important;
                text-align: center !important;
                width: 100% !important;
                margin-bottom: 8px;
            }
            .header-title-name {
                white-space: normal !important;
                font-size: 16px !important;
            }
        }
        @media print {
            body * { visibility: hidden !important; }
            #result-print-area, #result-print-area * { visibility: visible !important; }
            #result-print-area {
                position: fixed !important;
                left: 0 !important; top: 0 !important;
                width: 100% !important; height: auto !important;
                margin: 0 !important; padding: 0 !important;
            }
            .result-sheet-paper {
                width: 210mm !important;
                min-height: 297mm !important;
                margin: 0 auto !important;
                padding: 14mm 16mm !important;
                box-shadow: none !important;
            }
            .no-print { display: none !important; }
            @page { size: A4 portrait; margin: 0; }
        }
    </style>
    <div id="resultModal" style="position:fixed; inset:0; background:rgba(0,0,0,0.65); backdrop-filter:blur(6px); z-index:9999; overflow-y:auto; padding: 16px;">
        <!-- Toolbar -->
        <div class="no-print" style="max-width:820px; margin:0 auto 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="color:white; font-weight:600; font-size:14px; display:flex; align-items:center; gap:8px;">
                <i class="fas fa-file-alt" style="color:#60a5fa;"></i> Result Sheet Preview
            </span>
            <div style="display:flex; gap:8px; align-items:center;">
                <button onclick="window.print()" style="padding:8px 18px; background:#2563eb; color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px; font-size:13px;">
                    <i class="fas fa-print"></i> Print A4
                </button>
                <button onclick="document.getElementById('resultModal').remove()" style="padding:8px 14px; background:#ef4444; color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer; font-size:13px;">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>

        <!-- A4 Paper -->
        <div id="result-print-area" style="max-width:820px; margin:0 auto;">
            <div class="result-sheet-paper" style="box-shadow:0 4px 32px rgba(0,0,0,0.25); border-radius:4px;">

                <!-- HEADER -->
                <div class="header-container" style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; border-bottom: 3px solid #1e40af; padding-bottom: 12px; margin-bottom: 16px;">
                    <!-- Left Corner Meta -->
                    <div class="header-meta-left" style="position: absolute; left: 0; top: 0; text-align: left; font-size: 11px; color: #475569;">
                        ${exam.collegeCode ? `<p style="margin:0;">Code: <strong>${exam.collegeCode}</strong></p>` : ''}
                        ${collegeInfo.phone ? `<p style="margin:2px 0 0;">📞 ${collegeInfo.phone}</p>` : ''}
                    </div>

                    <!-- Center Logo, Name, Address -->
                    <div style="text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                        <div style="margin-bottom: 6px; display: flex; justify-content: center; align-items: center; width: 100%;">
                            ${logoHtml}
                        </div>
                        <h1 class="header-title-name" style="margin: 6px 0 2px; font-size: 20px; font-weight: 900; color: #1e3a8a; letter-spacing: 0.5px; text-transform: uppercase; line-height: 1.2; white-space: nowrap; text-align: center;">
                            ${collegeInfo.name}
                        </h1>
                        ${collegeInfo.address ? `<p style="margin: 2px 0 0; font-size: 12px; color: #475569; font-weight: 500; text-align: center;">${collegeInfo.address}</p>` : ''}
                    </div>

                    <!-- Right Corner Meta -->
                    <div class="header-meta-right" style="position: absolute; right: 0; top: 0; text-align: right; font-size: 11px; color: #475569;">
                        <p style="margin:0;">Session: <strong>${exam.academicSession}</strong></p>
                        <p style="margin:2px 0 0;">Published: <strong>${exam.publishDate}</strong></p>
                    </div>
                </div>

                <!-- TITLE BAND -->
                <div style="background:#1e40af; color:white; text-align:center; padding:8px; border-radius:6px; margin-bottom:14px;">
                    <h2 style="margin:0; font-size:16px; font-weight:800; letter-spacing:2px; text-transform:uppercase;">${exam.examType} Examination Result</h2>
                    <p style="margin:2px 0 0; font-size:12px; opacity:0.85;">${exam.examName} &nbsp;|&nbsp; ${exam.courseClass}</p>
                </div>

                <!-- STUDENT INFO BOX -->
                <div style="border: 2px solid #e2e8f0; border-radius:8px; padding:12px 16px; margin-bottom:14px; background:#f8fafc; display:flex; flex-wrap:wrap; gap:8px; justify-content:space-between;">
                    <div style="min-width:140px;">
                        <p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Student Name</p>
                        <p style="margin:0; font-size:15px; font-weight:800; color:#1e293b;">${student.name}</p>
                    </div>
                    <div style="min-width:100px;">
                        <p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Roll Number</p>
                        <p style="margin:0; font-size:15px; font-weight:800; color:#1e40af; font-family:monospace;">${student.rollNo}</p>
                    </div>
                    ${student.councilRollNo ? `<div style="min-width:100px;"><p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Council Roll No</p><p style="margin:0; font-size:15px; font-weight:800; color:#7c3aed; font-family:monospace;">${student.councilRollNo}</p></div>` : ''}
                    <div style="min-width:100px;">
                        <p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Year / Class</p>
                        <p style="margin:0; font-size:13px; font-weight:700; color:#1e293b;">${student.year || exam.courseClass}</p>
                    </div>
                    ${student.regNo ? `<div style="min-width:100px;"><p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Reg. Number</p><p style="margin:0; font-size:13px; font-weight:700; color:#1e293b;">${student.regNo}</p></div>` : ''}
                    <div style="min-width:80px;">
                        <p style="margin:0 0 4px; font-size:10px; color:#64748b; text-transform:uppercase; font-weight:700;">Attendance</p>
                        <p style="margin:0; font-size:13px; font-weight:700; color:#1e293b;">${realAttendancePct}</p>
                    </div>
                </div>

                <!-- MARKS TABLE -->
                <div style="margin-bottom:14px; border-radius:8px; overflow:hidden; border: 1.5px solid #cbd5e1;">
                    <table style="width:100%; border-collapse:collapse; font-size:13px;">
                        <thead>
                            <tr style="background:#1e40af; color:white;">
                                <th style="padding:10px 14px; text-align:left; font-weight:700; font-size:12px;">Subject Name</th>
                                <th style="padding:10px 14px; text-align:center; font-weight:700; font-size:12px;">Full Marks</th>
                                <th style="padding:10px 14px; text-align:center; font-weight:700; font-size:12px;">Obtained</th>
                                <th style="padding:10px 14px; text-align:center; font-weight:700; font-size:12px;">Grade</th>
                                <th style="padding:10px 14px; text-align:center; font-weight:700; font-size:12px;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${subjectsHtml}
                            <tr style="background:#1e3a8a; color:white; font-weight:800;">
                                <td style="padding:11px 14px; font-size:13px; text-align:right; letter-spacing:1px;">TOTAL</td>
                                <td style="padding:11px 14px; text-align:center; font-size:14px;">${totalFull}</td>
                                <td style="padding:11px 14px; text-align:center; font-size:14px; color:#bfdbfe;">${totalObtained}</td>
                                <td style="padding:11px 14px; text-align:center; font-size:14px;">${overallGrade}</td>
                                <td style="padding:11px 14px; text-align:center; font-size:13px; color:${overallStatus === 'PASS' ? '#86efac' : '#fca5a5'};">${overallStatus}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- PERFORMANCE SUMMARY -->
                <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px;">
                    <div style="flex:1; min-width:100px; background:#eff6ff; border:1.5px solid #bfdbfe; border-radius:8px; padding:10px; text-align:center;">
                        <p style="margin:0 0 2px; font-size:10px; color:#3b82f6; text-transform:uppercase; font-weight:700;">Percentage</p>
                        <p style="margin:0; font-size:20px; font-weight:900; color:#1e40af;">${percentage}%</p>
                    </div>
                    <div style="flex:1; min-width:100px; background:#f0fdf4; border:1.5px solid #86efac; border-radius:8px; padding:10px; text-align:center;">
                        <p style="margin:0 0 2px; font-size:10px; color:#16a34a; text-transform:uppercase; font-weight:700;">Overall Grade</p>
                        <p style="margin:0; font-size:20px; font-weight:900; color:#15803d;">${overallGrade}</p>
                    </div>
                    <div style="flex:2; min-width:160px; background:${statusBg}; border:2.5px solid ${statusBorder}; border-radius:8px; padding:10px; text-align:center; display:flex; flex-direction:column; justify-content:center; align-items:center;">
                        <p style="margin:0 0 2px; font-size:10px; color:${statusTextColor}; text-transform:uppercase; font-weight:700;">Final Result</p>
                        <p style="margin:0; font-size:28px; font-weight:900; color:${statusTextColor}; letter-spacing:4px;">${overallStatus}</p>
                    </div>
                </div>

                <!-- SIGNATURE FOOTER -->
                <div style="border-top: 2px solid #e2e8f0; padding-top: 16px; display:flex; justify-content:space-between; align-items:flex-end; margin-top: auto;">
                    <div style="font-size:10px; color:#94a3b8; max-width:200px; line-height:1.6;">
                        <p style="margin:0; font-weight:600;">Generated by:</p>
                        <p style="margin:0;">${collegeInfo.name}</p>
                        <p style="margin:0;">Date: ${new Date().toLocaleDateString('en-GB', {day:'2-digit', month:'long', year:'numeric'})}</p>
                    </div>
                    <div style="text-align:center; min-width:160px;">
                        ${signatureHtml}
                        <div style="border-top: 1.5px solid #94a3b8; padding-top:4px; margin-top:4px;">
                            <p style="margin:0; font-size:12px; font-weight:700; color:#1e293b;">Principal</p>
                            <p style="margin:0; font-size:10px; color:#64748b;">${collegeInfo.name}</p>
                        </div>
                    </div>
                </div>

                <!-- Watermark for Fail -->
                ${overallStatus === 'FAIL' ? `<div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%) rotate(-35deg); font-size:90px; font-weight:900; color:rgba(239,68,68,0.07); pointer-events:none; white-space:nowrap; user-select:none;">FAIL</div>` : ''}

            </div>
        </div>
    </div>
    `;

    // Remove any existing modal
    const existing = document.getElementById('resultModal');
    if (existing) existing.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);
}
