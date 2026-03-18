/**
 * DeadlockOS — Main Application Logic
 * Fixes:
 *   1. Tab switching using page IDs, not conflicting element IDs
 *   2. Stats counter updates
 *   3. Loading states & status updates
 *   4. Proper results rendering
 */

// ── Global State ───────────────────────────────────────
let currentResults = null;
let numProcesses   = 3;
let numResources   = 3;
let lastAlgorithm  = null;

// ── Init ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    initializeMatrices();
    setupEventListeners();
    updateStats();
});

function setupEventListeners() {
    document.getElementById('numProcesses').addEventListener('change', (e) => {
        numProcesses = clamp(parseInt(e.target.value) || 3, 1, 10);
        e.target.value = numProcesses;
        initializeMatrices();
        updateStats();
    });

    document.getElementById('numResources').addEventListener('change', (e) => {
        numResources = clamp(parseInt(e.target.value) || 3, 1, 10);
        e.target.value = numResources;
        initializeMatrices();
        updateStats();
    });
}

function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

function adjustValue(id, delta) {
    const input = document.getElementById(id);
    let val = (parseInt(input.value) || 0) + delta;
    val = clamp(val, 1, 10);
    input.value = val;
    input.dispatchEvent(new Event('change'));
}

// ── Tab Switching ──────────────────────────────────────
function switchTab(name) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const navEl = document.getElementById(`nav${capitalize(name)}`);
    if (navEl) navEl.classList.add('active');

    // Update pages
    document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(`page-${name}`);
    if (page) page.classList.add('active');

    // Update topbar titles
    const titles = {
        input:   ['System Configuration',  'Configure processes, resources and run simulations'],
        results: ['Analysis Results',       'View safe sequences, deadlock info and execution logs']
    };
    document.getElementById('pageTitle').textContent    = titles[name][0];
    document.getElementById('pageSubtitle').textContent = titles[name][1];
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Matrix Generation ──────────────────────────────────
function initializeMatrices() {
    generateMatrixTable('allocationMatrix', 'allocation');
    generateMatrixTable('maximumMatrix',    'maximum');
    generateVectorInputs();
    hideError();
    currentResults = null;
    updateStats();
}

function generateMatrixTable(containerId, matrixName) {
    const container = document.getElementById(containerId);
    let html = '<table><thead><tr><th class="proc-col">Process</th>';

    for (let j = 0; j < numResources; j++) {
        html += `<th>R${j}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < numProcesses; i++) {
        html += `<tr><td><span class="proc-label">P${i}</span></td>`;
        for (let j = 0; j < numResources; j++) {
            html += `<td><input type="number" id="${matrixName}_${i}_${j}" min="0" value="0" /></td>`;
        }
        html += '</tr>';
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

function generateVectorInputs() {
    const container = document.getElementById('availableVector');
    let html = '';

    for (let j = 0; j < numResources; j++) {
        html += `
            <div class="vector-item">
                <label>R${j}</label>
                <input type="number" id="available_${j}" min="0" value="0" />
            </div>
        `;
    }

    container.innerHTML = html;
}

// ── Data Extraction ─────────────────────────────────────
function getMatrixFromInputs(matrixName) {
    const matrix = [];
    for (let i = 0; i < numProcesses; i++) {
        const row = [];
        for (let j = 0; j < numResources; j++) {
            const el = document.getElementById(`${matrixName}_${i}_${j}`);
            row.push(el ? (parseInt(el.value) || 0) : 0);
        }
        matrix.push(row);
    }
    return matrix;
}

function getVectorFromInputs(vectorName) {
    const vector = [];
    for (let j = 0; j < numResources; j++) {
        const el = document.getElementById(`${vectorName}_${j}`);
        vector.push(el ? (parseInt(el.value) || 0) : 0);
    }
    return vector;
}

// ── Error Handling ─────────────────────────────────────
function showError(message) {
    const banner = document.getElementById('errorDisplay');
    const text   = document.getElementById('errorText');
    if (text)   text.textContent = message;
    if (banner) { banner.style.display = 'flex'; banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
}

function hideError() {
    const banner = document.getElementById('errorDisplay');
    if (banner) banner.style.display = 'none';
}

// ── Status Pill ─────────────────────────────────────────
function setStatus(state, label) {
    const pill = document.getElementById('statusPill');
    if (!pill) return;
    const dotClass = { idle: 'idle-dot', safe: 'safe-status', danger: 'danger-status', running: 'running-dot' }[state] || 'idle-dot';
    pill.innerHTML = `<span class="status-dot ${dotClass}"></span><span>${label}</span>`;
}

// ── Loading ─────────────────────────────────────────────
function showLoading() {
    const el = document.getElementById('loadingOverlay');
    if (el) el.style.display = 'flex';
    setStatus('running', 'Running…');
}

function hideLoading() {
    const el = document.getElementById('loadingOverlay');
    if (el) el.style.display = 'none';
}

// ── Stats ────────────────────────────────────────────────
function updateStats() {
    const sp = document.getElementById('statProcesses');
    const sr = document.getElementById('statResources');
    const sc = document.getElementById('statCells');
    if (sp) sp.textContent = numProcesses;
    if (sr) sr.textContent = numResources;
    if (sc) sc.textContent = numProcesses * numResources;
}

// ── Load Example ────────────────────────────────────────
function loadExample() {
    numProcesses = 5;
    numResources = 3;
    document.getElementById('numProcesses').value = 5;
    document.getElementById('numResources').value = 3;
    initializeMatrices();

    const alloc = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]];
    const maxim = [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]];
    const avail = [3, 3, 2];

    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 3; j++) {
            document.getElementById(`allocation_${i}_${j}`).value = alloc[i][j];
            document.getElementById(`maximum_${i}_${j}`).value   = maxim[i][j];
        }
    }
    for (let j = 0; j < 3; j++) {
        document.getElementById(`available_${j}`).value = avail[j];
    }

    hideError();
    updateStats();
}

// ── Banker's Algorithm ──────────────────────────────────
async function runBankers() {
    hideError();
    showLoading();

    const allocation = getMatrixFromInputs('allocation');
    const maximum    = getMatrixFromInputs('maximum');
    const available  = getVectorFromInputs('available');

    try {
        const response = await fetch('/api/run-bankers', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ numProcesses, numResources, allocation, maximum, available })
        });

        const data = await response.json();
        hideLoading();

        if (!response.ok) {
            showError(data.error || 'An error occurred while running the algorithm');
            setStatus('idle', 'Error');
            return;
        }
        if (!data.result) { showError('Invalid response from server'); return; }

        currentResults = data.result;
        lastAlgorithm  = 'bankers';
        displayResults(data.result, 'bankers');

        // Enable results nav
        const navRes = document.getElementById('navResults');
        if (navRes) navRes.disabled = false;
        switchTab('results');

        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) exportBtn.style.display = 'flex';

        setStatus(data.result.is_safe ? 'safe' : 'danger',
                  data.result.is_safe ? 'Safe State' : 'Unsafe State');

        // Update badge
        const badge = document.getElementById('resultBadge');
        if (badge) { badge.style.display = 'inline'; badge.textContent = data.result.is_safe ? '✓' : '✗'; }

    } catch (err) {
        hideLoading();
        showError('Network error: ' + err.message);
        setStatus('idle', 'Error');
    }
}

// ── Deadlock Detection ──────────────────────────────────
async function detectDeadlock() {
    hideError();
    showLoading();

    const allocation = getMatrixFromInputs('allocation');
    const maximum    = getMatrixFromInputs('maximum');
    const available  = getVectorFromInputs('available');

    try {
        const response = await fetch('/api/detect-deadlock', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ allocation, maximum, available })
        });

        const data = await response.json();
        hideLoading();

        if (!response.ok) {
            showError(data.error || 'An error occurred while detecting deadlock');
            setStatus('idle', 'Error');
            return;
        }
        if (!data.result) { showError('Invalid response from server'); return; }

        currentResults = data.result;
        lastAlgorithm  = 'deadlock';
        displayResults(data.result, 'deadlock');

        const navRes = document.getElementById('navResults');
        if (navRes) navRes.disabled = false;
        switchTab('results');

        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) exportBtn.style.display = 'flex';

        setStatus(data.result.has_deadlock ? 'danger' : 'safe',
                  data.result.has_deadlock ? 'Deadlock Detected' : 'No Deadlock');

        const badge = document.getElementById('resultBadge');
        if (badge) { badge.style.display = 'inline'; badge.textContent = data.result.has_deadlock ? '⚠' : '✓'; }

    } catch (err) {
        hideLoading();
        showError('Network error: ' + err.message);
        setStatus('idle', 'Error');
    }
}

// ── Results Display ─────────────────────────────────────
function displayResults(result, algorithmType) {
    if (!result) { showError('No results to display'); return; }

    displayStateCard(result, algorithmType);
    displaySummary(result, algorithmType);

    if (result.need && Array.isArray(result.need)) {
        displayNeedMatrix(result.need);
    }

    if (result.execution_steps && Array.isArray(result.execution_steps)) {
        displayExecutionSteps(result.execution_steps);
    }

    const safeSeq   = result.safe_sequence       || [];
    const deadlocked = result.deadlocked_processes || [];

    if (algorithmType === 'bankers') {
        drawResourceAllocationGraph(safeSeq, []);
    } else {
        drawResourceAllocationGraph([], deadlocked);
    }
}

// ── State Card ──────────────────────────────────────────
function displayStateCard(result, algorithmType) {
    const card = document.getElementById('stateCard');
    if (!card) return;

    const isSafe = algorithmType === 'bankers' ? result.is_safe : !result.has_deadlock;
    card.className = `state-card ${isSafe ? 'state-safe-card' : 'state-unsafe-card'}`;

    let inner = `<div class="state-headline ${isSafe ? 'safe-headline' : 'unsafe-headline'}">
        ${isSafe ? '✓ System is in Safe State' : '✗ System is Unsafe'}
    </div>`;

    if (algorithmType === 'bankers') {
        inner += `<div class="state-subtext">Banker's Algorithm completed — ${isSafe ? 'a valid safe sequence was found.' : 'no safe sequence exists.'}</div>`;
    } else {
        inner += `<div class="state-subtext">Deadlock Detection completed — ${!result.has_deadlock ? 'no circular wait detected.' : result.deadlocked_processes.length + ' process(es) are deadlocked.'}</div>`;
    }

    if (isSafe && result.safe_sequence && result.safe_sequence.length > 0) {
        inner += '<div class="sequence-row">';
        result.safe_sequence.forEach((p, idx) => {
            inner += `<span class="seq-badge safe-badge">P${p}</span>`;
            if (idx < result.safe_sequence.length - 1) inner += '<span class="arrow-sep">→</span>';
        });
        inner += '</div>';
    }

    if (!isSafe && result.deadlocked_processes && result.deadlocked_processes.length > 0) {
        inner += '<div class="sequence-row">';
        result.deadlocked_processes.forEach(p => {
            inner += `<span class="seq-badge dead-badge">P${p}</span>`;
        });
        inner += '</div>';
    }

    card.innerHTML = inner;
}

// ── Summary Panel ───────────────────────────────────────
function displaySummary(result, algorithmType) {
    const container = document.getElementById('summaryContent');
    if (!container) return;

    const isSafe = algorithmType === 'bankers' ? result.is_safe : !result.has_deadlock;
    const steps  = (result.execution_steps || []).length;

    let rows = [];

    rows.push(['Algorithm', algorithmType === 'bankers' ? "Banker's Algorithm" : 'Deadlock Detection']);
    rows.push(['Processes',  numProcesses]);
    rows.push(['Resources',  numResources]);
    rows.push(['Status',     isSafe ? '<span class="summary-val green">Safe ✓</span>' : '<span class="summary-val red">Unsafe ✗</span>']);

    if (algorithmType === 'bankers') {
        rows.push(['Safe Sequence Length', result.safe_sequence ? result.safe_sequence.length : 0]);
    } else {
        rows.push(['Deadlocked Processes', result.deadlocked_processes ? result.deadlocked_processes.length : 0]);
    }

    rows.push(['Execution Steps', steps]);
    rows.push(['Final Work Vector', result.final_work ? `[${result.final_work.join(', ')}]` : 'N/A']);

    container.innerHTML = rows.map(([k, v]) => `
        <div class="summary-row">
            <span class="summary-key">${k}</span>
            <span class="summary-val">${v}</span>
        </div>
    `).join('');

    const stepBadge = document.getElementById('stepCount');
    if (stepBadge) stepBadge.textContent = `${steps} steps`;
}

// ── Need Matrix (read-only) ─────────────────────────────
function displayNeedMatrix(need) {
    const container = document.getElementById('needMatrix');
    if (!container) return;
    if (!need || !Array.isArray(need) || need.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); font-size:13px;">Need matrix not available.</p>';
        return;
    }

    let html = '<table class="readonly-matrix"><thead><tr><th class="proc-col">Process</th>';
    for (let j = 0; j < numResources; j++) html += `<th>R${j}</th>`;
    html += '</tr></thead><tbody>';

    for (let i = 0; i < need.length; i++) {
        html += `<tr><td><span class="proc-label">P${i}</span></td>`;
        if (need[i] && Array.isArray(need[i])) {
            need[i].forEach(v => { html += `<td>${v}</td>`; });
        }
        html += '</tr>';
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

// ── Execution Steps ─────────────────────────────────────
function displayExecutionSteps(steps) {
    const container = document.getElementById('executionSteps');
    if (!container) return;

    if (!steps || steps.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">No execution steps available.</p>';
        return;
    }

    const html = steps.map(step => {
        const stepNum  = step.step !== undefined ? step.step : '?';
        const title    = step.description || 'Processing';
        const action   = step.action || '';

        let vectors = '';
        if (step.need_vector && Array.isArray(step.need_vector)) {
            vectors += `<span class="vec-chip purple">Need[P${step.process}]: [${step.need_vector.join(', ')}]</span>`;
        }
        if (step.allocation_vector && Array.isArray(step.allocation_vector)) {
            vectors += `<span class="vec-chip green">Alloc[P${step.process}]: [${step.allocation_vector.join(', ')}]</span>`;
        }
        // work_before / work_after preferred over work
        const workArr = step.work_after || step.work;
        if (workArr && Array.isArray(workArr)) {
            vectors += `<span class="vec-chip blue">Work: [${workArr.join(', ')}]</span>`;
        }
        if (step.finish && Array.isArray(step.finish)) {
            vectors += `<span class="vec-chip yellow">Finish: [${step.finish.map(f => f ? 'T' : 'F').join(', ')}]</span>`;
        }

        return `
        <div class="exec-step">
            <div class="step-num">${stepNum}</div>
            <div class="step-content">
                <div class="step-title">${sanitize(title)}</div>
                ${action ? `<div class="step-desc">${sanitize(action)}</div>` : ''}
                ${vectors ? `<div class="step-vectors">${vectors}</div>` : ''}
            </div>
        </div>`;
    }).join('');

    container.innerHTML = html;
}

function sanitize(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Reset ────────────────────────────────────────────────
function resetInputs() {
    numProcesses = 3;
    numResources = 3;
    document.getElementById('numProcesses').value = 3;
    document.getElementById('numResources').value = 3;
    initializeMatrices();
    currentResults = null;
    lastAlgorithm  = null;

    const navRes = document.getElementById('navResults');
    if (navRes) navRes.disabled = true;

    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) exportBtn.style.display = 'none';

    const badge = document.getElementById('resultBadge');
    if (badge) badge.style.display = 'none';

    setStatus('idle', 'Idle');
    switchTab('input');
}

// ── Export ───────────────────────────────────────────────
function exportResults() {
    if (!currentResults) {
        showError('No results to export. Run an algorithm first.');
        return;
    }

    const exportData = {
        meta: {
            algorithm:  lastAlgorithm,
            timestamp:  new Date().toISOString(),
            appVersion: '2.0'
        },
        systemConfiguration: { processes: numProcesses, resources: numResources },
        matrices: {
            allocation: getMatrixFromInputs('allocation'),
            maximum:    getMatrixFromInputs('maximum'),
            available:  getVectorFromInputs('available'),
            need:       currentResults.need
        },
        results: currentResults
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `deadlock_sim_${lastAlgorithm}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}