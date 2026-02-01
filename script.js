// Data Storage
let plans = [];
let projects = [];
let savings = [];
let investments = [];
let users = [];
let editingPlanId = null;
let editingProjectId = null;
let editingSavingsId = null;
let editingInvestmentId = null;

// Chart instances
let plansChart = null;
let projectsChart = null;
let timelineChart = null;
let savingsChart = null;
let investmentChart = null;

// Chart.js default configuration
Chart.defaults.color = '#cccccc';
Chart.defaults.borderColor = '#333333';
Chart.defaults.backgroundColor = '#2d2d2d';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeNavigation();
    initializeModals();
    initializeTabs();
    updateStats();
    renderPlans();
    renderProjects();
    renderSavings();
    renderInvestments();
    initializeCharts();
    initializeFinancialCharts();
    updateFinancialDisplay();
    
    // Update charts when switching to progress section
    const progressBtn = document.querySelector('[data-section="progress"]');
    if (progressBtn) {
        progressBtn.addEventListener('click', () => {
            setTimeout(() => {
                updateAllCharts();
            }, 100);
        });
    }

    // Update charts when switching to investments section
    const investmentsBtn = document.querySelector('[data-section="investments"]');
    if (investmentsBtn) {
        investmentsBtn.addEventListener('click', () => {
            setTimeout(() => {
                updateFinancialCharts();
            }, 100);
        });
    }
});

// Navigation functionality
function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.content-section');

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSection = button.getAttribute('data-section');

            // Update active button
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update active section
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(targetSection).classList.add('active');
        });
    });
}

// Modal functionality
function initializeModals() {
    const planModal = document.getElementById('plan-modal');
    const projectModal = document.getElementById('project-modal');
    const savingsModal = document.getElementById('savings-modal');
    const investmentModal = document.getElementById('investment-modal');
    const addPlanBtn = document.getElementById('add-plan-btn');
    const addProjectBtn = document.getElementById('add-project-btn');
    const addSavingsBtn = document.getElementById('add-savings-btn');
    const addInvestmentBtn = document.getElementById('add-investment-btn');
    const planForm = document.getElementById('plan-form');
    const projectForm = document.getElementById('project-form');
    const savingsForm = document.getElementById('savings-form');
    const investmentForm = document.getElementById('investment-form');

    // Plan modal
    addPlanBtn.addEventListener('click', () => {
        editingPlanId = null;
        document.getElementById('modal-title').textContent = 'Add New Plan';
        planForm.reset();
        planModal.style.display = 'block';
    });

    // Project modal
    addProjectBtn.addEventListener('click', () => {
        editingProjectId = null;
        document.getElementById('project-modal-title').textContent = 'Add New Project';
        projectForm.reset();
        projectModal.style.display = 'block';
    });

    // Savings modal
    addSavingsBtn.addEventListener('click', () => {
        editingSavingsId = null;
        document.getElementById('savings-modal-title').textContent = 'Add New Savings Entry';
        savingsForm.reset();
        savingsModal.style.display = 'block';
    });

    // Investment modal
    addInvestmentBtn.addEventListener('click', () => {
        editingInvestmentId = null;
        document.getElementById('investment-modal-title').textContent = 'Add New Investment';
        investmentForm.reset();
        investmentModal.style.display = 'block';
    });

    // Close modals
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            planModal.style.display = 'none';
            projectModal.style.display = 'none';
            savingsModal.style.display = 'none';
            investmentModal.style.display = 'none';
        });
    });

    document.getElementById('cancel-plan').addEventListener('click', () => {
        planModal.style.display = 'none';
    });

    document.getElementById('cancel-project').addEventListener('click', () => {
        projectModal.style.display = 'none';
    });

    document.getElementById('cancel-savings').addEventListener('click', () => {
        savingsModal.style.display = 'none';
    });

    document.getElementById('cancel-investment').addEventListener('click', () => {
        investmentModal.style.display = 'none';
    });

    // Close on outside click
    window.addEventListener('click', (event) => {
        if (event.target === planModal) {
            planModal.style.display = 'none';
        }
        if (event.target === projectModal) {
            projectModal.style.display = 'none';
        }
        if (event.target === savingsModal) {
            savingsModal.style.display = 'none';
        }
        if (event.target === investmentModal) {
            investmentModal.style.display = 'none';
        }
    });

    // Form submissions
    planForm.addEventListener('submit', (e) => {
        e.preventDefault();
        savePlan();
    });

    projectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveProject();
    });

    savingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSavings();
    });

    investmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveInvestment();
    });
}

// Plan management
function savePlan() {
    const title = document.getElementById('plan-title').value;
    const description = document.getElementById('plan-description').value;
    const status = document.getElementById('plan-status').value;
    const deadline = document.getElementById('plan-deadline').value;

    if (editingPlanId !== null) {
        // Update existing plan
        const planIndex = plans.findIndex(p => p.id === editingPlanId);
        if (planIndex !== -1) {
            plans[planIndex] = {
                ...plans[planIndex],
                title,
                description,
                status,
                deadline
            };
        }
    } else {
        // Add new plan
        const newPlan = {
            id: Date.now(),
            title,
            description,
            status,
            deadline,
            createdAt: new Date().toISOString()
        };
        plans.push(newPlan);
    }

    saveData();
    renderPlans();
    updateStats();
    updateAllCharts();
    document.getElementById('plan-modal').style.display = 'none';
    document.getElementById('plan-form').reset();
    editingPlanId = null;
}

function editPlan(id) {
    const plan = plans.find(p => p.id === id);
    if (plan) {
        editingPlanId = id;
        document.getElementById('modal-title').textContent = 'Edit Plan';
        document.getElementById('plan-title').value = plan.title;
        document.getElementById('plan-description').value = plan.description;
        document.getElementById('plan-status').value = plan.status;
        document.getElementById('plan-deadline').value = plan.deadline || '';
        document.getElementById('plan-modal').style.display = 'block';
    }
}

function deletePlan(id) {
    if (confirm('Are you certain you wish to remove this plan?')) {
        plans = plans.filter(p => p.id !== id);
        saveData();
        renderPlans();
        updateStats();
        updateAllCharts();
    }
}

function renderPlans() {
    const container = document.getElementById('plans-container');
    container.innerHTML = '';

    if (plans.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); grid-column: 1/-1;">No plans available. Please add a new plan to begin.</p>';
        return;
    }

    plans.forEach(plan => {
        const planCard = createPlanCard(plan);
        container.appendChild(planCard);
    });
}

function createPlanCard(plan) {
    const card = document.createElement('div');
    card.className = 'plan-card';

    const statusClass = `status-${plan.status.replace('-', '-')}`;
    const deadlineText = plan.deadline 
        ? new Date(plan.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'No deadline set';

    card.innerHTML = `
        <div class="card-header">
            <div>
                <h3 class="card-title">${escapeHtml(plan.title)}</h3>
            </div>
            <span class="status-badge ${statusClass}">${plan.status}</span>
        </div>
        <p class="card-description">${escapeHtml(plan.description)}</p>
        <div class="card-footer">
            <span class="card-date">Deadline: ${deadlineText}</span>
            <div class="card-actions">
                <button class="btn-edit" onclick="editPlan(${plan.id})">Edit</button>
                <button class="btn-delete" onclick="deletePlan(${plan.id})">Delete</button>
            </div>
        </div>
    `;

    return card;
}

// Project management
function saveProject() {
    const name = document.getElementById('project-name').value;
    const description = document.getElementById('project-description').value;
    const status = document.getElementById('project-status').value;

    if (editingProjectId !== null) {
        // Update existing project
        const projectIndex = projects.findIndex(p => p.id === editingProjectId);
        if (projectIndex !== -1) {
            projects[projectIndex] = {
                ...projects[projectIndex],
                name,
                description,
                status
            };
        }
    } else {
        // Add new project
        const newProject = {
            id: Date.now(),
            name,
            description,
            status,
            createdAt: new Date().toISOString()
        };
        projects.push(newProject);
    }

    saveData();
    renderProjects();
    updateStats();
    updateAllCharts();
    document.getElementById('project-modal').style.display = 'none';
    document.getElementById('project-form').reset();
    editingProjectId = null;
}

function editProject(id) {
    const project = projects.find(p => p.id === id);
    if (project) {
        editingProjectId = id;
        document.getElementById('project-modal-title').textContent = 'Edit Project';
        document.getElementById('project-name').value = project.name;
        document.getElementById('project-description').value = project.description;
        document.getElementById('project-status').value = project.status;
        document.getElementById('project-modal').style.display = 'block';
    }
}

function deleteProject(id) {
    if (confirm('Are you certain you wish to remove this project?')) {
        projects = projects.filter(p => p.id !== id);
        saveData();
        renderProjects();
        updateStats();
        updateAllCharts();
    }
}

function renderProjects() {
    const container = document.getElementById('projects-container');
    container.innerHTML = '';

    if (projects.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); grid-column: 1/-1;">No projects available. Please add a new project to begin.</p>';
        return;
    }

    projects.forEach(project => {
        const projectCard = createProjectCard(project);
        container.appendChild(projectCard);
    });
}

function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';

    const statusClass = `status-${project.status}`;
    const createdDate = new Date(project.createdAt).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    card.innerHTML = `
        <div class="card-header">
            <div>
                <h3 class="card-title">${escapeHtml(project.name)}</h3>
            </div>
            <span class="status-badge ${statusClass}">${project.status}</span>
        </div>
        <p class="card-description">${escapeHtml(project.description)}</p>
        <div class="card-footer">
            <span class="card-date">Created: ${createdDate}</span>
            <div class="card-actions">
                <button class="btn-edit" onclick="editProject(${project.id})">Edit</button>
                <button class="btn-delete" onclick="deleteProject(${project.id})">Delete</button>
            </div>
        </div>
    `;

    return card;
}

// Tab functionality
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Update active button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update active content
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(targetTab + '-tab').classList.add('active');
        });
    });
}

// Stats update
function updateStats() {
    document.getElementById('projects-count').textContent = projects.length;
    document.getElementById('plans-count').textContent = plans.length;
    
    // Update user count
    const userCount = users.length > 0 ? users.length : 1;
    document.getElementById('users-count').textContent = userCount;
    
    // Update total savings
    const totalSavings = savings.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
    document.getElementById('total-savings').textContent = formatCurrency(totalSavings);
}

// Savings management
function saveSavings() {
    const title = document.getElementById('savings-title').value;
    const amount = parseFloat(document.getElementById('savings-amount').value);
    const date = document.getElementById('savings-date').value;
    const category = document.getElementById('savings-category').value;

    if (editingSavingsId !== null) {
        const savingsIndex = savings.findIndex(s => s.id === editingSavingsId);
        if (savingsIndex !== -1) {
            savings[savingsIndex] = {
                ...savings[savingsIndex],
                title,
                amount,
                date,
                category
            };
        }
    } else {
        const newSavings = {
            id: Date.now(),
            title,
            amount,
            date,
            category,
            createdAt: new Date().toISOString()
        };
        savings.push(newSavings);
    }

    saveData();
    renderSavings();
    updateStats();
    updateFinancialDisplay();
    updateFinancialCharts();
    document.getElementById('savings-modal').style.display = 'none';
    document.getElementById('savings-form').reset();
    editingSavingsId = null;
}

function editSavings(id) {
    const saving = savings.find(s => s.id === id);
    if (saving) {
        editingSavingsId = id;
        document.getElementById('savings-modal-title').textContent = 'Edit Savings Entry';
        document.getElementById('savings-title').value = saving.title;
        document.getElementById('savings-amount').value = saving.amount;
        document.getElementById('savings-date').value = saving.date;
        document.getElementById('savings-category').value = saving.category;
        document.getElementById('savings-modal').style.display = 'block';
    }
}

function deleteSavings(id) {
    if (confirm('Are you certain you wish to remove this savings entry?')) {
        savings = savings.filter(s => s.id !== id);
        saveData();
        renderSavings();
        updateStats();
        updateFinancialDisplay();
        updateFinancialCharts();
    }
}

function renderSavings() {
    const container = document.getElementById('savings-container');
    container.innerHTML = '';

    if (savings.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); grid-column: 1/-1;">No savings entries. Please add a new savings entry to begin.</p>';
        return;
    }

    savings.forEach(saving => {
        const card = createSavingsCard(saving);
        container.appendChild(card);
    });
}

function createSavingsCard(saving) {
    const card = document.createElement('div');
    card.className = 'savings-card';

    const dateText = new Date(saving.date).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    card.innerHTML = `
        <h3 class="card-title">${escapeHtml(saving.title)}</h3>
        <div class="savings-amount">${formatCurrency(saving.amount)}</div>
        <p class="card-description">Date: ${dateText}</p>
        <span class="savings-category">${saving.category}</span>
        <div class="card-footer">
            <div class="card-actions">
                <button class="btn-edit" onclick="editSavings(${saving.id})">Edit</button>
                <button class="btn-delete" onclick="deleteSavings(${saving.id})">Delete</button>
            </div>
        </div>
    `;

    return card;
}

// Investment management
function saveInvestment() {
    const name = document.getElementById('investment-name').value;
    const amount = parseFloat(document.getElementById('investment-amount').value);
    const currentValue = parseFloat(document.getElementById('investment-current-value').value);
    const type = document.getElementById('investment-type').value;
    const date = document.getElementById('investment-date').value;

    if (editingInvestmentId !== null) {
        const investmentIndex = investments.findIndex(i => i.id === editingInvestmentId);
        if (investmentIndex !== -1) {
            investments[investmentIndex] = {
                ...investments[investmentIndex],
                name,
                amount,
                currentValue,
                type,
                date
            };
        }
    } else {
        const newInvestment = {
            id: Date.now(),
            name,
            amount,
            currentValue,
            type,
            date,
            createdAt: new Date().toISOString()
        };
        investments.push(newInvestment);
    }

    saveData();
    renderInvestments();
    updateFinancialDisplay();
    updateFinancialCharts();
    document.getElementById('investment-modal').style.display = 'none';
    document.getElementById('investment-form').reset();
    editingInvestmentId = null;
}

function editInvestment(id) {
    const investment = investments.find(i => i.id === id);
    if (investment) {
        editingInvestmentId = id;
        document.getElementById('investment-modal-title').textContent = 'Edit Investment';
        document.getElementById('investment-name').value = investment.name;
        document.getElementById('investment-amount').value = investment.amount;
        document.getElementById('investment-current-value').value = investment.currentValue;
        document.getElementById('investment-type').value = investment.type;
        document.getElementById('investment-date').value = investment.date;
        document.getElementById('investment-modal').style.display = 'block';
    }
}

function deleteInvestment(id) {
    if (confirm('Are you certain you wish to remove this investment?')) {
        investments = investments.filter(i => i.id !== id);
        saveData();
        renderInvestments();
        updateFinancialDisplay();
        updateFinancialCharts();
    }
}

function renderInvestments() {
    const container = document.getElementById('investments-container');
    container.innerHTML = '';

    if (investments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); grid-column: 1/-1;">No investments. Please add a new investment to begin.</p>';
        return;
    }

    investments.forEach(investment => {
        const card = createInvestmentCard(investment);
        container.appendChild(card);
    });
}

function createInvestmentCard(investment) {
    const card = document.createElement('div');
    card.className = 'investment-card';

    const dateText = new Date(investment.date).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    const returnAmount = investment.currentValue - investment.amount;
    const returnPercent = ((returnAmount / investment.amount) * 100).toFixed(2);
    const isPositive = returnAmount >= 0;

    card.innerHTML = `
        <h3 class="card-title">${escapeHtml(investment.name)}</h3>
        <div class="investment-amount">${formatCurrency(investment.currentValue)}</div>
        <p class="card-description">Initial: ${formatCurrency(investment.amount)}</p>
        <p class="card-description">Date Acquired: ${dateText}</p>
        <span class="investment-type">${investment.type}</span>
        <div class="investment-return">
            <div class="return-label">Return:</div>
            <div class="return-value ${isPositive ? 'return-positive' : 'return-negative'}">
                ${isPositive ? '+' : ''}${formatCurrency(returnAmount)} (${isPositive ? '+' : ''}${returnPercent}%)
            </div>
        </div>
        <div class="card-footer">
            <div class="card-actions">
                <button class="btn-edit" onclick="editInvestment(${investment.id})">Edit</button>
                <button class="btn-delete" onclick="deleteInvestment(${investment.id})">Delete</button>
            </div>
        </div>
    `;

    return card;
}

function updateFinancialDisplay() {
    const totalSavings = savings.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
    const totalInvestments = investments.reduce((sum, i) => sum + parseFloat(i.currentValue || 0), 0);
    const totalPortfolio = totalSavings + totalInvestments;

    document.getElementById('total-savings-display').textContent = formatCurrency(totalSavings);
    document.getElementById('total-investments-display').textContent = formatCurrency(totalInvestments);
    document.getElementById('total-portfolio-display').textContent = formatCurrency(totalPortfolio);
}

// Financial charts
function initializeFinancialCharts() {
    const savingsCtx = document.getElementById('savings-chart');
    const investmentCtx = document.getElementById('investment-chart');

    if (savingsCtx) {
        savingsChart = new Chart(savingsCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Total Savings',
                    data: [],
                    borderColor: '#d4af37',
                    backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#cccccc'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#cccccc',
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        },
                        grid: {
                            color: '#333333'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#cccccc'
                        },
                        grid: {
                            color: '#333333'
                        }
                    }
                }
            }
        });
    }

    if (investmentCtx) {
        investmentChart = new Chart(investmentCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#d4af37',
                        '#90ee90',
                        '#ffa500',
                        '#ff6b6b',
                        '#4ecdc4',
                        '#95a5a6'
                    ],
                    borderColor: '#000000',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#cccccc',
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    updateFinancialCharts();
}

function updateFinancialCharts() {
    updateSavingsChart();
    updateInvestmentChart();
}

function updateSavingsChart() {
    if (!savingsChart) return;

    // Sort savings by date
    const sortedSavings = [...savings].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let cumulative = 0;
    const labels = [];
    const data = [];

    sortedSavings.forEach(saving => {
        cumulative += parseFloat(saving.amount || 0);
        const date = new Date(saving.date);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        data.push(cumulative);
    });

    savingsChart.data.labels = labels;
    savingsChart.data.datasets[0].data = data;
    savingsChart.update();
}

function updateInvestmentChart() {
    if (!investmentChart) return;

    const typeCounts = {};
    investments.forEach(investment => {
        typeCounts[investment.type] = (typeCounts[investment.type] || 0) + parseFloat(investment.currentValue || 0);
    });

    const labels = Object.keys(typeCounts);
    const data = Object.values(typeCounts);

    investmentChart.data.labels = labels.map(type => type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' '));
    investmentChart.data.datasets[0].data = data;
    investmentChart.update();
}

// Utility function for currency formatting
function formatCurrency(amount) {
    return '$' + parseFloat(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Data persistence
function saveData() {
    localStorage.setItem('takondwa-plans', JSON.stringify(plans));
    localStorage.setItem('takondwa-projects', JSON.stringify(projects));
    localStorage.setItem('takondwa-savings', JSON.stringify(savings));
    localStorage.setItem('takondwa-investments', JSON.stringify(investments));
    localStorage.setItem('takondwa-users', JSON.stringify(users));
}

function loadData() {
    const savedPlans = localStorage.getItem('takondwa-plans');
    const savedProjects = localStorage.getItem('takondwa-projects');
    const savedSavings = localStorage.getItem('takondwa-savings');
    const savedInvestments = localStorage.getItem('takondwa-investments');
    const savedUsers = localStorage.getItem('takondwa-users');

    if (savedPlans) {
        plans = JSON.parse(savedPlans);
    }

    if (savedProjects) {
        projects = JSON.parse(savedProjects);
    }

    if (savedSavings) {
        savings = JSON.parse(savedSavings);
    }

    if (savedInvestments) {
        investments = JSON.parse(savedInvestments);
    }

    if (savedUsers) {
        users = JSON.parse(savedUsers);
    } else {
        // Initialize with default user
        users = [{ id: 1, name: 'Takondwa', joinedAt: new Date().toISOString() }];
        saveData();
    }
}

// Utility function
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Chart initialization and updates
function initializeCharts() {
    const plansCtx = document.getElementById('plans-chart');
    const projectsCtx = document.getElementById('projects-chart');
    const timelineCtx = document.getElementById('timeline-chart');

    if (plansCtx) {
        plansChart = new Chart(plansCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#d4af37',
                        '#90ee90',
                        '#ffa500',
                        '#ff6b6b'
                    ],
                    borderColor: '#000000',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#cccccc',
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    if (projectsCtx) {
        projectsChart = new Chart(projectsCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#d4af37',
                        '#90ee90',
                        '#ffa500',
                        '#ff6b6b'
                    ],
                    borderColor: '#000000',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#cccccc',
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    if (timelineCtx) {
        timelineChart = new Chart(timelineCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Plans Completed',
                        data: [],
                        borderColor: '#d4af37',
                        backgroundColor: 'rgba(212, 175, 55, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Projects Completed',
                        data: [],
                        borderColor: '#90ee90',
                        backgroundColor: 'rgba(144, 238, 144, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#cccccc',
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#cccccc',
                            stepSize: 1
                        },
                        grid: {
                            color: '#333333'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#cccccc'
                        },
                        grid: {
                            color: '#333333'
                        }
                    }
                }
            }
        });
    }

    updateAllCharts();
}

function updateAllCharts() {
    updatePlansChart();
    updateProjectsChart();
    updateTimelineChart();
    updateProgressBar();
    updateProgressStats();
}

function updatePlansChart() {
    if (!plansChart) return;

    const statusCounts = {
        'pending': 0,
        'in-progress': 0,
        'completed': 0
    };

    plans.forEach(plan => {
        if (statusCounts.hasOwnProperty(plan.status)) {
            statusCounts[plan.status]++;
        }
    });

    plansChart.data.labels = ['Pending', 'In Progress', 'Completed'];
    plansChart.data.datasets[0].data = [
        statusCounts['pending'],
        statusCounts['in-progress'],
        statusCounts['completed']
    ];
    plansChart.update();
}

function updateProjectsChart() {
    if (!projectsChart) return;

    const statusCounts = {
        'planning': 0,
        'development': 0,
        'testing': 0,
        'completed': 0
    };

    projects.forEach(project => {
        if (statusCounts.hasOwnProperty(project.status)) {
            statusCounts[project.status]++;
        }
    });

    projectsChart.data.labels = ['Planning', 'Development', 'Testing', 'Completed'];
    projectsChart.data.datasets[0].data = [
        statusCounts['planning'],
        statusCounts['development'],
        statusCounts['testing'],
        statusCounts['completed']
    ];
    projectsChart.update();
}

function updateTimelineChart() {
    if (!timelineChart) return;

    // Get last 6 months
    const months = [];
    const plansData = [];
    const projectsData = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        months.push(monthName);

        // Count completed plans in this month
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const plansCompleted = plans.filter(plan => {
            if (plan.status !== 'completed') return false;
            const planDate = new Date(plan.createdAt);
            return planDate >= monthStart && planDate <= monthEnd;
        }).length;

        const projectsCompleted = projects.filter(project => {
            if (project.status !== 'completed') return false;
            const projectDate = new Date(project.createdAt);
            return projectDate >= monthStart && projectDate <= monthEnd;
        }).length;

        plansData.push(plansCompleted);
        projectsData.push(projectsCompleted);
    }

    timelineChart.data.labels = months;
    timelineChart.data.datasets[0].data = plansData;
    timelineChart.data.datasets[1].data = projectsData;
    timelineChart.update();
}

function updateProgressBar() {
    const totalItems = plans.length + projects.length;
    if (totalItems === 0) {
        document.getElementById('overall-progress').style.width = '0%';
        document.getElementById('overall-percentage').textContent = '0%';
        return;
    }

    const completedPlans = plans.filter(p => p.status === 'completed').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    const totalCompleted = completedPlans + completedProjects;
    
    const percentage = Math.round((totalCompleted / totalItems) * 100);
    
    document.getElementById('overall-progress').style.width = percentage + '%';
    document.getElementById('overall-percentage').textContent = percentage + '%';
}

function updateProgressStats() {
    const completedPlans = plans.filter(p => p.status === 'completed').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    
    const inProgressPlans = plans.filter(p => p.status === 'in-progress').length;
    const inProgressProjects = projects.filter(p => 
        p.status === 'development' || p.status === 'testing'
    ).length;
    const totalInProgress = inProgressPlans + inProgressProjects;
    
    const pendingPlans = plans.filter(p => p.status === 'pending').length;
    const pendingProjects = projects.filter(p => p.status === 'planning').length;
    const totalPending = pendingPlans + pendingProjects;

    document.getElementById('completed-plans').textContent = completedPlans;
    document.getElementById('completed-projects').textContent = completedProjects;
    document.getElementById('in-progress-items').textContent = totalInProgress;
    document.getElementById('pending-items').textContent = totalPending;
}

// Make functions globally available for onclick handlers
window.editPlan = editPlan;
window.deletePlan = deletePlan;
window.editProject = editProject;
window.deleteProject = deleteProject;
window.editSavings = editSavings;
window.deleteSavings = deleteSavings;
window.editInvestment = editInvestment;
window.deleteInvestment = deleteInvestment;

