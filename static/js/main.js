// Global state
let currentResults = null;
let numProcesses = 3;
let numResources = 3;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeMatrices();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('numProcesses').addEventListener('change', (e) => {
        numProcesses = parseInt(e.target.value);
        initializeMatrices();
    });

    document.getElementById('numResources').addEventListener('change', (e) => {
        numResources = parseInt(e.target.value);
        initializeMatrices();
    });

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
}

function initializeMatrices() {
    generateMatrixTable('allocationMatrix', 'allocation');
    generateMatrixTable('maximumMatrix', 'maximum');
    generateVectorInputs();
    hideError();
    currentResults = null;
}

function generateMatrixTable(containerId, matrixName) {
    const container = document.getElementById(containerId);
    let html = '<div class="matrix-table"><table><thead><tr><th>Process</th>';

    for (let j = 0; j < numResources; j++) {
        html += `<th>R${j}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < numProcesses; i++) {
        html += `<tr><td><strong>P${i}</strong></td>`;
        for (let j = 0; j < numResources; j++) {
            html += `<td><input type="number" id="${matrixName}_${i}_${j}" min="0" value="0" /></td>`;
        }
        html += '</tr>';
    }

    html += '</tbody></table></div>';
    container.innerHTML = html;
}

function generateVectorInputs() {
    const container = document.getElementById('availableVector');
    let html = '<div class="vector-container">';

    for (let j = 0; j < numResources; j++) {
        html += `
            <div class="vector-item">
                <label>R${j}</label>
                <input type="number" id="available_${j}" min="0" value="0" />
            </div>
        `;
    }

    html += '</div>';
    container.innerHTML = html;
}

function getMatrixFromInputs(matrixName) {
    const matrix = [];
    for (let i = 0; i < numProcesses; i++) {
        const row = [];
        for (let j = 0; j < numResources; j++) {
            const value = parseInt(document.getElementById(`${matrixName}_${i}_${j}`).value) || 0;
            row.push(value);
        }
        matrix.push(row);
    }
    return matrix;
}

function getVectorFromInputs(vectorName) {
    const vector = [];
    for (let j = 0; j < numResources; j++) {
        const value = parseInt(document.getElementById(`${vectorName}_${j}`).value) || 0;
        vector.push(value);
    }
    return vector;
}

function showError(message) {
    const errorBox = document.getElementById('errorDisplay');
    errorBox.innerHTML = `<p>${message}</p>`;
    errorBox.style.display = 'flex';
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
    document.getElementById('errorDisplay').style.display = 'none';
}

function loadExample() {
    numProcesses = 5;
    numResources = 3;

    document.getElementById('numProcesses').value = 5;
    document.getElementById('numResources').value = 3;

    initializeMatrices();

    // Set allocation values
    const allocationValues = [
        [0, 1, 0],
        [2, 0, 0],
        [3, 0, 2],
        [2, 1, 1],
        [0, 0, 2]
    ];

    // Set maximum values
    const maximumValues = [
        [7, 5, 3],
        [3, 2, 2],
        [9, 0, 2],
        [2, 2, 2],
        [4, 3, 3]
    ];

    // Set available values
    const availableValues = [3, 3, 2];

    // Populate inputs
    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 3; j++) {
            document.getElementById(`allocation_${i}_${j}`).value = allocationValues[i][j];
            document.getElementById(`maximum_${i}_${j}`).value = maximumValues[i][j];
        }
    }

    for (let j = 0; j < 3; j++) {
        document.getElementById(`available_${j}`).value = availableValues[j];
    }

    hideError();
}

async function runBankers() {
    hideError();

    const allocation = getMatrixFromInputs('allocation');
    const maximum = getMatrixFromInputs('maximum');
    const available = getVectorFromInputs('available');

    try {
        const response = await fetch('/api/run-bankers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                numProcesses: numProcesses,
                numResources: numResources,
                allocation: allocation,
                maximum: maximum,
                available: available
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.error || 'An error occurred while running the algorithm');
            return;
        }

        if (!data.result) {
            showError('Invalid response from server');
            return;
        }

        currentResults = data.result;
        displayResults(data.result, 'bankers');

        // Enable and switch to results tab
        document.getElementById('resultsTab').disabled = false;
        switchTab('results');

    } catch (error) {
        console.error('Error:', error);
        showError('An error occurred: ' + error.message);
    }
}

async function detectDeadlock() {
    hideError();

    const allocation = getMatrixFromInputs('allocation');
    const maximum = getMatrixFromInputs('maximum');
    const available = getVectorFromInputs('available');

    try {
        const response = await fetch('/api/detect-deadlock', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                allocation: allocation,
                maximum: maximum,
                available: available
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.error || 'An error occurred while detecting deadlock');
            return;
        }

        if (!data.result) {
            showError('Invalid response from server');
            return;
        }

        currentResults = data.result;
        displayResults(data.result, 'deadlock');

        // Enable and switch to results tab
        document.getElementById('resultsTab').disabled = false;
        switchTab('results');

    } catch (error) {
        console.error('Error:', error);
        showError('An error occurred: ' + error.message);
    }
}

function displayResults(result, algorithmType) {
    if (!result) {
        showError('No results to display');
        return;
    }

    // Display state indicator
    displayStateIndicator(result, algorithmType);

    // Display need matrix
    if (result.need && Array.isArray(result.need)) {
        displayNeedMatrix(result.need);
    }

    // Display execution steps
    if (result.execution_steps && Array.isArray(result.execution_steps)) {
        displayExecutionSteps(result.execution_steps);
    }

    // Draw RAG
    const safeSeq = result.safe_sequence || [];
    const deadlocked = result.deadlocked_processes || [];
    
    if (algorithmType === 'bankers') {
        drawResourceAllocationGraph(safeSeq, deadlocked);
    } else {
        drawResourceAllocationGraph([], deadlocked);
    }
}

function displayStateIndicator(result, algorithmType) {
    const container = document.getElementById('stateIndicator');
    if (!container) return;

    const isSafe = algorithmType === 'bankers' ? result.is_safe : !result.has_deadlock;

    let html = `<div class="${isSafe ? 'state-safe' : 'state-unsafe'}">`;
    html += `<h2>${isSafe ? '✓ SYSTEM IS SAFE' : '✗ SYSTEM IS UNSAFE'}</h2>`;

    if (isSafe && result.safe_sequence && Array.isArray(result.safe_sequence) && result.safe_sequence.length > 0) {
        html += '<h3>Safe Sequence Found:</h3>';
        html += '<div class="safe-sequence">';
        result.safe_sequence.forEach((p, idx) => {
            html += `<span class="process-badge">P${p}</span>`;
            if (idx < result.safe_sequence.length - 1) {
                html += '<span style="font-size: 1.5rem;">→</span>';
            }
        });
        html += '</div>';
    }

    if (!isSafe && result.deadlocked_processes && Array.isArray(result.deadlocked_processes) && result.deadlocked_processes.length > 0) {
        html += '<h3>Deadlocked Processes:</h3>';
        html += '<div class="safe-sequence">';
        result.deadlocked_processes.forEach(p => {
            html += `<span class="deadlock-badge">P${p}</span>`;
        });
        html += '</div>';
        html += '<p style="margin-top: 20px; color: #fecaca;">These processes are in a circular wait state and cannot proceed.</p>';
    }

    html += '</div>';
    container.innerHTML = html;
}

function displayNeedMatrix(need) {
    const container = document.getElementById('needMatrix');
    if (!container || !need || !Array.isArray(need) || need.length === 0) {
        if (container) {
            container.innerHTML = '<p style="color: #94a3b8;">Need matrix not available.</p>';
        }
        return;
    }

    let html = '<div class="matrix-table"><table><thead><tr><th>Process</th>';

    for (let j = 0; j < numResources; j++) {
        html += `<th>R${j}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < need.length; i++) {
        html += `<tr><td><strong>P${i}</strong></td>`;
        if (need[i] && Array.isArray(need[i])) {
            for (let j = 0; j < need[i].length; j++) {
                html += `<td>${need[i][j]}</td>`;
            }
        }
        html += '</tr>';
    }

    html += '</tbody></table></div>';
    container.innerHTML = html;
}

function displayExecutionSteps(steps) {
    const container = document.getElementById('executionSteps');
    let html = '';

    if (!steps || steps.length === 0) {
        html = '<p style="color: #94a3b8;">No execution steps available.</p>';
        container.innerHTML = html;
        return;
    }

    steps.forEach(step => {
        html += '<div class="execution-step">';
        html += `<div class="step-header">Step ${step.step || 0}: ${step.description || 'Processing'}</div>`;
        html += `<div class="step-action">${step.action || ''}</div>`;
        
        if (step.need_vector && Array.isArray(step.need_vector)) {
            html += `<div class="step-details">`;
            html += `<span class="highlight-purple">Need[P${step.process}]: [${step.need_vector.join(', ')}]</span>`;
            html += `</div>`;
        }

        if (step.allocation_vector && Array.isArray(step.allocation_vector)) {
            html += `<div class="step-details">`;
            html += `<span class="highlight-green">Allocation[P${step.process}]: [${step.allocation_vector.join(', ')}]</span>`;
            html += `</div>`;
        }

        html += `<div class="step-details">`;
        
        if (step.work && Array.isArray(step.work)) {
            html += `<span class="highlight-green">Work: [${step.work.join(', ')}]</span>`;
        }
        
        if (step.finish && Array.isArray(step.finish)) {
            html += `<span class="highlight-yellow">Finish: [${step.finish.map(f => f ? 'T' : 'F').join(', ')}]</span>`;
        }
        
        html += `</div>`;

        html += '</div>';
    });

    container.innerHTML = html;
}

function resetInputs() {
    initializeMatrices();
    currentResults = null;
    document.getElementById('resultsTab').disabled = true;
    switchTab('input');
}

function exportResults() {
    if (!currentResults) {
        alert('No results to export');
        return;
    }

    const exportData = {
        systemConfiguration: {
            processes: numProcesses,
            resources: numResources
        },
        matrices: {
            allocation: getMatrixFromInputs('allocation'),
            maximum: getMatrixFromInputs('maximum'),
            available: getVectorFromInputs('available'),
            need: currentResults.need
        },
        results: currentResults,
        timestamp: new Date().toISOString()
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `deadlock_simulation_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
}