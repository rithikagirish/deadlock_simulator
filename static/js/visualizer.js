// Resource Allocation Graph Visualization

function drawResourceAllocationGraph(safeSequence = [], deadlockedProcesses = []) {
    const canvas = document.getElementById('ragCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Get current matrices
    const allocation = getMatrixFromInputs('allocation');
    const maximum = getMatrixFromInputs('maximum');

    // Calculate need
    const need = [];
    for (let i = 0; i < numProcesses; i++) {
        const row = [];
        for (let j = 0; j < numResources; j++) {
            row.push(maximum[i][j] - allocation[i][j]);
        }
        need.push(row);
    }

    // Layout parameters
    const processRadius = 30;
    const resourceWidth = 40;
    const resourceHeight = 40;

    // Calculate positions
    const processPositions = [];
    const resourcePositions = [];

    // Position processes in bottom half
    const processY = height * 0.7;
    const processSpacing = (width - 100) / (numProcesses + 1);

    for (let i = 0; i < numProcesses; i++) {
        processPositions.push({
            x: 50 + (i + 1) * processSpacing,
            y: processY
        });
    }

    // Position resources in top half
    const resourceY = height * 0.3;
    const resourceSpacing = (width - 100) / (numResources + 1);

    for (let j = 0; j < numResources; j++) {
        resourcePositions.push({
            x: 50 + (j + 1) * resourceSpacing,
            y: resourceY
        });
    }

    // Draw allocation edges (resource -> process) - solid green
    for (let i = 0; i < numProcesses; i++) {
        for (let j = 0; j < numResources; j++) {
            if (allocation[i][j] > 0) {
                const fromX = resourcePositions[j].x;
                const fromY = resourcePositions[j].y + resourceHeight / 2;
                const toX = processPositions[i].x;
                const toY = processPositions[i].y - processRadius;

                // Draw arrow
                drawArrow(ctx, fromX, fromY, toX, toY, '#10b981', false);

                // Draw weight
                const midX = (fromX + toX) / 2;
                const midY = (fromY + toY) / 2;
                ctx.fillStyle = '#10b981';
                ctx.font = 'bold 12px monospace';
                ctx.fillText(allocation[i][j].toString(), midX - 10, midY - 5);
            }
        }
    }

    // Draw request edges (process -> resource) - dashed red
    for (let i = 0; i < numProcesses; i++) {
        for (let j = 0; j < numResources; j++) {
            if (need[i][j] > 0) {
                const fromX = processPositions[i].x;
                const fromY = processPositions[i].y - processRadius;
                const toX = resourcePositions[j].x;
                const toY = resourcePositions[j].y + resourceHeight / 2;

                // Draw dashed arrow
                drawArrow(ctx, fromX, fromY, toX, toY, '#ef4444', true);

                // Draw weight
                const midX = (fromX + toX) / 2;
                const midY = (fromY + toY) / 2;
                ctx.fillStyle = '#ef4444';
                ctx.font = 'bold 12px monospace';
                ctx.fillText(need[i][j].toString(), midX + 10, midY - 5);
            }
        }
    }

    // Draw resource nodes (squares)
    for (let j = 0; j < numResources; j++) {
        const pos = resourcePositions[j];

        // Draw square
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(
            pos.x - resourceWidth / 2,
            pos.y - resourceHeight / 2,
            resourceWidth,
            resourceHeight
        );

        // Draw border
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 3;
        ctx.strokeRect(
            pos.x - resourceWidth / 2,
            pos.y - resourceHeight / 2,
            resourceWidth,
            resourceHeight
        );

        // Draw label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`R${j}`, pos.x, pos.y);
    }

    // Draw process nodes (circles)
    for (let i = 0; i < numProcesses; i++) {
        const pos = processPositions[i];

        // Determine color
        let fillColor = '#8b5cf6'; // Default purple
        let strokeColor = '#5b21b6';

        if (deadlockedProcesses.includes(i)) {
            fillColor = '#dc2626'; // Red for deadlocked
            strokeColor = '#991b1b';
        } else if (safeSequence.includes(i)) {
            fillColor = '#10b981'; // Green for safe
            strokeColor = '#047857';
        }

        // Draw circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, processRadius, 0, 2 * Math.PI);
        ctx.fillStyle = fillColor;
        ctx.fill();

        // Draw border
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`P${i}`, pos.x, pos.y);
    }

    // Reset text alignment
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
}

function drawArrow(ctx, fromX, fromY, toX, toY, color, dashed = false) {
    const headLength = 10;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    // Draw line
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    if (dashed) {
        ctx.setLineDash([5, 5]);
    } else {
        ctx.setLineDash([]);
    }

    ctx.stroke();

    // Draw arrowhead
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
        toX - headLength * Math.cos(angle - Math.PI / 6),
        toY - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
        toX - headLength * Math.cos(angle + Math.PI / 6),
        toY - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.lineTo(toX, toY);
    ctx.fillStyle = color;
    ctx.fill();

    // Reset
    ctx.setLineDash([]);
}