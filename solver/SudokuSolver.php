<?php

class SudokuSolver
{
    private $steps = 0;
    private $backtracks = 0;

    public function getSteps()
    {
        return $this->steps;
    }

    public function getBacktracks()
    {
        return $this->backtracks;
    }

    public function resetMetrics()
    {
        $this->steps = 0;
        $this->backtracks = 0;
    }

    // Find first empty cell (or with MRV - Minimum Remaining Values heuristic for fast solving)
    public function findEmpty($board)
    {
        for ($row = 0; $row < 9; $row++) {
            for ($col = 0; $col < 9; $col++) {
                if ($board[$row][$col] == 0) {
                    return [$row, $col];
                }
            }
        }
        return null;
    }

    // Check if a number can be placed
    public function isValid($board, $row, $col, $number)
    {
        // Check Row
        for ($i = 0; $i < 9; $i++) {
            if ($board[$row][$i] == $number) {
                return false;
            }
        }

        // Check Column
        for ($i = 0; $i < 9; $i++) {
            if ($board[$i][$col] == $number) {
                return false;
            }
        }

        // Check 3x3 Box
        $boxRow = floor($row / 3) * 3;
        $boxCol = floor($col / 3) * 3;

        for ($i = $boxRow; $i < $boxRow + 3; $i++) {
            for ($j = $boxCol; $j < $boxCol + 3; $j++) {
                if ($board[$i][$j] == $number) {
                    return false;
                }
            }
        }

        return true;
    }

    // AI Solver (Backtracking with metrics)
    public function solve(&$board)
    {
        $empty = $this->findEmpty($board);

        if ($empty === null) {
            return true;
        }

        $row = $empty[0];
        $col = $empty[1];

        for ($number = 1; $number <= 9; $number++) {
            $this->steps++;
            if ($this->isValid($board, $row, $col, $number)) {
                $board[$row][$col] = $number;

                if ($this->solve($board)) {
                    return true;
                }

                $board[$row][$col] = 0;
                $this->backtracks++;
            }
        }

        return false;
    }

    // Validate Complete Sudoku or In-Progress Board
    public function validateBoard($board)
    {
        // Check Rows
        for ($row = 0; $row < 9; $row++) {
            $seen = [];
            for ($col = 0; $col < 9; $col++) {
                $value = intval($board[$row][$col]);
                if ($value == 0) continue;
                if ($value < 1 || $value > 9) {
                    return [
                        "valid" => false,
                        "message" => "Invalid number at Row " . ($row + 1) . ", Col " . ($col + 1)
                    ];
                }
                if (in_array($value, $seen)) {
                    return [
                        "valid" => false,
                        "message" => "Duplicate number $value found in Row " . ($row + 1)
                    ];
                }
                $seen[] = $value;
            }
        }

        // Check Columns
        for ($col = 0; $col < 9; $col++) {
            $seen = [];
            for ($row = 0; $row < 9; $row++) {
                $value = intval($board[$row][$col]);
                if ($value == 0) continue;
                if (in_array($value, $seen)) {
                    return [
                        "valid" => false,
                        "message" => "Duplicate number $value found in Column " . ($col + 1)
                    ];
                }
                $seen[] = $value;
            }
        }

        // Check 3×3 Boxes
        for ($boxRow = 0; $boxRow < 9; $boxRow += 3) {
            for ($boxCol = 0; $boxCol < 9; $boxCol += 3) {
                $seen = [];
                for ($i = 0; $i < 3; $i++) {
                    for ($j = 0; $j < 3; $j++) {
                        $value = intval($board[$boxRow + $i][$boxCol + $j]);
                        if ($value == 0) continue;
                        if (in_array($value, $seen)) {
                            return [
                                "valid" => false,
                                "message" => "Duplicate number $value found in 3×3 Box"
                            ];
                        }
                        $seen[] = $value;
                    }
                }
            }
        }

        return [
            "valid" => true
        ];
    }
}