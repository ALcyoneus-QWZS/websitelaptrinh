<?php

$grid = [
    "..###....",
    "....#....",
    ".#..#.#..",
    "....#.#..",
    "..###....",
    "....#....",
    ".#..#.#..",
    ".#.#..#..",
    ".........",
];
$start = [0, 0];
$goal = [8, 8];
$directions = [
    [-1, 0], [-1, 1], [0, 1], [1, 1],
    [1, 0], [1, -1], [0, -1], [-1, -1],
];

function findPath(array $grid, array $start, array $goal, array $directions): array
{
    $rows = count($grid);
    $columns = strlen($grid[0]);
    $queue = [$start];
    $queueIndex = 0;
    $startKey = implode(",", $start);
    $goalKey = implode(",", $goal);
    $parents = [$startKey => null];
    $explored = [];

    while ($queueIndex < count($queue)) {
        [$row, $column] = $queue[$queueIndex++];
        $explored[] = [$row, $column];
        if (($row . "," . $column) === $goalKey) {
            break;
        }

        foreach ($directions as [$rowStep, $columnStep]) {
            $nextRow = $row + $rowStep;
            $nextColumn = $column + $columnStep;
            if ($nextRow < 0 || $nextRow >= $rows || $nextColumn < 0 || $nextColumn >= $columns) {
                continue;
            }
            if ($grid[$nextRow][$nextColumn] === "#") {
                continue;
            }
            if ($rowStep !== 0 && $columnStep !== 0 &&
                ($grid[$row + $rowStep][$column] === "#" || $grid[$row][$column + $columnStep] === "#")) {
                continue;
            }

            $nextKey = $nextRow . "," . $nextColumn;
            if (array_key_exists($nextKey, $parents)) {
                continue;
            }
            $parents[$nextKey] = $row . "," . $column;
            $queue[] = [$nextRow, $nextColumn];
        }
    }

    if (!array_key_exists($goalKey, $parents)) {
        return ["path" => [], "explored" => $explored];
    }

    $path = [];
    for ($key = $goalKey; $key !== null; $key = $parents[$key]) {
        $path[] = array_map("intval", explode(",", $key));
    }
    return ["path" => array_reverse($path), "explored" => $explored];
}

echo json_encode(findPath($grid, $start, $goal, $directions));