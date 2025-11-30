// State management
let currentMonth = 10; // November (0-indexed)
let currentYear = 2025;
let currentPaymentMonth = 10;
let currentPaymentYear = 2025;
let selectedDate = null;
let projectData = {}; // Stores all project data
let paymentStatus = {}; // Stores payment status for each month
let isDesignerMode = false;

const DESIGNER_CODE = 'designer123'; // Change this to your desired code

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    showModeModal();
});

// Mode Modal Functions
function showModeModal() {
    const modal = document.getElementById('modeModal');
    const input = document.getElementById('modeCode');
    const btn = document.getElementById('enterBtn');
    
    modal.classList.remove('hidden');
    
    // Allow Enter key to submit
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            enterMode();
        }
    });
    
    btn.addEventListener('click', enterMode);
}

function enterMode() {
    const code = document.getElementById('modeCode').value;
    const modal = document.getElementById('modeModal');
    const indicator = document.getElementById('modeIndicator');
    
    if (code === DESIGNER_CODE) {
        isDesignerMode = true;
        indicator.textContent = 'Designer Mode';
        indicator.classList.add('designer');
    } else {
        isDesignerMode = false;
        indicator.textContent = 'Client Mode';
        indicator.classList.remove('designer');
    }
    
    modal.classList.add('hidden');
    renderCalendar();
    setupEventListeners();
    applyModeRestrictions();
}

// Apply mode restrictions
function applyModeRestrictions() {
    if (!isDesignerMode) {
        // Hide all upload drop zones
        document.querySelectorAll('.drop-zone').forEach(zone => {
            zone.classList.add('hidden');
        });
        
        // Disable payment navigation arrows
        document.getElementById('prevPaymentMonth').classList.add('disabled');
        document.getElementById('nextPaymentMonth').classList.add('disabled');
        
        // Disable payment status button
        document.getElementById('paymentStatusBtn').classList.add('disabled');
    }
}

// Load data from memory (removed localStorage)
function loadData() {
    // Data will persist only during the session in memory
    // If you need data to persist, you'll need to implement a backend
}

// Save data to memory only
function saveData() {
    // Data is already in memory (projectData and paymentStatus objects)
    // No action needed for in-memory storage
}

// Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('homeBtn').addEventListener('click', () => showPage('homePage'));
    document.getElementById('paymentBtn').addEventListener('click', () => {
        showPage('paymentPage');
        updatePaymentTable();
    });
    
    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
    
    document.getElementById('backBtn').addEventListener('click', () => showPage('homePage'));
    
    if (isDesignerMode) {
        document.getElementById('prevPaymentMonth').addEventListener('click', () => changePaymentMonth(-1));
        document.getElementById('nextPaymentMonth').addEventListener('click', () => changePaymentMonth(1));
        document.getElementById('paymentStatusBtn').addEventListener('click', togglePaymentStatus);
    }
    
    document.getElementById('closeModal').addEventListener('click', closeMediaModal);
    document.getElementById('mediaModal').addEventListener('click', (e) => {
        if (e.target.id === 'mediaModal') closeMediaModal();
    });
    
    if (isDesignerMode) {
        setupUploadBoxes();
    }
}

// Calendar functions
function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    document.getElementById('currentMonth').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Add day name headers
    dayNames.forEach(dayName => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = dayName;
        grid.appendChild(dayHeader);
    });
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        grid.appendChild(empty);
    }
    
    // Add day cells
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = day;
        
        const dateKey = `${currentYear}-${currentMonth}-${day}`;
        if (projectData[dateKey] && hasUploads(dateKey)) {
            dayCell.classList.add('has-uploads');
        }
        
        dayCell.addEventListener('click', () => openProjectsPage(day));
        grid.appendChild(dayCell);
    }
}

function hasUploads(dateKey) {
    const data = projectData[dateKey];
    if (!data) return false;
    return Object.values(data).some(arr => arr && arr.length > 0);
}

function changeMonth(delta) {
    currentMonth += delta;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    } else if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    
    // Limit to Nov 2025 - Dec 2026
    if (currentYear < 2025 || (currentYear === 2025 && currentMonth < 10)) {
        currentYear = 2025;
        currentMonth = 10;
    } else if (currentYear > 2026 || (currentYear === 2026 && currentMonth > 11)) {
        currentYear = 2026;
        currentMonth = 11;
    }
    
    renderCalendar();
}

// Projects page
function openProjectsPage(day) {
    selectedDate = `${currentYear}-${currentMonth}-${day}`;
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('projectsTitle').textContent = 
        `Projects of ${monthNames[currentMonth]} ${day}, ${currentYear}`;
    
    loadProjectsForDate();
    showPage('projectsPage');
}

function loadProjectsForDate() {
    const data = projectData[selectedDate] || {};
    
    document.querySelectorAll('.upload-box').forEach(box => {
        const type = box.dataset.type;
        const filesContainer = box.querySelector('.uploaded-files');
        filesContainer.innerHTML = '';
        
        if (data[type]) {
            data[type].forEach((file, index) => {
                addFileToUI(filesContainer, file, type, index);
            });
        }
    });
}

function setupUploadBoxes() {
    document.querySelectorAll('.upload-box').forEach(box => {
        const dropZone = box.querySelector('.drop-zone');
        const fileInput = box.querySelector('.file-input');
        const type = box.dataset.type;
        
        dropZone.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', (e) => {
            handleFiles(e.target.files, type, dropZone);
        });
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragging');
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragging');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragging');
            handleFiles(e.dataTransfer.files, type, dropZone);
        });
    });
}

function handleFiles(files, type, dropZone) {
    if (!selectedDate) return;
    
    const filesArray = Array.from(files);
    dropZone.classList.add('uploading');
    dropZone.innerHTML = '<div class="loader"></div><div class="upload-text">Upload</div>';
    
    setTimeout(() => {
        dropZone.classList.remove('uploading');
        dropZone.innerHTML = '<input type="file" accept="image/*,video/*" multiple class="file-input"><p>Drag & Drop or Click to Upload</p>';
        
        // Re-setup event listeners
        const newInput = dropZone.querySelector('.file-input');
        newInput.addEventListener('change', (e) => handleFiles(e.target.files, type, dropZone));
        
        filesArray.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const fileData = {
                    name: file.name,
                    data: e.target.result,
                    type: file.type,
                    isVideo: file.type.startsWith('video/')
                };
                
                if (!projectData[selectedDate]) {
                    projectData[selectedDate] = {};
                }
                if (!projectData[selectedDate][type]) {
                    projectData[selectedDate][type] = [];
                }
                
                projectData[selectedDate][type].push(fileData);
                saveData();
                
                const filesContainer = dropZone.parentElement.querySelector('.uploaded-files');
                const index = projectData[selectedDate][type].length - 1;
                addFileToUI(filesContainer, fileData, type, index);
                renderCalendar();
            };
            reader.readAsDataURL(file);
        });
    }, 1500);
}

function addFileToUI(container, fileData, type, index) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    
    const thumbnail = document.createElement('img');
    thumbnail.className = 'file-thumbnail';
    thumbnail.src = fileData.data;
    
    const fileName = document.createElement('div');
    fileName.className = 'file-name';
    fileName.textContent = fileData.name;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    if (!isDesignerMode) {
        deleteBtn.classList.add('hidden');
    }
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isDesignerMode) {
            deleteFile(type, index);
        }
    });
    
    fileItem.appendChild(thumbnail);
    fileItem.appendChild(fileName);
    fileItem.appendChild(deleteBtn);
    
    // Add click event to open media viewer
    fileItem.addEventListener('click', () => openMediaModal(fileData));
    
    container.appendChild(fileItem);
}

// Media Modal Functions
function openMediaModal(fileData) {
    const modal = document.getElementById('mediaModal');
    const content = document.getElementById('modalContent');
    content.innerHTML = '';
    
    if (fileData.isVideo) {
        const video = document.createElement('video');
        video.src = fileData.data;
        video.controls = true;
        video.autoplay = true;
        content.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.src = fileData.data;
        content.appendChild(img);
    }
    
    modal.classList.add('active');
}

function closeMediaModal() {
    const modal = document.getElementById('mediaModal');
    const content = document.getElementById('modalContent');
    
    // Stop any playing videos
    const video = content.querySelector('video');
    if (video) {
        video.pause();
    }
    
    modal.classList.remove('active');
    content.innerHTML = '';
}

function deleteFile(type, index) {
    if (projectData[selectedDate] && projectData[selectedDate][type]) {
        projectData[selectedDate][type].splice(index, 1);
        saveData();
        loadProjectsForDate();
        renderCalendar();
    }
}

// Payment page
function changePaymentMonth(delta) {
    if (!isDesignerMode) return;
    
    currentPaymentMonth += delta;
    if (currentPaymentMonth > 11) {
        currentPaymentMonth = 0;
        currentPaymentYear++;
    } else if (currentPaymentMonth < 0) {
        currentPaymentMonth = 11;
        currentPaymentYear--;
    }
    
    // Limit to Nov 2025 - Dec 2026
    if (currentPaymentYear < 2025 || (currentPaymentYear === 2025 && currentPaymentMonth < 10)) {
        currentPaymentYear = 2025;
        currentPaymentMonth = 10;
    } else if (currentPaymentYear > 2026 || (currentPaymentYear === 2026 && currentPaymentMonth > 11)) {
        currentPaymentYear = 2026;
        currentPaymentMonth = 11;
    }
    
    updatePaymentTable();
}

function updatePaymentTable() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('paymentMonth').textContent = 
        `Payment for ${monthNames[currentPaymentMonth]}, ${currentPaymentYear}`;
    
    const counts = { story: 0, post: 0, normreel: 0, proreel: 0 };
    
    // Count uploads for this month
    Object.keys(projectData).forEach(dateKey => {
        const [year, month] = dateKey.split('-').map(Number);
        if (year === currentPaymentYear && month === currentPaymentMonth) {
            const data = projectData[dateKey];
            Object.keys(counts).forEach(type => {
                if (data[type]) {
                    counts[type] += data[type].length;
                }
            });
        }
    });
    
    // Update amounts
    document.getElementById('storyAmount').textContent = `Rs.${counts.story * 200}`;
    document.getElementById('postAmount').textContent = `Rs.${counts.post * 350}`;
    document.getElementById('normreelAmount').textContent = `Rs.${counts.normreel * 400}`;
    document.getElementById('proreelAmount').textContent = `Rs.${counts.proreel * 500}`;
    
    const total = (counts.story * 200) + (counts.post * 350) + 
                  (counts.normreel * 400) + (counts.proreel * 500);
    document.getElementById('totalAmount').textContent = `Rs.${total}`;
    
    // Update payment status button
    const monthKey = `${currentPaymentYear}-${currentPaymentMonth}`;
    const btn = document.getElementById('paymentStatusBtn');
    if (paymentStatus[monthKey]) {
        btn.textContent = 'Paid';
        btn.classList.add('paid');
    } else {
        btn.textContent = 'Pending';
        btn.classList.remove('paid');
    }
}

function togglePaymentStatus() {
    if (!isDesignerMode) return;
    
    const monthKey = `${currentPaymentYear}-${currentPaymentMonth}`;
    paymentStatus[monthKey] = !paymentStatus[monthKey];
    saveData();
    updatePaymentTable();
}