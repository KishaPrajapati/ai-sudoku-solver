/**
 * ============================================================================
 * AI Sudoku Solver - Full Interactive Dashboard Engine
 * ============================================================================
 */

(function () {
    "use strict";

    // -------------------------------------------------------------------------
    // 1. STATE MANAGEMENT
    // -------------------------------------------------------------------------
    const state = {
        board: createEmptyGrid(),
        initialBoard: createEmptyGrid(),
        solutionBoard: createEmptyGrid(),
        notes: createEmptyNotesGrid(),
        history: [],
        redoHistory: [],
        
        selectedCell: { row: 0, col: 0 },
        isNotesMode: false,
        isAutoCheck: true,
        isHighlight: true,
        isSoundEnabled: true,
        
        currentDifficulty: 'easy',
        solveMode: 'instant', // 'instant' | 'step'
        animationSpeed: 65, // slider 1-100 -> delay ms

        isSolving: false,
        isPaused: false,
        isTimerRunning: false,
        timerSeconds: 0,
        timerInterval: null,
        oneMinutePromptTriggered: false,

        metrics: {
            steps: 0,
            backtracks: 0,
            progress: 0
        },

        stats: loadStoredStats()
    };

    function createEmptyGrid() {
        return Array.from({ length: 9 }, () => Array(9).fill(0));
    }

    function createEmptyNotesGrid() {
        return Array.from({ length: 9 }, () =>
            Array.from({ length: 9 }, () => new Set())
        );
    }

    function loadStoredStats() {
        try {
            const data = localStorage.getItem("ai_sudoku_stats");
            return data ? JSON.parse(data) : {
                gamesPlayed: 0,
                puzzlesSolved: 0,
                bestTimeSeconds: null,
                hintsUsed: 0
            };
        } catch (e) {
            return { gamesPlayed: 0, puzzlesSolved: 0, bestTimeSeconds: null, hintsUsed: 0 };
        }
    }

    function saveStats() {
        try {
            localStorage.setItem("ai_sudoku_stats", JSON.stringify(state.stats));
            updateStatsModalUI();
        } catch (e) {}
    }

    // -------------------------------------------------------------------------
    // 2. DOM ELEMENTS
    // -------------------------------------------------------------------------
    const dom = {
        // Board & Cells
        board: document.getElementById("board"),
        mainBoardCard: document.getElementById("mainBoardCard"),
        boardContainer: document.getElementById("boardContainer"),
        cells: document.querySelectorAll(".sudoku-cell"),

        // Header controls
        themeToggle: document.getElementById("themeToggle"),
        timerDisplay: document.getElementById("timerDisplay"),
        pauseTimerBtn: document.getElementById("pauseTimerBtn"),
        pauseBtnText: document.getElementById("pauseBtnText"),
        pauseBtnIcon: document.getElementById("pauseBtnIcon"),
        menuToggleBtn: document.getElementById("menuToggleBtn"),
        sidebar: document.getElementById("sidebar"),
        sidebarCloseBtn: document.getElementById("sidebarCloseBtn"),
        sidebarOverlay: document.getElementById("sidebarOverlay"),

        // Toolbar
        autoCheckToggle: document.getElementById("autoCheckToggle"),
        highlightToggle: document.getElementById("highlightToggle"),
        customBoardBtn: document.getElementById("customBoardBtn"),
        notesModeBtn: document.getElementById("notesModeBtn"),
        clearCellBtn: document.getElementById("clearCellBtn"),

        // Numpad
        numpadBtns: document.querySelectorAll(".numpad-btn[data-number]"),
        numpadErase: document.getElementById("numpadErase"),
        numpadNotesToggle: document.getElementById("numpadNotesToggle"),

        // Action buttons
        solveBtn: document.getElementById("solveBtn"),
        hintBtn: document.getElementById("hintBtn"),
        undoBtn: document.getElementById("undoBtn"),
        redoBtn: document.getElementById("redoBtn"),
        resetBtn: document.getElementById("resetBtn"),

        // Metrics
        statTimeDisplay: document.getElementById("statTimeDisplay"),
        statStepsDisplay: document.getElementById("statStepsDisplay"),
        statBacktracksDisplay: document.getElementById("statBacktracksDisplay"),
        statProgressDisplay: document.getElementById("statProgressDisplay"),
        stepsStatusText: document.getElementById("stepsStatusText"),
        timelineBar: document.getElementById("timelineBar"),
        timelineNodes: document.querySelectorAll(".timeline-nodes .node"),

        // AI Card
        aiStatusBadge: document.getElementById("aiStatusBadge"),
        aiStatusBadgeText: document.getElementById("aiStatusBadgeText"),
        aiHeroMessage: document.getElementById("aiHeroMessage"),
        robotImg: document.getElementById("robotImg"),
        diffPills: document.querySelectorAll(".diff-pill"),
        modeCardInstant: document.getElementById("modeCardInstant"),
        modeCardStep: document.getElementById("modeCardStep"),
        speedSlider: document.getElementById("speedSlider"),
        soundToggle: document.getElementById("soundToggle"),

        // Toast & Modals
        toast: document.getElementById("toast"),
        aiPromptModal: document.getElementById("aiPromptModal"),
        aiSolveYesBtn: document.getElementById("aiSolveYesBtn"),
        aiSolveNoBtn: document.getElementById("aiSolveNoBtn"),
        confettiCanvas: document.getElementById("confettiCanvas")
    };

    // -------------------------------------------------------------------------
    // 3. SOUND SYNTHESIZER (Web Audio API)
    // -------------------------------------------------------------------------
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                audioCtx = new AudioContext();
            }
        }
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playTone(freq, type = "sine", duration = 0.1, gainVal = 0.08) {
        if (!state.isSoundEnabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);

            gain.gain.setValueAtTime(gainVal, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) {}
    }

    function playSound(name, digit = 1) {
        if (!state.isSoundEnabled) return;
        switch (name) {
            case "place":
                const frequencies = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33];
                const f = frequencies[(digit - 1) % 9] || 440;
                playTone(f, "sine", 0.12, 0.09);
                break;
            case "erase":
                playTone(220, "triangle", 0.08, 0.06);
                break;
            case "note":
                playTone(750 + digit * 40, "sine", 0.06, 0.03);
                break;
            case "error":
                playTone(140, "sawtooth", 0.22, 0.12);
                break;
            case "click":
                playTone(600, "sine", 0.04, 0.04);
                break;
            case "hint":
                playTone(523.25, "sine", 0.1, 0.08);
                setTimeout(() => playTone(659.25, "sine", 0.15, 0.08), 80);
                break;
            case "victory":
                playVictoryChime();
                break;
        }
    }

    function playVictoryChime() {
        if (!state.isSoundEnabled) return;
        const notes = [
            { f: 523.25, d: 0.15 },
            { f: 659.25, d: 0.15 },
            { f: 783.99, d: 0.15 },
            { f: 1046.50, d: 0.35 }
        ];
        notes.forEach((n, idx) => {
            setTimeout(() => playTone(n.f, "sine", n.d, 0.12), idx * 120);
        });
    }

    // -------------------------------------------------------------------------
    // 4. PRESET EXAMPLE PUZZLES
    // -------------------------------------------------------------------------
    const puzzlePresets = {
        easy: [
            {
                name: "Classic Easy #1",
                puzzle: [
                    [5, 3, 0, 0, 7, 0, 0, 0, 0],
                    [6, 0, 0, 1, 9, 5, 0, 0, 0],
                    [0, 9, 8, 0, 0, 0, 0, 6, 0],
                    [8, 0, 0, 0, 6, 0, 0, 0, 3],
                    [4, 0, 0, 8, 0, 3, 0, 0, 1],
                    [7, 0, 0, 0, 2, 0, 0, 0, 6],
                    [0, 6, 0, 0, 0, 0, 2, 8, 0],
                    [0, 0, 0, 4, 1, 9, 0, 0, 5],
                    [0, 0, 0, 0, 8, 0, 0, 7, 9]
                ]
            },
            {
                name: "Warmup Easy #2",
                puzzle: [
                    [0, 0, 0, 2, 6, 0, 7, 0, 1],
                    [6, 8, 0, 0, 7, 0, 0, 9, 0],
                    [1, 9, 0, 0, 0, 4, 5, 0, 0],
                    [8, 2, 0, 1, 0, 0, 0, 4, 0],
                    [0, 0, 4, 6, 0, 2, 9, 0, 0],
                    [0, 5, 0, 0, 0, 3, 0, 2, 8],
                    [0, 0, 9, 3, 0, 0, 0, 7, 4],
                    [0, 4, 0, 0, 5, 0, 0, 3, 6],
                    [7, 0, 3, 0, 1, 8, 0, 0, 0]
                ]
            }
        ],
        medium: [
            {
                name: "Balanced Medium #1",
                puzzle: [
                    [0, 2, 0, 6, 0, 8, 0, 0, 0],
                    [5, 8, 0, 0, 0, 9, 7, 0, 0],
                    [0, 0, 0, 0, 4, 0, 0, 0, 0],
                    [3, 7, 0, 0, 0, 0, 5, 0, 0],
                    [6, 0, 0, 0, 0, 0, 0, 0, 4],
                    [0, 0, 8, 0, 0, 0, 0, 1, 3],
                    [0, 0, 0, 0, 2, 0, 0, 0, 0],
                    [0, 0, 9, 8, 0, 0, 0, 3, 6],
                    [0, 0, 0, 3, 0, 6, 0, 9, 0]
                ]
            },
            {
                name: "Challenger Medium #2",
                puzzle: [
                    [1, 0, 0, 4, 8, 9, 0, 0, 6],
                    [7, 3, 0, 0, 0, 0, 0, 4, 0],
                    [0, 0, 0, 0, 0, 1, 2, 9, 5],
                    [0, 0, 7, 1, 2, 0, 6, 0, 0],
                    [5, 0, 0, 7, 0, 3, 0, 0, 8],
                    [0, 0, 6, 0, 9, 5, 7, 0, 0],
                    [9, 1, 4, 6, 0, 0, 0, 0, 0],
                    [0, 2, 0, 0, 0, 0, 0, 3, 7],
                    [8, 0, 0, 5, 1, 2, 0, 0, 4]
                ]
            }
        ],
        hard: [
            {
                name: "Tactical Hard #1",
                puzzle: [
                    [0, 0, 0, 6, 0, 0, 4, 0, 0],
                    [7, 0, 0, 0, 0, 3, 6, 0, 0],
                    [0, 0, 0, 0, 9, 1, 0, 8, 0],
                    [0, 0, 0, 0, 0, 0, 0, 0, 0],
                    [0, 5, 0, 1, 8, 0, 0, 0, 3],
                    [0, 0, 0, 3, 0, 6, 0, 4, 5],
                    [0, 4, 0, 2, 0, 0, 0, 6, 0],
                    [9, 0, 3, 0, 0, 0, 0, 0, 0],
                    [0, 2, 0, 0, 0, 0, 1, 0, 0]
                ]
            },
            {
                name: "Masterclass Hard #2",
                puzzle: [
                    [0, 0, 0, 0, 0, 0, 0, 1, 2],
                    [0, 0, 0, 0, 3, 5, 0, 0, 0],
                    [0, 0, 0, 6, 0, 0, 0, 7, 0],
                    [7, 0, 0, 0, 0, 0, 3, 0, 0],
                    [0, 0, 0, 4, 0, 8, 0, 0, 0],
                    [0, 0, 2, 0, 0, 0, 0, 0, 9],
                    [0, 8, 0, 0, 0, 2, 0, 0, 0],
                    [0, 0, 0, 5, 4, 0, 0, 0, 0],
                    [3, 9, 0, 0, 0, 0, 0, 0, 0]
                ]
            }
        ],
        expert: [
            {
                name: "Diabolical Expert #1",
                puzzle: [
                    [0, 0, 0, 0, 0, 0, 0, 0, 0],
                    [0, 0, 0, 0, 0, 3, 0, 8, 5],
                    [0, 0, 1, 0, 2, 0, 0, 0, 0],
                    [0, 0, 0, 5, 0, 7, 0, 0, 0],
                    [0, 0, 4, 0, 0, 0, 1, 0, 0],
                    [0, 9, 0, 0, 0, 0, 0, 0, 0],
                    [5, 0, 0, 0, 0, 0, 0, 7, 3],
                    [0, 0, 2, 0, 1, 0, 0, 0, 0],
                    [0, 0, 0, 0, 4, 0, 0, 0, 9]
                ]
            },
            {
                name: "AI Test Expert #2",
                puzzle: [
                    [8, 0, 0, 0, 0, 0, 0, 0, 0],
                    [0, 0, 3, 6, 0, 0, 0, 0, 0],
                    [0, 7, 0, 0, 9, 0, 2, 0, 0],
                    [0, 5, 0, 0, 0, 7, 0, 0, 0],
                    [0, 0, 0, 0, 4, 5, 7, 0, 0],
                    [0, 0, 0, 1, 0, 0, 0, 3, 0],
                    [0, 0, 1, 0, 0, 0, 0, 6, 8],
                    [0, 0, 8, 5, 0, 0, 0, 1, 0],
                    [0, 9, 0, 0, 0, 0, 4, 0, 0]
                ]
            }
        ]
    };

    // -------------------------------------------------------------------------
    // 5. SUDOKU SOLVER & VALIDATOR ENGINE
    // -------------------------------------------------------------------------
    function isValidPlacement(grid, row, col, num) {
        for (let i = 0; i < 9; i++) {
            if (i !== col && grid[row][i] === num) return false;
            if (i !== row && grid[i][col] === num) return false;
        }
        const bRow = Math.floor(row / 3) * 3;
        const bCol = Math.floor(col / 3) * 3;
        for (let r = bRow; r < bRow + 3; r++) {
            for (let c = bCol; c < bCol + 3; c++) {
                if ((r !== row || c !== col) && grid[r][c] === num) return false;
            }
        }
        return true;
    }

    function solveGridCopy(grid) {
        const boardCopy = grid.map(row => [...row]);
        function solve(b) {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (b[r][c] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            if (isValidPlacement(b, r, c, num)) {
                                b[r][c] = num;
                                if (solve(b)) return true;
                                b[r][c] = 0;
                            }
                        }
                        return false;
                    }
                }
            }
            return true;
        }
        const success = solve(boardCopy);
        return { success, solution: boardCopy };
    }

    // -------------------------------------------------------------------------
    // 6. PUZZLE GENERATOR
    // -------------------------------------------------------------------------
    function generateSudoku(clueCount = 34) {
        const grid = createEmptyGrid();
        
        for (let i = 0; i < 9; i += 3) {
            const nums = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
            let idx = 0;
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    grid[i + r][i + c] = nums[idx++];
                }
            }
        }

        const { solution } = solveGridCopy(grid);
        const puzzle = solution.map(row => [...row]);

        const cellsToRemove = 81 - clueCount;
        const positions = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                positions.push({ r, c });
            }
        }
        shuffleArray(positions);

        for (let i = 0; i < cellsToRemove && i < positions.length; i++) {
            const { r, c } = positions[i];
            puzzle[r][c] = 0;
        }

        return puzzle;
    }

    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // -------------------------------------------------------------------------
    // 7. BOARD RENDERING & UI SYNC
    // -------------------------------------------------------------------------
    function renderBoard() {
        const { row: selRow, col: selCol } = state.selectedCell;
        const selectedVal = state.board[selRow] ? state.board[selRow][selCol] : 0;

        let totalFilled = 0;

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cellElem = document.getElementById(`cell-${r}-${c}`);
                if (!cellElem) continue;

                const val = state.board[r][c];
                const isInitial = state.initialBoard[r][c] !== 0;
                const isSelected = r === selRow && c === selCol;
                const valueSpan = cellElem.querySelector(".cell-value");
                const notesContainer = cellElem.querySelector(".cell-notes");

                // Reset classes
                cellElem.className = "sudoku-cell";

                if (val !== 0) {
                    totalFilled++;
                    valueSpan.innerText = val;
                    cellElem.classList.remove("empty-dot");
                    if (notesContainer) notesContainer.style.display = "none";

                    if (isInitial) {
                        cellElem.classList.add("given-cell");
                    } else {
                        cellElem.classList.add("user-placed");
                    }
                } else {
                    valueSpan.innerText = "";
                    cellElem.classList.add("empty-dot");

                    if (notesContainer) {
                        notesContainer.style.display = "grid";
                        const noteSet = state.notes[r][c];
                        for (let n = 1; n <= 9; n++) {
                            const noteSpan = notesContainer.querySelector(`.note[data-num='${n}']`);
                            if (noteSpan) {
                                noteSpan.innerText = noteSet.has(n) ? n : "";
                            }
                        }
                    }
                }

                // Selection & Highlights
                if (isSelected) {
                    cellElem.classList.add("selected");
                } else if (state.isHighlight) {
                    const isSameRow = r === selRow;
                    const isSameCol = c === selCol;
                    const isSameBox = Math.floor(r / 3) === Math.floor(selRow / 3) && Math.floor(c / 3) === Math.floor(selCol / 3);

                    if (isSameRow || isSameCol || isSameBox) {
                        cellElem.classList.add("highlighted-crosshair");
                    }
                    if (selectedVal !== 0 && val === selectedVal) {
                        cellElem.classList.add("highlighted-match");
                    }
                }

                // Auto-check conflicts
                if (state.isAutoCheck && val !== 0 && !isValidPlacement(state.board, r, c, val)) {
                    cellElem.classList.add("error-cell");
                }
            }
        }

        // Update progress metric
        const progressPct = Math.round((totalFilled / 81) * 100);
        state.metrics.progress = progressPct;
        if (dom.statProgressDisplay) {
            dom.statProgressDisplay.innerText = `${progressPct}%`;
        }

        updateUndoRedoButtonState();
        checkBoardCompletion();
    }

    function checkBoardCompletion() {
        let isFull = true;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (state.board[r][c] === 0) {
                    isFull = false;
                    break;
                }
            }
            if (!isFull) break;
        }

        if (isFull) {
            let allValid = true;
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (!isValidPlacement(state.board, r, c, state.board[r][c])) {
                        allValid = false;
                        break;
                    }
                }
                if (!allValid) break;
            }

            if (allValid && state.isTimerRunning) {
                stopTimer();
                playSound("victory");
                triggerConfetti();
                showToast("🎉 Spectacular! Sudoku Completed Successfully!", "success");

                state.stats.puzzlesSolved++;
                if (!state.stats.bestTimeSeconds || state.timerSeconds < state.stats.bestTimeSeconds) {
                    state.stats.bestTimeSeconds = state.timerSeconds;
                }
                saveStats();
            }
        }
    }

    // -------------------------------------------------------------------------
    // 8. CELL INPUT & NOTES MANAGEMENT
    // -------------------------------------------------------------------------
    function selectCell(row, col) {
        if (state.isPaused || state.isSolving) return;
        if (row < 0 || row > 8 || col < 0 || col > 8) return;
        state.selectedCell = { row, col };
        renderBoard();
    }

    function setCellValue(row, col, value) {
        if (state.isPaused || state.isSolving) return;

        // Cannot overwrite initial given cells
        if (state.initialBoard[row][col] !== 0) {
            playSound("error");
            showToast("Cannot modify initial puzzle numbers", "info");
            return;
        }

        const prevVal = state.board[row][col];
        const prevNotes = new Set(state.notes[row][col]);

        if (state.isNotesMode && value !== 0) {
            const notesSet = state.notes[row][col];
            if (notesSet.has(value)) {
                notesSet.delete(value);
            } else {
                notesSet.add(value);
            }
            playSound("note", value);

            pushHistory({
                type: "notes",
                row,
                col,
                prevVal,
                newVal: prevVal,
                prevNotes,
                newNotes: new Set(notesSet)
            });

            renderBoard();
            return;
        }

        if (prevVal === value) return;

        startTimer();

        state.board[row][col] = value;
        state.notes[row][col].clear();

        if (value !== 0) {
            playSound("place", value);
            const cellElem = document.getElementById(`cell-${row}-${col}`);
            if (cellElem) {
                cellElem.classList.add("pop-in");
                setTimeout(() => cellElem.classList.remove("pop-in"), 250);
            }
        } else {
            playSound("erase");
        }

        pushHistory({
            type: "value",
            row,
            col,
            prevVal,
            newVal: value,
            prevNotes,
            newNotes: new Set()
        });

        renderBoard();
    }

    function eraseCurrentCell() {
        if (state.isPaused || state.isSolving) return;
        const { row, col } = state.selectedCell;
        setCellValue(row, col, 0);
    }

    // -------------------------------------------------------------------------
    // 9. UNDO / REDO SYSTEM
    // -------------------------------------------------------------------------
    function pushHistory(action) {
        state.history.push(action);
        state.redoHistory = [];
        updateUndoRedoButtonState();
    }

    function undo() {
        if (state.isPaused || state.isSolving || state.history.length === 0) return;
        const lastAction = state.history.pop();
        state.redoHistory.push(lastAction);

        const { row, col, prevVal, prevNotes } = lastAction;
        state.board[row][col] = prevVal;
        state.notes[row][col] = new Set(prevNotes);

        playSound("click");
        renderBoard();
    }

    function redo() {
        if (state.isPaused || state.isSolving || state.redoHistory.length === 0) return;
        const action = state.redoHistory.pop();
        state.history.push(action);

        const { row, col, newVal, newNotes } = action;
        state.board[row][col] = newVal;
        state.notes[row][col] = new Set(newNotes);

        playSound("click");
        renderBoard();
    }

    function updateUndoRedoButtonState() {
        if (dom.undoBtn) dom.undoBtn.disabled = state.history.length === 0 || state.isSolving || state.isPaused;
        if (dom.redoBtn) dom.redoBtn.disabled = state.redoHistory.length === 0 || state.isSolving || state.isPaused;
    }

    // -------------------------------------------------------------------------
    // 10. TIMER & PAUSE SYSTEM
    // -------------------------------------------------------------------------
    function formatTime(totalSeconds) {
        const hrs = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function formatShortTime(totalSeconds) {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function updateTimerUI() {
        if (dom.timerDisplay) {
            dom.timerDisplay.innerText = formatTime(state.timerSeconds);
        }
        if (dom.statTimeDisplay) {
            dom.statTimeDisplay.innerText = formatShortTime(state.timerSeconds);
        }
    }

    function startTimer() {
        if (state.isPaused) return;
        if (state.isTimerRunning) return;
        state.isTimerRunning = true;
        clearInterval(state.timerInterval);

        state.timerInterval = setInterval(() => {
            state.timerSeconds++;
            updateTimerUI();

            if (state.timerSeconds >= 60 && !state.oneMinutePromptTriggered) {
                state.oneMinutePromptTriggered = true;
                pauseGame(true);
                if (dom.aiPromptModal) dom.aiPromptModal.classList.add("active");
            }
        }, 1000);
    }

    function pauseGame(silent = false) {
        if (state.isPaused) return;
        state.isPaused = true;
        state.isTimerRunning = false;
        clearInterval(state.timerInterval);

        // Update button UI to Resume
        if (dom.pauseBtnText) dom.pauseBtnText.innerText = "Resume";
        if (dom.pauseTimerBtn) dom.pauseTimerBtn.classList.add("is-resuming");
        if (dom.pauseBtnIcon) {
            dom.pauseBtnIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
        }

        // Add blur to board card
        if (dom.mainBoardCard) dom.mainBoardCard.classList.add("game-paused");

        // Update AI badge
        if (dom.aiStatusBadge) {
            dom.aiStatusBadge.className = "ai-status-badge paused";
            if (dom.aiStatusBadgeText) dom.aiStatusBadgeText.innerText = "Paused";
        }

        updateUndoRedoButtonState();

        if (!silent) {
            playSound("click");
            showToast("⏸️ Game Paused", "info");
        }
    }

    function resumeGame() {
        if (!state.isPaused) return;
        state.isPaused = false;

        // Remove blur from board card
        if (dom.mainBoardCard) dom.mainBoardCard.classList.remove("game-paused");

        // Update button UI back to Pause
        if (dom.pauseBtnText) dom.pauseBtnText.innerText = "Pause";
        if (dom.pauseTimerBtn) dom.pauseTimerBtn.classList.remove("is-resuming");
        if (dom.pauseBtnIcon) {
            dom.pauseBtnIcon.innerHTML = `
                <rect x="6" y="4" width="4" height="16" rx="1.5"></rect>
                <rect x="14" y="4" width="4" height="16" rx="1.5"></rect>
            `;
        }

        // Restore AI status badge
        if (dom.aiStatusBadge) {
            dom.aiStatusBadge.className = "ai-status-badge ready";
            if (dom.aiStatusBadgeText) dom.aiStatusBadgeText.innerText = "Ready";
        }

        updateUndoRedoButtonState();
        playSound("click");
        startTimer();
        showToast("▶️ Game Resumed", "success");
    }

    function togglePause() {
        if (state.isPaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }

    function stopTimer() {
        state.isTimerRunning = false;
        clearInterval(state.timerInterval);
    }

    function resetTimer() {
        stopTimer();
        state.timerSeconds = 0;
        state.oneMinutePromptTriggered = false;
        updateTimerUI();
    }

    // -------------------------------------------------------------------------
    // 11. AI SOLVER IMPLEMENTATION
    // -------------------------------------------------------------------------
    async function solveSudoku() {
        if (state.isPaused || state.isSolving) return;

        let filledCount = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const val = state.board[r][c];
                if (val !== 0) {
                    filledCount++;
                    if (!isValidPlacement(state.board, r, c, val)) {
                        playSound("error");
                        showToast("❌ Please fix duplicate conflicting numbers before solving!", "error");
                        return;
                    }
                }
            }
        }

        if (filledCount === 0) {
            playSound("error");
            showToast("❌ Please enter at least a few numbers to solve!", "info");
            return;
        }

        // If initial clues were empty (Custom input mode), lock currently entered numbers as the puzzle's given clues
        let initialClueCount = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (state.initialBoard[r][c] !== 0) initialClueCount++;
            }
        }
        if (initialClueCount === 0) {
            state.initialBoard = state.board.map(row => [...row]);
        }

        const solutionResult = solveGridCopy(state.board);
        if (!solutionResult.success) {
            playSound("error");
            showToast("❌ No valid solution exists for this configuration.", "error");
            return;
        }

        state.solutionBoard = solutionResult.solution;

        if (state.solveMode === "instant") {
            await runInstantSolve(state.solutionBoard);
        } else {
            await runStepByStepVisualizer();
        }
    }

    async function runInstantSolve(solution) {
        state.isSolving = true;
        setAIStatus("solving", "AI is computing the optimal solution...");
        playSound("click");

        const emptyCells = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (state.board[r][c] === 0) {
                    emptyCells.push({ r, c, val: solution[r][c] });
                }
            }
        }

        let delay = 0;
        let stepCount = 0;

        emptyCells.forEach(({ r, c, val }, index) => {
            setTimeout(() => {
                state.board[r][c] = val;
                state.notes[r][c].clear();
                stepCount++;

                const cellElem = document.getElementById(`cell-${r}-${c}`);
                if (cellElem) {
                    cellElem.classList.add("ai-placed", "pop-in");
                    const valSpan = cellElem.querySelector(".cell-value");
                    if (valSpan) valSpan.innerText = val;
                    cellElem.classList.remove("empty-dot");
                }

                state.metrics.steps = stepCount;
                if (dom.statStepsDisplay) dom.statStepsDisplay.innerText = stepCount;

                playSound("place", val);
                updateTimelineProgress((index + 1) / emptyCells.length);

                if (index === emptyCells.length - 1) {
                    finishSolving();
                }
            }, delay);

            delay += Math.max(15, 80 - Math.floor(state.animationSpeed * 0.7));
        });

        if (emptyCells.length === 0) {
            finishSolving();
        }
    }

    async function runStepByStepVisualizer() {
        state.isSolving = true;
        setAIStatus("solving", "AI is exploring candidate branches with backtracking...");
        if (dom.stepsStatusText) dom.stepsStatusText.innerText = "Exploring recursive search tree...";

        state.metrics.steps = 0;
        state.metrics.backtracks = 0;

        const boardWorking = state.board.map(row => [...row]);

        function* solveGenerator(grid) {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (grid[r][c] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            yield { type: "try", r, c, num };
                            if (isValidPlacement(grid, r, c, num)) {
                                grid[r][c] = num;
                                yield { type: "placed", r, c, num };
                                if (yield* solveGenerator(grid)) {
                                    return true;
                                }
                                grid[r][c] = 0;
                                yield { type: "backtrack", r, c };
                            }
                        }
                        return false;
                    }
                }
            }
            return true;
        }

        const solverGen = solveGenerator(boardWorking);

        function step() {
            if (!state.isSolving) return;

            const speedFactor = (101 - state.animationSpeed) / 100;
            const delayMs = Math.max(4, Math.floor(speedFactor * 180));

            const next = solverGen.next();
            if (!next.done) {
                const action = next.value;

                if (action.type === "try") {
                    state.metrics.steps++;
                    highlightActiveSolvingCell(action.r, action.c, action.num);
                    playSound("note", action.num);
                } else if (action.type === "placed") {
                    state.board[action.r][action.c] = action.num;
                    renderBoardCell(action.r, action.c, action.num, "ai-placed");
                    playSound("place", action.num);
                } else if (action.type === "backtrack") {
                    state.metrics.backtracks++;
                    state.board[action.r][action.c] = 0;
                    renderBoardCell(action.r, action.c, 0);
                    playSound("erase");
                }

                if (dom.statStepsDisplay) dom.statStepsDisplay.innerText = state.metrics.steps;
                if (dom.statBacktracksDisplay) dom.statBacktracksDisplay.innerText = state.metrics.backtracks;

                setTimeout(step, delayMs);
            } else {
                finishSolving();
            }
        }

        step();
    }

    function highlightActiveSolvingCell(r, c, candidate) {
        document.querySelectorAll(".ai-solving-active").forEach(el => el.classList.remove("ai-solving-active"));
        const cell = document.getElementById(`cell-${r}-${c}`);
        if (cell) {
            cell.classList.add("ai-solving-active");
            const valSpan = cell.querySelector(".cell-value");
            if (valSpan && state.board[r][c] === 0) valSpan.innerText = candidate;
        }
    }

    function renderBoardCell(r, c, val, className = "") {
        const cell = document.getElementById(`cell-${r}-${c}`);
        if (!cell) return;
        cell.classList.remove("ai-solving-active", "empty-dot");
        const valSpan = cell.querySelector(".cell-value");

        if (val !== 0) {
            if (valSpan) valSpan.innerText = val;
            if (className) cell.classList.add(className);
        } else {
            if (valSpan) valSpan.innerText = "";
            cell.classList.add("empty-dot");
            cell.classList.remove("ai-placed");
        }
    }

    function updateTimelineProgress(ratio) {
        const pct = Math.min(100, Math.round(ratio * 100));
        if (dom.timelineBar) dom.timelineBar.style.width = `${pct}%`;

        const activeNodeIndex = Math.floor(ratio * (dom.timelineNodes.length - 1));
        dom.timelineNodes.forEach((node, idx) => {
            if (idx <= activeNodeIndex) {
                node.classList.add("active");
            } else {
                node.classList.remove("active");
            }
        });
    }

    function finishSolving() {
        state.isSolving = false;
        document.querySelectorAll(".ai-solving-active").forEach(el => el.classList.remove("ai-solving-active"));
        setAIStatus("ready", "Sudoku Solved! AI finished in record time ✨");
        if (dom.stepsStatusText) dom.stepsStatusText.innerText = "Solution completed successfully!";
        updateTimelineProgress(1);

        stopTimer();
        playSound("victory");
        triggerConfetti();
        renderBoard();
        showToast("✨ AI Solution Completed!", "success");
    }

    function setAIStatus(status, message) {
        if (dom.aiStatusBadge) {
            dom.aiStatusBadge.className = `ai-status-badge ${status}`;
            if (dom.aiStatusBadgeText) {
                dom.aiStatusBadgeText.innerText = status.charAt(0).toUpperCase() + status.slice(1);
            }
        }
        if (dom.aiHeroMessage && message) {
            dom.aiHeroMessage.innerText = message;
        }
    }

    // -------------------------------------------------------------------------
    // 12. HINT SYSTEM
    // -------------------------------------------------------------------------
    function giveHint() {
        if (state.isPaused || state.isSolving) return;

        const { success, solution } = solveGridCopy(state.board);
        if (!success) {
            showToast("❌ Unable to provide hint for invalid configuration", "error");
            return;
        }

        let hintCell = null;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (state.board[r][c] === 0 || state.board[r][c] !== solution[r][c]) {
                    hintCell = { r, c, val: solution[r][c] };
                    break;
                }
            }
            if (hintCell) break;
        }

        if (!hintCell) {
            showToast("Puzzle is already completed!", "info");
            return;
        }

        state.stats.hintsUsed++;
        saveStats();

        selectCell(hintCell.r, hintCell.c);
        setCellValue(hintCell.r, hintCell.c, hintCell.val);
        playSound("hint");
        showToast(`💡 Hint: Row ${hintCell.r + 1}, Col ${hintCell.c + 1} is ${hintCell.val}`, "info");
    }

    // -------------------------------------------------------------------------
    // 13. PUZZLE LOADING & RESET
    // -------------------------------------------------------------------------
    function loadPuzzle(grid, difficulty = "easy") {
        if (state.isPaused) resumeGame();
        state.isSolving = false;
        state.board = grid.map(row => [...row]);
        state.initialBoard = grid.map(row => [...row]);
        state.notes = createEmptyNotesGrid();
        state.history = [];
        state.redoHistory = [];
        state.currentDifficulty = difficulty;

        state.metrics.steps = 0;
        state.metrics.backtracks = 0;
        if (dom.statStepsDisplay) dom.statStepsDisplay.innerText = "0";
        if (dom.statBacktracksDisplay) dom.statBacktracksDisplay.innerText = "0";
        updateTimelineProgress(0);

        state.stats.gamesPlayed++;
        saveStats();

        dom.diffPills.forEach(pill => {
            pill.classList.toggle("active", pill.dataset.difficulty === difficulty);
        });

        resetTimer();
        startTimer();
        selectCell(0, 0);
        renderBoard();
        setAIStatus("ready", "Enter a puzzle and click Solve to let AI work its magic ✨");
        showToast(`Loaded ${difficulty.toUpperCase()} Puzzle`, "success");
    }

    function resetBoard() {
        if (state.isPaused || state.isSolving) return;
        state.board = state.initialBoard.map(row => [...row]);
        state.notes = createEmptyNotesGrid();
        state.history = [];
        state.redoHistory = [];
        resetTimer();
        startTimer();
        renderBoard();
        playSound("erase");
        showToast("Board Reset", "info");
    }

    function startCustomInputMode() {
        if (state.isPaused) resumeGame();
        state.isSolving = false;
        state.board = createEmptyGrid();
        state.initialBoard = createEmptyGrid();
        state.notes = createEmptyNotesGrid();
        state.history = [];
        state.redoHistory = [];
        state.currentDifficulty = "custom";

        state.metrics.steps = 0;
        state.metrics.backtracks = 0;
        if (dom.statStepsDisplay) dom.statStepsDisplay.innerText = "0";
        if (dom.statBacktracksDisplay) dom.statBacktracksDisplay.innerText = "0";
        updateTimelineProgress(0);

        dom.diffPills.forEach(pill => {
            pill.classList.toggle("active", pill.dataset.difficulty === "custom");
        });

        resetTimer();
        stopTimer();
        selectCell(0, 0);
        renderBoard();
        setAIStatus("ready", "✏️ Custom Input: Click cells & type numbers 1-9 to build your puzzle, then click Solve!");
        playSound("erase");
        showToast("✏️ Custom Mode: Enter your puzzle numbers on the board", "info");
    }

    // -------------------------------------------------------------------------
    // 14. MODALS & EXAMPLES UI POPULATION
    // -------------------------------------------------------------------------
    function populateExamplesModal() {
        const grid = document.getElementById("examplesGrid");
        if (!grid) return;
        grid.innerHTML = "";

        Object.keys(puzzlePresets).forEach(diff => {
            puzzlePresets[diff].forEach((item) => {
                const card = document.createElement("div");
                card.className = "example-card-item";
                card.innerHTML = `
                    <div class="example-item-title">${item.name}</div>
                    <span class="example-item-badge diff-${diff}">${diff.toUpperCase()}</span>
                `;
                card.addEventListener("click", () => {
                    loadPuzzle(item.puzzle, diff);
                    closeModal("examplesModal");
                });
                grid.appendChild(card);
            });
        });
    }

    function updateStatsModalUI() {
        const elPlayed = document.getElementById("statsGamesPlayed");
        const elSolved = document.getElementById("statsPuzzlesSolved");
        const elBest = document.getElementById("statsBestTime");
        const elHints = document.getElementById("statsHintsUsed");

        if (elPlayed) elPlayed.innerText = state.stats.gamesPlayed;
        if (elSolved) elSolved.innerText = state.stats.puzzlesSolved;
        if (elBest) elBest.innerText = state.stats.bestTimeSeconds ? formatShortTime(state.stats.bestTimeSeconds) : "--:--";
        if (elHints) elHints.innerText = state.stats.hintsUsed;
    }

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add("active");
            if (modalId === "statsModal") updateStatsModalUI();
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove("active");
    }

    // -------------------------------------------------------------------------
    // 15. TOAST & CONFETTI CELEBRATION
    // -------------------------------------------------------------------------
    let toastTimeout = null;
    function showToast(message, type = "info") {
        if (!dom.toast) return;
        clearTimeout(toastTimeout);

        dom.toast.innerText = message;
        dom.toast.className = `toast-notification show ${type}`;

        toastTimeout = setTimeout(() => {
            dom.toast.classList.remove("show");
        }, 3200);
    }

    function triggerConfetti() {
        const canvas = dom.confettiCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const pieces = [];
        const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

        for (let i = 0; i < 120; i++) {
            pieces.push({
                x: canvas.width / 2,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 16,
                vy: (Math.random() - 0.7) * 16,
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10
            });
        }

        let animationFrame = null;
        let opacity = 1;

        function renderConfetti() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            opacity -= 0.012;

            pieces.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.35;
                p.rotation += p.rotSpeed;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = Math.max(0, opacity);
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            });

            if (opacity > 0) {
                animationFrame = requestAnimationFrame(renderConfetti);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                cancelAnimationFrame(animationFrame);
            }
        }

        renderConfetti();
    }

    // -------------------------------------------------------------------------
    // 16. THEME TOGGLE (Light / Dark)
    // -------------------------------------------------------------------------
    function initTheme() {
        const savedTheme = localStorage.getItem("ai_sudoku_theme") || "light";
        document.documentElement.setAttribute("data-theme", savedTheme);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
        const newTheme = currentTheme === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("ai_sudoku_theme", newTheme);
        playSound("click");
    }

    // -------------------------------------------------------------------------
    // 17. EVENT LISTENERS
    // -------------------------------------------------------------------------
    function attachEventListeners() {
        // Theme Toggle
        if (dom.themeToggle) {
            dom.themeToggle.addEventListener("click", toggleTheme);
        }

        // Cell Click
        dom.cells.forEach(cell => {
            cell.addEventListener("click", () => {
                const row = parseInt(cell.dataset.row);
                const col = parseInt(cell.dataset.col);
                selectCell(row, col);
            });
        });

        // Numpad Numbers
        dom.numpadBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const num = parseInt(btn.dataset.number);
                const { row, col } = state.selectedCell;
                setCellValue(row, col, num);
            });
        });

        // Numpad Erase & Notes
        if (dom.numpadErase) {
            dom.numpadErase.addEventListener("click", eraseCurrentCell);
        }
        if (dom.numpadNotesToggle) {
            dom.numpadNotesToggle.addEventListener("click", toggleNotesMode);
        }

        // Toolbar
        if (dom.customBoardBtn) {
            dom.customBoardBtn.addEventListener("click", startCustomInputMode);
        }
        if (dom.importPuzzleBtn) {
            dom.importPuzzleBtn.addEventListener("click", () => openModal("importModal"));
        }
        if (dom.notesModeBtn) {
            dom.notesModeBtn.addEventListener("click", toggleNotesMode);
        }
        if (dom.clearCellBtn) {
            dom.clearCellBtn.addEventListener("click", eraseCurrentCell);
        }
        if (dom.autoCheckToggle) {
            dom.autoCheckToggle.addEventListener("change", e => {
                state.isAutoCheck = e.target.checked;
                renderBoard();
            });
        }
        if (dom.highlightToggle) {
            dom.highlightToggle.addEventListener("change", e => {
                state.isHighlight = e.target.checked;
                renderBoard();
            });
        }

        // Actions
        if (dom.solveBtn) dom.solveBtn.addEventListener("click", solveSudoku);
        if (dom.hintBtn) dom.hintBtn.addEventListener("click", giveHint);
        if (dom.undoBtn) dom.undoBtn.addEventListener("click", undo);
        if (dom.redoBtn) dom.redoBtn.addEventListener("click", redo);
        if (dom.resetBtn) dom.resetBtn.addEventListener("click", resetBoard);

        // Timer Pause & Resume
        if (dom.pauseTimerBtn) {
            dom.pauseTimerBtn.addEventListener("click", () => {
                togglePause();
            });
        }

        // Difficulty Pills
        dom.diffPills.forEach(pill => {
            pill.addEventListener("click", () => {
                const diff = pill.dataset.difficulty;
                if (diff === "custom") {
                    startCustomInputMode();
                    return;
                }
                const presets = puzzlePresets[diff];
                if (presets && presets.length > 0) {
                    const randomPreset = presets[Math.floor(Math.random() * presets.length)];
                    loadPuzzle(randomPreset.puzzle, diff);
                }
            });
        });

        // Solve Mode Radio Cards
        if (dom.modeCardInstant) {
            dom.modeCardInstant.addEventListener("click", () => {
                state.solveMode = "instant";
                dom.modeCardInstant.classList.add("active");
                if (dom.modeCardStep) dom.modeCardStep.classList.remove("active");
                playSound("click");
            });
        }
        if (dom.modeCardStep) {
            dom.modeCardStep.addEventListener("click", () => {
                state.solveMode = "step";
                dom.modeCardStep.classList.add("active");
                if (dom.modeCardInstant) dom.modeCardInstant.classList.remove("active");
                playSound("click");
            });
        }

        // Speed Slider
        if (dom.speedSlider) {
            dom.speedSlider.addEventListener("input", e => {
                state.animationSpeed = parseInt(e.target.value);
            });
        }

        // Sound Toggle
        if (dom.soundToggle) {
            dom.soundToggle.addEventListener("change", e => {
                state.isSoundEnabled = e.target.checked;
                const modalToggle = document.getElementById("modalSoundToggle");
                if (modalToggle) modalToggle.checked = state.isSoundEnabled;
            });
        }

        // Sidebar Navigation links
        document.querySelectorAll(".nav-link").forEach(link => {
            link.addEventListener("click", e => {
                e.preventDefault();
                const action = link.dataset.action;
                const modalId = link.dataset.modal;

                if (action === "modal" && modalId) {
                    openModal(modalId);
                }
                closeSidebar();
            });
        });

        // Mobile Sidebar Drawer
        if (dom.menuToggleBtn) {
            dom.menuToggleBtn.addEventListener("click", openSidebar);
        }
        if (dom.sidebarCloseBtn) {
            dom.sidebarCloseBtn.addEventListener("click", closeSidebar);
        }
        if (dom.sidebarOverlay) {
            dom.sidebarOverlay.addEventListener("click", closeSidebar);
        }

        // Modal Close Buttons
        document.querySelectorAll(".modal-close-btn, [data-close]").forEach(btn => {
            btn.addEventListener("click", () => {
                const targetModal = btn.dataset.close || btn.closest(".modal-overlay")?.id;
                if (targetModal) closeModal(targetModal);
            });
        });

        // Generate Modal
        let selectedGenDiff = "easy";
        document.querySelectorAll(".gen-diff-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".gen-diff-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                selectedGenDiff = btn.dataset.gen;
            });
        });

        const confirmGenBtn = document.getElementById("confirmGenerateBtn");
        if (confirmGenBtn) {
            confirmGenBtn.addEventListener("click", () => {
                const cluesMap = { easy: 38, medium: 30, hard: 25, expert: 22 };
                const clues = cluesMap[selectedGenDiff] || 32;
                const newPuzzle = generateSudoku(clues);
                loadPuzzle(newPuzzle, selectedGenDiff);
                closeModal("generateModal");
            });
        }

        // Reset Stats Button
        const resetStatsBtn = document.getElementById("resetStatsBtn");
        if (resetStatsBtn) {
            resetStatsBtn.addEventListener("click", () => {
                state.stats = { gamesPlayed: 0, puzzlesSolved: 0, bestTimeSeconds: null, hintsUsed: 0 };
                saveStats();
                showToast("Statistics reset successfully", "info");
            });
        }

        // 1-Minute Prompt Modal Actions
        if (dom.aiSolveYesBtn) {
            dom.aiSolveYesBtn.addEventListener("click", () => {
                closeModal("aiPromptModal");
                resumeGame();
                solveSudoku();
            });
        }
        if (dom.aiSolveNoBtn) {
            dom.aiSolveNoBtn.addEventListener("click", () => {
                closeModal("aiPromptModal");
                resumeGame();
            });
        }

        // Keyboard Controls
        window.addEventListener("keydown", handleKeyDown);
    }

    function openSidebar() {
        if (dom.sidebar) dom.sidebar.classList.add("open");
        if (dom.sidebarOverlay) dom.sidebarOverlay.classList.add("active");
    }

    function closeSidebar() {
        if (dom.sidebar) dom.sidebar.classList.remove("open");
        if (dom.sidebarOverlay) dom.sidebarOverlay.classList.remove("active");
    }

    function toggleNotesMode() {
        if (state.isPaused) return;
        state.isNotesMode = !state.isNotesMode;
        if (dom.notesModeBtn) dom.notesModeBtn.classList.toggle("active", state.isNotesMode);
        if (dom.numpadNotesToggle) dom.numpadNotesToggle.classList.toggle("active", state.isNotesMode);
        playSound("click");
        showToast(state.isNotesMode ? "✏️ Notes Mode Enabled" : "✏️ Notes Mode Disabled", "info");
    }

    function handleKeyDown(e) {
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

        // Spacebar or 'P' key to toggle pause
        if (e.key === "p" || e.key === "P" || e.key === "Pause") {
            togglePause();
            e.preventDefault();
            return;
        }

        if (state.isPaused) return;

        const { row, col } = state.selectedCell;

        // Number keys 1-9
        if (e.key >= "1" && e.key <= "9") {
            setCellValue(row, col, parseInt(e.key));
            return;
        }

        // Erase
        if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
            eraseCurrentCell();
            return;
        }

        // Notes shortcut
        if (e.key === "n" || e.key === "N") {
            toggleNotesMode();
            return;
        }

        // Hint shortcut
        if (e.key === "h" || e.key === "H") {
            giveHint();
            return;
        }

        // Undo / Redo
        if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) {
            if (e.shiftKey) {
                redo();
            } else {
                undo();
            }
            e.preventDefault();
            return;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === "y" || e.key === "Y")) {
            redo();
            e.preventDefault();
            return;
        }

        // Arrow navigation
        switch (e.key) {
            case "ArrowUp":
                selectCell(row - 1, col);
                e.preventDefault();
                break;
            case "ArrowDown":
                selectCell(row + 1, col);
                e.preventDefault();
                break;
            case "ArrowLeft":
                selectCell(row, col - 1);
                e.preventDefault();
                break;
            case "ArrowRight":
                selectCell(row, col + 1);
                e.preventDefault();
                break;
        }
    }

    // -------------------------------------------------------------------------
    // 18. INITIALIZATION
    // -------------------------------------------------------------------------
    function init() {
        initTheme();
        attachEventListeners();
        populateExamplesModal();

        // Load default initial puzzle matching screenshot
        const defaultPuzzle = puzzlePresets.easy[0].puzzle;
        loadPuzzle(defaultPuzzle, "easy");
    }

    // Launch when DOM is ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
