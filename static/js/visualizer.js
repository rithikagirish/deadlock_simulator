/**
 * DeadlockOS — RAG Visualizer
 * Fixed: canvas coordinate system uses element dimensions, not attribute px values.
 * Fixed: DPI-aware rendering via devicePixelRatio.
 */

function drawResourceAllocationGraph(safeSequence = [], deadlockedProcesses = []) {
    const canvas = document.getElementById('ragCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // Match logical size to CSS size
    const cssW = canvas.offsetWidth  || 800;
    const cssH = canvas.offsetHeight || 420;

    canvas.width  = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.scale(dpr, dpr);

    const W = cssW;
    const H = cssH;

    // Background
    ctx.fillStyle = '#0a0e14';
    ctx.fillRect(0, 0, W, H);

    // Draw subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    if (numProcesses === 0 || numResources === 0) return;

    const allocation = getMatrixFromInputs('allocation');
    const maximum    = getMatrixFromInputs('maximum');

    // Calculate need
    const need = [];
    for (let i = 0; i < numProcesses; i++) {
        const row = [];
        for (let j = 0; j < numResources; j++) {
            row.push(Math.max(0, maximum[i][j] - allocation[i][j]));
        }
        need.push(row);
    }

    const pRadius  = Math.max(22, Math.min(32, Math.floor(W / (numProcesses * 3 + 4))));
    const rSize    = Math.max(28, Math.min(40, Math.floor(W / (numResources * 4 + 4))));
    const half     = rSize / 2;

    // Positions
    const processPositions  = [];
    const resourcePositions = [];

    const pY = H * 0.72;
    const rY = H * 0.28;

    const pSpacing = (W - 80) / (numProcesses + 1);
    for (let i = 0; i < numProcesses; i++) {
        processPositions.push({ x: 40 + (i + 1) * pSpacing, y: pY });
    }

    const rSpacing = (W - 80) / (numResources + 1);
    for (let j = 0; j < numResources; j++) {
        resourcePositions.push({ x: 40 + (j + 1) * rSpacing, y: rY });
    }

    // ── Allocation edges (Resource → Process) ────────────
    for (let i = 0; i < numProcesses; i++) {
        for (let j = 0; j < numResources; j++) {
            if (allocation[i][j] > 0) {
                const fx = resourcePositions[j].x;
                const fy = resourcePositions[j].y + half;
                const tx = processPositions[i].x;
                const ty = processPositions[i].y - pRadius;

                drawArrow(ctx, fx, fy, tx, ty, '#22c55e', false);

                const mx = (fx + tx) / 2;
                const my = (fy + ty) / 2;
                drawLabel(ctx, `${allocation[i][j]}`, mx - 12, my - 5, '#22c55e');
            }
        }
    }

    // ── Request edges (Process → Resource) ───────────────
    for (let i = 0; i < numProcesses; i++) {
        for (let j = 0; j < numResources; j++) {
            if (need[i][j] > 0) {
                const fx = processPositions[i].x;
                const fy = processPositions[i].y - pRadius;
                const tx = resourcePositions[j].x;
                const ty = resourcePositions[j].y + half;

                drawArrow(ctx, fx, fy, tx, ty, '#ef4444', true);

                const mx = (fx + tx) / 2;
                const my = (fy + ty) / 2;
                drawLabel(ctx, `${need[i][j]}`, mx + 8, my - 5, '#ef4444');
            }
        }
    }

    // ── Resource nodes (rectangles) ──────────────────────
    for (let j = 0; j < numResources; j++) {
        const { x, y } = resourcePositions[j];

        // Glow
        const grd = ctx.createRadialGradient(x, y, 0, x, y, rSize);
        grd.addColorStop(0,   'rgba(59,130,246,0.25)');
        grd.addColorStop(1,   'rgba(59,130,246,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(x - rSize, y - rSize, rSize * 2, rSize * 2);

        // Box
        roundRect(ctx, x - half, y - half, rSize, rSize, 6);
        ctx.fillStyle = 'rgba(59,130,246,0.18)';
        ctx.fill();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth   = 2;
        ctx.stroke();

        // Label
        ctx.fillStyle    = '#93c5fd';
        ctx.font         = `bold ${Math.max(11, rSize * 0.38)}px 'JetBrains Mono', monospace`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`R${j}`, x, y);
    }

    // ── Process nodes (circles) ───────────────────────────
    for (let i = 0; i < numProcesses; i++) {
        const { x, y } = processPositions[i];

        let fill   = '#8b5cf6';
        let stroke = '#7c3aed';
        let glow   = 'rgba(139,92,246,0.3)';

        if (deadlockedProcesses.includes(i)) {
            fill   = '#ef4444'; stroke = '#dc2626'; glow = 'rgba(239,68,68,0.4)';
        } else if (safeSequence.includes(i)) {
            fill   = '#22c55e'; stroke = '#16a34a'; glow = 'rgba(34,197,94,0.4)';
        }

        // Glow halo
        const grd2 = ctx.createRadialGradient(x, y, 0, x, y, pRadius + 12);
        grd2.addColorStop(0, glow);
        grd2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(x, y, pRadius + 12, 0, 2 * Math.PI);
        ctx.fillStyle = grd2;
        ctx.fill();

        // Circle
        ctx.beginPath();
        ctx.arc(x, y, pRadius, 0, 2 * Math.PI);
        ctx.fillStyle   = fill + '33'; // translucent fill
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth   = 2.5;
        ctx.stroke();

        // Inner fill
        ctx.beginPath();
        ctx.arc(x, y, pRadius - 3, 0, 2 * Math.PI);
        ctx.fillStyle = fill + '55';
        ctx.fill();

        // Label
        ctx.fillStyle    = '#ffffff';
        ctx.font         = `bold ${Math.max(11, pRadius * 0.52)}px 'JetBrains Mono', monospace`;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`P${i}`, x, y);

        // Safe sequence index badge
        const seqIdx = safeSequence.indexOf(i);
        if (seqIdx >= 0) {
            ctx.beginPath();
            ctx.arc(x + pRadius * 0.7, y - pRadius * 0.7, 9, 0, 2 * Math.PI);
            ctx.fillStyle = '#22c55e';
            ctx.fill();
            ctx.fillStyle    = '#fff';
            ctx.font         = 'bold 9px Inter, sans-serif';
            ctx.textAlign    = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(seqIdx + 1, x + pRadius * 0.7, y - pRadius * 0.7);
        }
    }

    // Reset
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.setLineDash([]);
}

// ── Arrow helper ──────────────────────────────────────────
function drawArrow(ctx, fx, fy, tx, ty, color, dashed = false) {
    const headLen = 10;
    const angle   = Math.atan2(ty - fy, tx - fx);

    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = color;
    ctx.lineWidth   = dashed ? 1.5 : 2;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - headLen * Math.cos(angle - Math.PI / 6), ty - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tx - headLen * Math.cos(angle + Math.PI / 6), ty - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

// ── Label helper ──────────────────────────────────────────
function drawLabel(ctx, text, x, y, color) {
    ctx.fillStyle    = color;
    ctx.font         = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
}

// ── RoundRect helper ──────────────────────────────────────
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r,  y + h);
    ctx.quadraticCurveTo(x,     y + h, x, y + h - r);
    ctx.lineTo(x,      y + r);
    ctx.quadraticCurveTo(x,     y,     x + r, y);
    ctx.closePath();
}