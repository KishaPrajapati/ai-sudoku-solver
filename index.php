<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Sudoku Solver - Smart Puzzle Dashboard</title>
    <meta name="description" content="State-of-the-art AI Sudoku Solver with instant solving, step-by-step visual backtracking, notes mode, real-time error checking, and custom puzzle generator.">
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">

    <!-- Stylesheet -->
    <link rel="stylesheet" href="css/style.css?v=<?php echo time(); ?>">
</head>
<body>

<div class="app-layout" id="appLayout">

    <!-- ==========================================
         1. LEFT SIDEBAR NAVIGATION
    =========================================== -->
    <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <div class="sidebar-brand">
                <div class="brand-icon">
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z" stroke="url(#brainGrad1)" stroke-width="2.2"></path>
                        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z" stroke="url(#brainGrad2)" stroke-width="2.2"></path>
                        <defs>
                            <linearGradient id="brainGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="#f43f5e" />
                                <stop offset="100%" stop-color="#a855f7" />
                            </linearGradient>
                            <linearGradient id="brainGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="#a855f7" />
                                <stop offset="100%" stop-color="#3b82f6" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
                <div class="brand-text">
                    <h2>AI Sudoku</h2>
                    <span>Solver</span>
                </div>
            </div>
            <button class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Close Sidebar">✕</button>
        </div>

        <nav class="sidebar-nav">
            <ul class="nav-list">
                <li class="nav-item">
                    <a href="#solver" class="nav-link active" id="navSolver" data-action="tab" data-target="solver">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="3" y="3" width="7" height="7"></rect>
                                <rect x="14" y="3" width="7" height="7"></rect>
                                <rect x="14" y="14" width="7" height="7"></rect>
                                <rect x="3" y="14" width="7" height="7"></rect>
                            </svg>
                        </span>
                        <span class="nav-title">Solver</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#examples" class="nav-link" id="navExamples" data-action="modal" data-modal="examplesModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                <polyline points="21 15 16 10 5 21"></polyline>
                            </svg>
                        </span>
                        <span class="nav-title">Examples</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#generate" class="nav-link" id="navGenerate" data-action="modal" data-modal="generateModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="16 3 21 3 21 8"></polyline>
                                <line x1="4" y1="20" x2="21" y2="3"></line>
                                <polyline points="21 16 21 21 16 21"></polyline>
                                <line x1="15" y1="15" x2="21" y2="21"></line>
                                <line x1="4" y1="4" x2="9" y2="9"></line>
                            </svg>
                        </span>
                        <span class="nav-title">Generate</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#statistics" class="nav-link" id="navStatistics" data-action="modal" data-modal="statsModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="18" y1="20" x2="18" y2="10"></line>
                                <line x1="12" y1="20" x2="12" y2="4"></line>
                                <line x1="6" y1="20" x2="6" y2="14"></line>
                            </svg>
                        </span>
                        <span class="nav-title">Statistics</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#howitworks" class="nav-link" id="navHowItWorks" data-action="modal" data-modal="howItWorksModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                        </span>
                        <span class="nav-title">How It Works</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#settings" class="nav-link" id="navSettings" data-action="modal" data-modal="settingsModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                        </span>
                        <span class="nav-title">Settings</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a href="#help" class="nav-link" id="navHelp" data-action="modal" data-modal="helpModal">
                        <span class="nav-icon">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                        </span>
                        <span class="nav-title">Help</span>
                    </a>
                </li>
            </ul>
        </nav>
    </aside>

    <!-- Sidebar Overlay for Mobile -->
    <div class="sidebar-overlay" id="sidebarOverlay"></div>

    <!-- ==========================================
         2. MAIN APPLICATION CONTENT
    =========================================== -->
    <div class="main-wrapper">

        <!-- Top Header Navigation -->
        <header class="top-header">
            <div class="header-left">
                <button class="menu-toggle-btn" id="menuToggleBtn" aria-label="Open Navigation">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>
                <h1 class="header-title"><span class="brand-blue">AI</span> Sudoku Solver</h1>
            </div>

            <div class="header-right">
                <!-- Theme Switcher Pill -->
                <div class="theme-toggle-pill" id="themeToggle" role="button" tabindex="0" aria-label="Toggle Light and Dark Mode">
                    <span class="theme-icon sun-icon active">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="5"></circle>
                            <line x1="12" y1="1" x2="12" y2="3"></line>
                            <line x1="12" y1="21" x2="12" y2="23"></line>
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                            <line x1="1" y1="12" x2="3" y2="12"></line>
                            <line x1="21" y1="12" x2="23" y2="12"></line>
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                        </svg>
                    </span>
                    <span class="theme-icon moon-icon">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                        </svg>
                    </span>
                    <div class="theme-slider-thumb"></div>
                </div>

                <!-- Timer Pill Display -->
                <div class="timer-pill" id="timerContainer">
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="13" r="8"></circle>
                        <path d="M12 9v4l2 2"></path>
                        <path d="M5 3L2 6"></path>
                        <path d="M22 6l-3-3"></path>
                        <path d="M12 2v2"></path>
                    </svg>
                    <span id="timerDisplay" class="timer-digits">00:00:00</span>
                </div>

                <!-- Pause/Resume Button -->
                <button class="pause-pill-btn" id="pauseTimerBtn" aria-label="Pause or Resume Game">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" id="pauseBtnIcon">
                        <rect x="6" y="4" width="4" height="16" rx="1.5"></rect>
                        <rect x="14" y="4" width="4" height="16" rx="1.5"></rect>
                    </svg>
                    <span id="pauseBtnText">Pause</span>
                </button>
            </div>
        </header>

        <!-- Dashboard Grid Layout -->
        <main class="dashboard-grid">

            <!-- LEFT/CENTER WORKSPACE (Board, Numpad, Bottom Controls, Stats) -->
            <section class="game-column">

                <!-- Board Wrapper Card -->
                <div class="board-card" id="mainBoardCard">

                    <!-- Top Toolbar above Grid -->
                    <div class="board-toolbar">
                        <div class="toolbar-toggles">
                            <label class="toggle-control" id="autoCheckToggleLabel">
                                <span class="toggle-text">Auto Check</span>
                                <input type="checkbox" id="autoCheckToggle" checked>
                                <span class="toggle-switch"></span>
                            </label>

                            <label class="toggle-control" id="highlightToggleLabel">
                                <span class="toggle-text">Highlight</span>
                                <input type="checkbox" id="highlightToggle" checked>
                                <span class="toggle-switch"></span>
                            </label>
                        </div>

                        <div class="toolbar-actions">
                            <button class="toolbar-btn custom-btn" id="customBoardBtn" title="Clear board to enter your own custom Sudoku puzzle">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <line x1="12" y1="5" x2="12" y2="19"></line>
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                </svg>
                                <span>Custom / Blank</span>
                            </button>

                            <button class="toolbar-btn" id="notesModeBtn" title="Toggle Pencil / Notes mode (Hotkey: N)">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 20h9"></path>
                                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                </svg>
                                <span>Notes</span>
                            </button>

                            <button class="toolbar-btn clear-btn" id="clearCellBtn" title="Clear selected cell or erase (Hotkey: Delete/Backspace)">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                                <span>Clear</span>
                            </button>
                        </div>
                    </div>

                    <!-- Sudoku Grid + Number Pad Layout Container -->
                    <div class="board-interactive-layout">

                        <!-- 9x9 Sudoku Board Container -->
                        <div class="board-container" id="boardContainer">
                            <div id="board" class="sudoku-grid" tabindex="0">
                                <?php
                                for ($row = 0; $row < 9; $row++) {
                                    for ($col = 0; $col < 9; $col++) {
                                        $boxRow = floor($row / 3);
                                        $boxCol = floor($col / 3);
                                        $boxIndex = $boxRow * 3 + $boxCol;
                                        echo "
                                        <div 
                                            class='sudoku-cell' 
                                            id='cell-{$row}-{$col}' 
                                            data-row='{$row}' 
                                            data-col='{$col}' 
                                            data-box='{$boxIndex}'
                                            tabindex='0'
                                        >
                                            <span class='cell-value'></span>
                                            <div class='cell-notes'>
                                                <span class='note' data-num='1'></span>
                                                <span class='note' data-num='2'></span>
                                                <span class='note' data-num='3'></span>
                                                <span class='note' data-num='4'></span>
                                                <span class='note' data-num='5'></span>
                                                <span class='note' data-num='6'></span>
                                                <span class='note' data-num='7'></span>
                                                <span class='note' data-num='8'></span>
                                                <span class='note' data-num='9'></span>
                                            </div>
                                        </div>
                                        ";
                                    }
                                }
                                ?>
                            </div>
                        </div>

                        <!-- Side Number Pad Card -->
                        <div class="numpad-card">
                            <h3 class="numpad-title">Number Pad</h3>
                            <div class="numpad-grid">
                                <button class="numpad-btn" data-number="1">1</button>
                                <button class="numpad-btn" data-number="2">2</button>
                                <button class="numpad-btn" data-number="3">3</button>
                                <button class="numpad-btn" data-number="4">4</button>
                                <button class="numpad-btn" data-number="5">5</button>
                                <button class="numpad-btn" data-number="6">6</button>
                                <button class="numpad-btn" data-number="7">7</button>
                                <button class="numpad-btn" data-number="8">8</button>
                                <button class="numpad-btn" data-number="9">9</button>
                                <button class="numpad-btn action-erase" id="numpadErase" title="Erase Cell">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                                <button class="numpad-btn action-notes" id="numpadNotesToggle" title="Toggle Notes">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M12 20h9"></path>
                                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                    </svg>
                                </button>
                            </div>
                        </div>

                    </div> <!-- /.board-interactive-layout -->

                    <!-- Bottom Action Controls -->
                    <div class="board-action-bar">
                        <button class="btn-primary-solve" id="solveBtn" title="Solve puzzle with AI">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                            </svg>
                            <span>Solve</span>
                        </button>

                        <button class="btn-action btn-hint" id="hintBtn" title="Get an AI hint">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="9" y1="18" x2="15" y2="18"></line>
                                <line x1="10" y1="22" x2="14" y2="22"></line>
                                <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
                            </svg>
                            <span>Hint</span>
                        </button>

                        <button class="btn-action btn-undo" id="undoBtn" title="Undo last move" disabled>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="1 4 1 10 7 10"></polyline>
                                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                            </svg>
                            <span>Undo</span>
                        </button>

                        <button class="btn-action btn-redo" id="redoBtn" title="Redo move" disabled>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="23 4 23 10 17 10"></polyline>
                                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                            </svg>
                            <span>Redo</span>
                        </button>

                        <button class="btn-action btn-reset" id="resetBtn" title="Clear/Reset the board">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="23 4 23 10 17 10"></polyline>
                                <polyline points="1 20 1 14 7 14"></polyline>
                                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                            </svg>
                            <span>Reset</span>
                        </button>
                    </div>

                </div> <!-- /.board-card -->

                <!-- Bottom Metrics Panels (Statistics & Solving Steps) -->
                <div class="bottom-panels-grid">

                    <!-- Statistics Card -->
                    <div class="stats-panel-card">
                        <h4 class="panel-heading">Statistics</h4>
                        <div class="stats-boxes-row">
                            <div class="stat-badge time-stat">
                                <div class="stat-icon-wrapper">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <polyline points="12 6 12 12 16 14"></polyline>
                                    </svg>
                                </div>
                                <div class="stat-meta">
                                    <span class="stat-label">Time</span>
                                    <span class="stat-val" id="statTimeDisplay">--:--</span>
                                </div>
                            </div>

                            <div class="stat-badge steps-stat">
                                <div class="stat-icon-wrapper">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M4 16v-2.38C4 11.5 6.5 9 9.5 9h5c3 0 5.5 2.5 5.5 4.62V16"></path>
                                        <circle cx="9" cy="5" r="2"></circle>
                                        <circle cx="15" cy="5" r="2"></circle>
                                    </svg>
                                </div>
                                <div class="stat-meta">
                                    <span class="stat-label">Steps</span>
                                    <span class="stat-val" id="statStepsDisplay">0</span>
                                </div>
                            </div>

                            <div class="stat-badge backtracks-stat">
                                <div class="stat-icon-wrapper">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="9 14 4 9 9 4"></polyline>
                                        <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
                                    </svg>
                                </div>
                                <div class="stat-meta">
                                    <span class="stat-label">Backtracks</span>
                                    <span class="stat-val" id="statBacktracksDisplay">0</span>
                                </div>
                            </div>

                            <div class="stat-badge progress-stat">
                                <div class="stat-icon-wrapper">
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                        <line x1="18" y1="20" x2="18" y2="10"></line>
                                        <line x1="12" y1="20" x2="12" y2="4"></line>
                                        <line x1="6" y1="20" x2="6" y2="14"></line>
                                    </svg>
                                </div>
                                <div class="stat-meta">
                                    <span class="stat-label">Progress</span>
                                    <span class="stat-val" id="statProgressDisplay">0%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Solving Steps Timeline Card -->
                    <div class="steps-panel-card">
                        <h4 class="panel-heading">Solving Steps</h4>
                        <p class="steps-status-text" id="stepsStatusText">Steps will appear here when you start solving...</p>
                        <div class="steps-timeline">
                            <div class="timeline-track">
                                <div class="timeline-bar" id="timelineBar"></div>
                            </div>
                            <div class="timeline-nodes">
                                <span class="node active"></span>
                                <span class="node"></span>
                                <span class="node"></span>
                                <span class="node"></span>
                                <span class="node"></span>
                                <span class="node"></span>
                                <span class="node"></span>
                            </div>
                        </div>
                    </div>

                </div> <!-- /.bottom-panels-grid -->

            </section> <!-- /.game-column -->


            <!-- RIGHT AI SIDEBAR COLUMN (AI Assistant, Difficulty, Mode, Speed, Sound) -->
            <aside class="ai-column">

                <div class="ai-solver-card">

                    <!-- AI Solver Header -->
                    <div class="ai-card-header">
                        <div class="ai-title-wrap">
                            <div class="ai-card-icon">
                                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z" stroke="#a855f7"></path>
                                    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z" stroke="#3b82f6"></path>
                                </svg>
                            </div>
                            <h3>AI Solver</h3>
                        </div>
                        <div class="ai-status-badge ready" id="aiStatusBadge">
                            <span class="status-dot"></span>
                            <span class="status-text" id="aiStatusBadgeText">Ready</span>
                        </div>
                    </div>

                    <!-- AI Status & Cute Robot Card -->
                    <div class="ai-status-hero">
                        <div class="hero-text-content">
                            <h4 class="hero-subtitle">AI Status</h4>
                            <p class="hero-description" id="aiHeroMessage">
                                Enter a puzzle and click Solve to let AI work its magic ✨
                            </p>
                        </div>
                        <div class="hero-robot-wrapper">
                            <img src="assets/robot.svg" alt="AI Cute Robot Companion" class="robot-img" id="robotImg">
                        </div>
                    </div>

                    <!-- Difficulty Selector -->
                    <div class="ai-section">
                        <h4 class="section-title">Difficulty</h4>
                        <div class="difficulty-pill-group">
                            <button class="diff-pill diff-easy active" data-difficulty="easy">Easy</button>
                            <button class="diff-pill diff-medium" data-difficulty="medium">Medium</button>
                            <button class="diff-pill diff-hard" data-difficulty="hard">Hard</button>
                            <button class="diff-pill diff-expert" data-difficulty="expert">Expert</button>
                            <button class="diff-pill diff-custom" data-difficulty="custom" title="Enter custom numbers">Custom</button>
                        </div>
                    </div>

                    <!-- Solve Mode Selector -->
                    <div class="ai-section">
                        <h4 class="section-title">Solve Mode</h4>
                        <div class="solve-mode-group">
                            
                            <!-- Instant Solve Card -->
                            <label class="solve-mode-card active" id="modeCardInstant">
                                <input type="radio" name="solveMode" value="instant" checked>
                                <div class="mode-icon-box lightning-icon">
                                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                                    </svg>
                                </div>
                                <div class="mode-info">
                                    <h5>Instant Solve</h5>
                                    <span>Get solution instantly</span>
                                </div>
                                <div class="mode-radio-circle"></div>
                            </label>

                            <!-- Step by Step Card -->
                            <label class="solve-mode-card" id="modeCardStep">
                                <input type="radio" name="solveMode" value="step">
                                <div class="mode-icon-box step-icon">
                                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M4 16v-2.38C4 11.5 6.5 9 9.5 9h5c3 0 5.5 2.5 5.5 4.62V16"></path>
                                        <circle cx="9" cy="5" r="2"></circle>
                                        <circle cx="15" cy="5" r="2"></circle>
                                    </svg>
                                </div>
                                <div class="mode-info">
                                    <h5>Step by Step</h5>
                                    <span>Watch AI solve step by step</span>
                                </div>
                                <div class="mode-radio-circle"></div>
                            </label>

                        </div>
                    </div>

                    <!-- Animation Speed Slider -->
                    <div class="ai-section">
                        <h4 class="section-title">Animation Speed</h4>
                        <div class="speed-slider-wrapper">
                            <span class="speed-icon turtle" title="Slow">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 10a6 6 0 0 0-6 6h12a6 6 0 0 0-6-6z"></path>
                                    <path d="M4 18l-2 3"></path>
                                    <path d="M20 18l2 3"></path>
                                    <path d="M12 4a3 3 0 0 1 3 3v3H9V7a3 3 0 0 1 3-3z"></path>
                                </svg>
                            </span>
                            <input type="range" min="1" max="100" value="65" class="custom-range" id="speedSlider" aria-label="Solver Animation Speed">
                            <span class="speed-icon rabbit" title="Fast">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M13 16a3 3 0 0 1-6 0"></path>
                                    <path d="M18 10a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v3a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5v-3z"></path>
                                    <path d="M9 5L8 1"></path>
                                    <path d="M13 5l1-4"></path>
                                </svg>
                            </span>
                        </div>
                    </div>

                    <!-- Sound Toggle Switch -->
                    <div class="ai-section sound-section">
                        <div class="sound-label-wrap">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            </svg>
                            <span>Sound</span>
                        </div>
                        <label class="toggle-control">
                            <input type="checkbox" id="soundToggle" checked>
                            <span class="toggle-switch"></span>
                        </label>
                    </div>

                </div> <!-- /.ai-solver-card -->

            </aside> <!-- /.ai-column -->

        </main> <!-- /.dashboard-grid -->

        <!-- Bottom Footer -->
        <footer class="dashboard-footer">
            <div class="footer-content">
                <span class="footer-brain-icon">🧠</span>
                <span>Made with <span class="heart-icon">❤️</span> using AI | Backtracking Algorithm</span>
            </div>
        </footer>

    </div> <!-- /.main-wrapper -->

</div> <!-- /.app-layout -->


<!-- ==========================================
     3. MODALS & POPUPS
=========================================== -->

<!-- Examples Modal -->
<div id="examplesModal" class="modal-overlay">
    <div class="modal-card">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">🖼️</div>
                <h3>Example Sudoku Puzzles</h3>
            </div>
            <button class="modal-close-btn" data-close="examplesModal">✕</button>
        </div>
        <div class="modal-body">
            <p class="modal-subtitle">Select a pre-built Sudoku puzzle by difficulty level:</p>
            <div class="examples-grid" id="examplesGrid">
                <!-- Dynamically rendered examples -->
            </div>
        </div>
    </div>
</div>

<!-- Generate Puzzle Modal -->
<div id="generateModal" class="modal-overlay">
    <div class="modal-card">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">🪄</div>
                <h3>AI Puzzle Generator</h3>
            </div>
            <button class="modal-close-btn" data-close="generateModal">✕</button>
        </div>
        <div class="modal-body">
            <p class="modal-subtitle">Generate a brand new Sudoku puzzle with guaranteed unique solution:</p>
            <div class="generate-form">
                <label>Select Difficulty:</label>
                <div class="gen-diff-options">
                    <button class="gen-diff-btn active" data-gen="easy">Easy (38 Clues)</button>
                    <button class="gen-diff-btn" data-gen="medium">Medium (30 Clues)</button>
                    <button class="gen-diff-btn" data-gen="hard">Hard (25 Clues)</button>
                    <button class="gen-diff-btn" data-gen="expert">Expert (21 Clues)</button>
                </div>
                <div class="modal-footer-actions">
                    <button class="btn-primary-solve" id="confirmGenerateBtn">Generate Puzzle</button>
                </div>
            </div>
        </div>
    </div>
</div>


<!-- Statistics Modal -->
<div id="statsModal" class="modal-overlay">
    <div class="modal-card">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">📊</div>
                <h3>Game & Solver Statistics</h3>
            </div>
            <button class="modal-close-btn" data-close="statsModal">✕</button>
        </div>
        <div class="modal-body">
            <div class="detailed-stats-grid">
                <div class="stat-card-item">
                    <div class="stat-large-val" id="statsGamesPlayed">0</div>
                    <div class="stat-card-title">Games Played</div>
                </div>
                <div class="stat-card-item">
                    <div class="stat-large-val" id="statsPuzzlesSolved">0</div>
                    <div class="stat-card-title">Puzzles Solved</div>
                </div>
                <div class="stat-card-item">
                    <div class="stat-large-val" id="statsBestTime">--:--</div>
                    <div class="stat-card-title">Best Time</div>
                </div>
                <div class="stat-card-item">
                    <div class="stat-large-val" id="statsHintsUsed">0</div>
                    <div class="stat-card-title">Hints Used</div>
                </div>
            </div>
            <div class="modal-footer-actions">
                <button class="toolbar-btn clear-btn" id="resetStatsBtn">Reset Statistics</button>
            </div>
        </div>
    </div>
</div>

<!-- How It Works Modal -->
<div id="howItWorksModal" class="modal-overlay">
    <div class="modal-card modal-wide">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">🧠</div>
                <h3>How the AI Solver Works</h3>
            </div>
            <button class="modal-close-btn" data-close="howItWorksModal">✕</button>
        </div>
        <div class="modal-body">
            <div class="algorithm-explanation">
                <h4>Recursive Backtracking Algorithm</h4>
                <p>The AI Sudoku Solver uses a depth-first search (DFS) with recursive backtracking and constraint satisfaction:</p>
                <div class="algo-steps-list">
                    <div class="algo-step-item">
                        <span class="algo-step-num">1</span>
                        <div><strong>Find Empty Cell:</strong> The solver finds the next empty cell in the 9x9 grid.</div>
                    </div>
                    <div class="algo-step-item">
                        <span class="algo-step-num">2</span>
                        <div><strong>Validate Candidate:</strong> It attempts digits 1 to 9, verifying that the candidate does not violate row, column, or 3×3 box rules.</div>
                    </div>
                    <div class="algo-step-item">
                        <span class="algo-step-num">3</span>
                        <div><strong>Recursive Step:</strong> Once a valid number is placed, the AI recursively attempts to solve the rest of the board.</div>
                    </div>
                    <div class="algo-step-item">
                        <span class="algo-step-num">4</span>
                        <div><strong>Backtrack on Dead-End:</strong> If none of the numbers 1-9 lead to a solution, the AI resets the cell to 0 and backtracks to try the next alternative.</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Settings Modal -->
<div id="settingsModal" class="modal-overlay">
    <div class="modal-card">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">⚙️</div>
                <h3>Preferences & Settings</h3>
            </div>
            <button class="modal-close-btn" data-close="settingsModal">✕</button>
        </div>
        <div class="modal-body">
            <div class="settings-list">
                <div class="setting-item">
                    <div>
                        <strong>Sound Effects</strong>
                        <p>Play audio feedback for cell inputs and victory</p>
                    </div>
                    <label class="toggle-control">
                        <input type="checkbox" id="modalSoundToggle" checked>
                        <span class="toggle-switch"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <div>
                        <strong>Highlight Duplicates</strong>
                        <p>Highlight conflicting numbers in red</p>
                    </div>
                    <label class="toggle-control">
                        <input type="checkbox" id="modalAutoCheckToggle" checked>
                        <span class="toggle-switch"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <div>
                        <strong>Crosshair Highlights</strong>
                        <p>Highlight active cell's row, column, and block</p>
                    </div>
                    <label class="toggle-control">
                        <input type="checkbox" id="modalHighlightToggle" checked>
                        <span class="toggle-switch"></span>
                    </label>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Help Modal -->
<div id="helpModal" class="modal-overlay">
    <div class="modal-card">
        <div class="modal-header">
            <div class="modal-title-wrap">
                <div class="modal-icon">❓</div>
                <h3>Keyboard Shortcuts & Help</h3>
            </div>
            <button class="modal-close-btn" data-close="helpModal">✕</button>
        </div>
        <div class="modal-body">
            <table class="shortcuts-table">
                <tr><td><kbd>1</kbd> – <kbd>9</kbd></td><td>Enter number in selected cell</td></tr>
                <tr><td><kbd>Backspace</kbd> / <kbd>Delete</kbd></td><td>Clear selected cell</td></tr>
                <tr><td><kbd>Arrow Keys</kbd></td><td>Navigate board grid</td></tr>
                <tr><td><kbd>N</kbd></td><td>Toggle Pencil / Notes mode</td></tr>
                <tr><td><kbd>H</kbd></td><td>Get an AI Hint</td></tr>
                <tr><td><kbd>P</kbd></td><td>Pause / Resume game</td></tr>
                <tr><td><kbd>Ctrl</kbd> + <kbd>Z</kbd></td><td>Undo last action</td></tr>
                <tr><td><kbd>Ctrl</kbd> + <kbd>Y</kbd></td><td>Redo action</td></tr>
            </table>
        </div>
    </div>
</div>

<!-- 1-Minute AI Assistance Prompt Modal -->
<div id="aiPromptModal" class="modal-overlay">
    <div class="modal-card modal-prompt">
        <div class="prompt-robot-icon">
            <img src="assets/robot.svg" alt="Robot" width="70" height="70">
        </div>
        <h3 style="margin-bottom: 8px;">Need a Hand? 🤖</h3>
        <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 14.5px; line-height: 1.5;">
            You've been thinking about this puzzle for 1 minute! Would you like the AI to solve it for you or keep playing?
        </p>
        <div class="modal-prompt-buttons">
            <button class="btn-primary-solve" id="aiSolveYesBtn">Yes, Solve with AI</button>
            <button class="btn-action" id="aiSolveNoBtn">No, Keep Playing</button>
        </div>
    </div>
</div>


<!-- Toast Notification -->
<div id="toast" class="toast-notification"></div>

<!-- Confetti Canvas for Victory Celebrations -->
<canvas id="confettiCanvas" class="confetti-canvas"></canvas>

<!-- JavaScript Application Engine -->
<script src="js/script.js?v=<?php echo time(); ?>"></script>

</body>
</html>