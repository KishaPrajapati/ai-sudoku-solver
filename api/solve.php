<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once("../solver/SudokuSolver.php");

$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput, true);

if (!isset($data["board"]) || !is_array($data["board"])) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid board data provided."
    ]);
    exit;
}

$board = $data["board"];
$solver = new SudokuSolver();

// Validate board first
$validation = $solver->validateBoard($board);

if (!$validation["valid"]) {
    echo json_encode([
        "success" => false,
        "message" => $validation["message"]
    ]);
    exit;
}

// Solve board
$solver->resetMetrics();
$success = $solver->solve($board);

if ($success) {
    echo json_encode([
        "success" => true,
        "message" => "Sudoku solved successfully!",
        "board" => $board,
        "steps" => $solver->getSteps(),
        "backtracks" => $solver->getBacktracks()
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "No valid solution exists for this Sudoku configuration."
    ]);
}