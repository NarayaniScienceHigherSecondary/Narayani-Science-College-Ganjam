// admin_receipts.js

window.currentReceiptFilter = window.currentReceiptFilter || 'all';

window.renderAdminReceipts = () => {
    window.currentAdminView = 'receipts';
    let filterClass = window.currentReceiptFilter;
    let receipts = DB.getMoneyReceipts().reverse();
    
    if (filterClass !== 'all') {
        receipts = receipts.filter(r => r.class === filterClass);
    }

    const generateHistoryRows = () => {
        if (receipts.length === 0) return `<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">No receipts generated yet.</td></tr>`;
        return receipts.map(r => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">#${r.receiptNumber}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${r.date}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    <div class="font-bold">${r.studentName}</div>
                    <div class="text-xs text-gray-500">${r.rollNo} (${r.class})</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-bold">₹${r.grandTotal}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end space-x-2">
                    <button onclick="reprintReceipt('${r.receiptNumber}')" class="text-primary hover:text-blue-800 transition bg-blue-50 dark:bg-gray-700 px-3 py-1 rounded">
                        <i class="fas fa-print mr-1"></i> Print
                    </button>
                    <button onclick="deleteMoneyReceipt('${r.receiptNumber}')" class="text-red-600 hover:text-red-800 transition bg-red-50 dark:bg-gray-700 px-3 py-1 rounded">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    };

    window.updateReceiptTableFilter = (selectElement) => {
        window.currentReceiptFilter = selectElement.value;
        if (typeof renderCurrentView === 'function') {
            renderCurrentView();
        } else {
            navigate('admin_receipts');
        }
    };

    return `
    <div class="p-6">
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
                <i class="fas fa-file-invoice-dollar text-primary mr-3"></i> Money Receipts
            </h2>
            <div class="flex items-center space-x-3">
                <select id="receiptClassFilter" onchange="updateReceiptTableFilter(this)" class="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white dark:border-gray-600 bg-white shadow font-medium">
                    <option value="all" ${filterClass === 'all' ? 'selected' : ''}>All Classes</option>
                    <option value="+2 1st year" ${filterClass === '+2 1st year' ? 'selected' : ''}>+2 1st Year</option>
                    <option value="+2 2nd year" ${filterClass === '+2 2nd year' ? 'selected' : ''}>+2 2nd Year</option>
                </select>
                <button onclick="deleteAllMoneyReceipts()" class="px-4 py-2 bg-red-500 text-white rounded-lg shadow hover:bg-red-700 transition font-bold flex items-center">
                    <i class="fas fa-trash-alt mr-2"></i> Delete All
                </button>
                <button onclick="document.getElementById('receiptFormModal').classList.remove('hidden')" class="px-4 py-2 bg-primary text-white rounded-lg shadow hover:bg-blue-800 transition font-bold flex items-center">
                    <i class="fas fa-plus mr-2"></i> New Receipt
                </button>
            </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
            <div class="overflow-x-auto custom-scrollbar">
                <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead class="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Receipt No</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Amount</th>
                            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        ${generateHistoryRows()}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Receipt Form Modal -->
        <div id="receiptFormModal" class="hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <div class="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-4xl w-full shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div class="flex justify-between items-center mb-6 border-b pb-4 dark:border-gray-700">
                    <h3 class="text-xl font-bold text-gray-800 dark:text-white">Generate Money Receipt</h3>
                    <button type="button" onclick="document.getElementById('receiptFormModal').classList.add('hidden')" class="text-gray-500 hover:text-red-500">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <form id="moneyReceiptForm" onsubmit="generateMoneyReceipt(event)">
                    <!-- Student Details -->
                    <div class="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Receipt No.</label>
                            <input type="number" id="rcptCustomNumber" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700 font-mono" placeholder="Auto">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Name</label>
                            <input type="text" id="rcptName" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700" required>
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Roll No</label>
                            <input type="text" id="rcptRollNo" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700" required>
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Class</label>
                            <select id="rcptClass" onchange="suggestNextReceiptNumber()" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700" required>
                                <option value="">-- Select Class --</option>
                                <option value="+2 1st year">+2 1st Year</option>
                                <option value="+2 2nd year">+2 2nd Year</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Academic Year</label>
                            <input type="text" id="rcptAcademicYear" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700" required>
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1 text-gray-500">Date</label>
                            <input type="date" id="rcptDate" value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-1 rounded border dark:bg-gray-600 dark:border-gray-500 dark:text-white bg-white dark:bg-gray-700" required>
                        </div>
                    </div>

                    <!-- Single Amount Input -->
                    <div class="mb-6">
                        <label class="block text-sm font-bold mb-1 text-gray-700 dark:text-gray-300">Total Amount Received (₹)</label>
                        <input type="number" min="1" step="1" id="rcptTotalAmount" class="w-full md:w-1/3 px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white bg-white focus:ring-2 focus:ring-primary focus:border-primary outline-none transition font-bold text-lg" placeholder="Enter Total Amount" oninput="calculateReceiptTotal()" required>
                    </div>

                    <!-- Totals -->
                    <div class="flex flex-col items-end border-t dark:border-gray-700 pt-4">
                        <div class="flex items-center space-x-4 mb-2">
                            <span class="text-lg font-bold text-gray-700 dark:text-gray-300">Grand Total:</span>
                            <span class="text-2xl font-bold text-primary">₹<span id="rcptGrandTotal">0</span></span>
                        </div>
                        <div class="text-sm italic text-gray-600 dark:text-gray-400 font-medium" id="rcptAmountInWords">
                            Rupees Zero Only
                        </div>
                    </div>

                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" onclick="document.getElementById('receiptFormModal').classList.add('hidden')" class="px-6 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                        <button type="submit" class="px-6 py-2 bg-primary text-white rounded-lg shadow hover:bg-blue-800 font-bold">Generate Receipt</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Print View Container (Hidden normally, shown only on print) -->
        <div id="printReceiptArea" class="hidden"></div>

    </div>
    `;
};

// Initialize Modal Fee Inputs
const FEE_PARTICULARS = [
    "Admission / Re-Admission Fee", "Academic Fee", "Tuition Fee", "Affiliation Fee", 
    "Development Fee", "Registration Fee", "Examination Fee", "Cultural Association", 
    "Mark Sheet / CLC", "E-Education / E-Governance", "Identity Card / Library Card", 
    "Library / Lab Development", "Migration / CHSE Certificate", "NCC / NSS", 
    "Sports Fee", "Student Aid / Alumni Fund", "Youth Red Cross", "Recognition Fee", 
    "Other Board Student Fee", "Other"
];

// Wait for DOM to render (Removed DOM injector for fee inputs since it's manual now)

window.suggestNextReceiptNumber = () => {
    const selectedClass = document.getElementById('rcptClass').value;
    if (!selectedClass) return;
    
    const receipts = DB.getMoneyReceipts();
    const classReceipts = receipts.filter(r => r.class === selectedClass);
    let nextNum = 1;
    if (classReceipts.length > 0) {
        const max = Math.max(...classReceipts.map(r => parseInt(r.receiptNumber) || 0));
        nextNum = max + 1;
    }
    
    document.getElementById('rcptCustomNumber').value = nextNum;
};

window.calculateReceiptTotal = () => {
    const val = parseInt(document.getElementById('rcptTotalAmount').value) || 0;
    
    document.getElementById('rcptGrandTotal').innerText = val;
    document.getElementById('rcptAmountInWords').innerText = `Rupees ${numberToWords(val)} Only`;
};

window.generateMoneyReceipt = (e) => {
    e.preventDefault();

    const total = parseInt(document.getElementById('rcptTotalAmount').value) || 0;
    
    if (total <= 0) {
        showToast('Please enter a valid amount.');
        return;
    }

    const particulars = FEE_PARTICULARS.map(name => ({
        name: name,
        amount: '' // Keep empty string for print layout
    }));

    const customReceiptNo = document.getElementById('rcptCustomNumber').value;
    const rollNo = document.getElementById('rcptRollNo').value;
    const studentName = document.getElementById('rcptName').value;
    const studentClass = document.getElementById('rcptClass').value;

    // Auto-create student if they don't exist
    const existingStudent = DB.getStudents().find(s => s.rollNo === rollNo && s.year === studentClass);
    if (!existingStudent) {
        const password = generateRandomPassword();
        const internalId = 'stu_' + Date.now() + Math.random().toString(36).substr(2, 5);
        
        DB.addUser({
            _id: internalId,
            id: rollNo,
            password: password,
            role: "student",
            name: studentName,
            year: studentClass
        });
        DB.addStudent({
            _id: internalId, id: rollNo, rollNo: rollNo, name: studentName, year: studentClass, gender: "", address: "", fatherName: "", motherName: "", mobileNo: "", email: "",
            regNo: "", councilRollNo: "", attendance: 0, profileComplete: false
        });
    }

    const receiptData = {
        studentName: studentName,
        rollNo: rollNo,
        class: studentClass,
        academicYear: document.getElementById('rcptAcademicYear').value,
        date: document.getElementById('rcptDate').value,
        particulars: particulars,
        grandTotal: total,
        amountInWords: `Rupees ${numberToWords(total)} Only`,
        generatedBy: currentUser.name || currentUser.id,
        timestamp: new Date().toISOString()
    };

    if (customReceiptNo) {
        receiptData.receiptNumber = customReceiptNo.padStart(3, '0');
    }

    const savedReceipt = DB.saveMoneyReceipt(receiptData);
    
    // Reset form
    document.getElementById('moneyReceiptForm').reset();
    calculateReceiptTotal();
    document.getElementById('receiptFormModal').classList.add('hidden');
    
    // Refresh view and show preview
    if (typeof renderCurrentView === 'function') renderCurrentView();
    else navigate('admin_receipts');
    
    reprintReceipt(savedReceipt.receiptNumber);
};

window.deleteMoneyReceipt = (receiptNumber) => {
    if (confirm(`Are you sure you want to delete Money Receipt #${receiptNumber}?`)) {
        DB.deleteMoneyReceipt(receiptNumber);
        showToast('Receipt deleted successfully.');
        if (typeof renderCurrentView === 'function') renderCurrentView();
        else navigate('admin_receipts');
    }
};

window.deleteAllMoneyReceipts = () => {
    const filterVal = window.currentReceiptFilter;
    const msg = filterVal === 'all' ? "ALL money receipts" : `ALL ${filterVal} money receipts`;
    if (confirm(`WARNING: Are you sure you want to delete ${msg}? This cannot be undone!`)) {
        DB.deleteAllMoneyReceipts(filterVal);
        showToast('Receipts deleted successfully.');
        if (typeof renderCurrentView === 'function') renderCurrentView();
        else navigate('admin_receipts');
    }
};

window.reprintReceipt = (receiptNumber) => {
    const r = DB.getMoneyReceipts().find(x => x.receiptNumber === receiptNumber);
    if (!r) return;

    const printArea = document.getElementById('printReceiptArea');
    const collegeInfo = DB.getCollegeInfo();

    // Create the receipt template (single copy)
    const renderCopy = (copyType) => `
        <div class="receipt-copy relative flex flex-col justify-between w-[100mm] h-[286mm] bg-white text-black p-[3mm] box-border border-r last:border-r-0 border-dashed border-gray-400 print-section overflow-hidden">
            <!-- Header -->
            <div class="text-center border-b-2 border-gray-800 pb-1 mb-2">
                <h2 class="text-[10px] font-bold uppercase mb-1 underline tracking-wider">MONEY RECEIPT</h2>
                <h1 class="text-[12px] font-bold uppercase tracking-wider m-0 p-0" style="font-family: serif; line-height: 1.1;">${collegeInfo.name || 'COLLEGE NAME'}</h1>
                <p class="text-[8px] m-0 p-0 text-gray-800 mt-1">${collegeInfo.address || ''}</p>
            </div>

            <!-- Meta Info -->
            <div class="flex justify-between items-center text-[8px] font-bold mb-1">
                <div>No: <span class="font-mono text-red-600">#${r.receiptNumber}</span></div>
                <div>Date: <span class="font-mono">${r.date}</span></div>
            </div>
            
            <div class="text-right text-[7px] font-bold border border-gray-400 px-1 inline-block self-end mb-1 bg-gray-100">${copyType}</div>

            <!-- Student Info -->
            <div class="bg-gray-100 border border-gray-300 rounded p-1 mb-1 text-[8px]">
                <div class="flex flex-col gap-0.5">
                    <div><span class="font-bold w-16 inline-block">Name:</span> ${r.studentName}</div>
                    <div class="flex justify-between">
                        <div><span class="font-bold w-16 inline-block">Roll No:</span> ${r.rollNo}</div>
                        <div><span class="font-bold">Class:</span> ${r.class}</div>
                    </div>
                    <div><span class="font-bold w-16 inline-block">Acad. Year:</span> ${r.academicYear}</div>
                </div>
            </div>

            <!-- Fee Table -->
            <div class="flex-grow flex flex-col pt-1">
                <table class="w-full text-left text-[9px] border-collapse border border-gray-400">
                    <thead class="bg-gray-200">
                        <tr>
                            <th class="border border-gray-400 px-1 py-1 w-6 text-center">Sl</th>
                            <th class="border border-gray-400 px-1.5 py-1">Particulars</th>
                            <th class="border border-gray-400 px-1 py-1 w-14 text-center">₹</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${r.particulars.map((p, i) => `
                            <tr>
                                <td class="border border-gray-400 px-1 py-1 text-center">${i + 1}</td>
                                <td class="border border-gray-400 px-1.5 py-1 truncate max-w-[50mm]">${p.name || '&nbsp;'}</td>
                                <td class="border border-gray-400 px-1 py-1 text-right font-mono"></td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr class="bg-gray-100 font-bold">
                            <td colspan="2" class="border border-gray-400 px-1.5 py-1 text-right text-[10px]">Total:</td>
                            <td class="border border-gray-400 px-1 py-1 text-right font-mono text-[10px]">₹ ${r.grandTotal}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Footer Section -->
            <div class="mt-2 text-[9px] font-bold border-t border-gray-400 pt-2 flex flex-col justify-between">
                <div class="mb-4 line-clamp-2 leading-tight"><span class="italic text-gray-700">In Words:</span> Rupees ${r.amountInWords}</div>
                <div class="flex justify-between items-end mt-6">
                    <div class="text-center">
                        <div class="border-t border-gray-800 w-20 pt-1">Student</div>
                    </div>
                    <div class="text-center">
                        <div class="border-t border-gray-800 w-24 pt-1">Dealing Asst.</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // A4 Portrait Wrapper
    printArea.innerHTML = `
        <div class="a4-page-wrapper bg-white mx-auto relative overflow-hidden flex flex-row justify-between" style="width: 210mm; height: 296mm; box-sizing: border-box; padding: 5mm; page-break-after: avoid; page-break-inside: avoid;">
            ${renderCopy("STUDENT COPY")}
            ${renderCopy("COLLEGE COPY")}
        </div>
    `;

    // Use a tiny timeout to let the DOM update before printing
    setTimeout(() => {
        window.print();
        // Clear the print area after printing
        document.getElementById('printReceiptArea').innerHTML = '';
        // If we need to re-render, do it safely
        if (window.currentAdminView !== 'receipts') {
            navigate('admin_receipts');
        } else {
            // Just update the table if needed
            setAppContent(renderAdminLayout(window.renderAdminReceipts()));
        }
    }, 500);
};

// Utility: Number to Words Converter (Indian Numbering System)
function numberToWords(num) {
    if (num === 0) return "Zero";
    
    const a = ["", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ", "Ten ", "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ", "Seventeen ", "Eighteen ", "Nineteen "];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    
    const numToWordsLessThanThousand = (n) => {
        let str = "";
        if (n > 99) {
            str += a[Math.floor(n / 100)] + "Hundred ";
            n %= 100;
        }
        if (n > 19) {
            str += b[Math.floor(n / 10)] + " ";
            n %= 10;
        }
        str += a[n];
        return str;
    };

    let word = "";
    if (num > 9999999) { // Crore
        word += numToWordsLessThanThousand(Math.floor(num / 10000000)) + "Crore ";
        num %= 10000000;
    }
    if (num > 99999) { // Lakh
        word += numToWordsLessThanThousand(Math.floor(num / 100000)) + "Lakh ";
        num %= 100000;
    }
    if (num > 999) { // Thousand
        word += numToWordsLessThanThousand(Math.floor(num / 1000)) + "Thousand ";
        num %= 1000;
    }
    word += numToWordsLessThanThousand(num);
    return word.trim();
}
