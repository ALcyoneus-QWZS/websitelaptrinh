import json
from collections import deque

GRID = [
    "..###....",
    "....#....",
    ".#..#.#..",
    "....#.#..",
    "..###....",
    "....#....",
    ".#..#.#..",
    ".#.#..#..",
    ".........",
]
START = (0, 0)
GOAL = (8, 8)
DIRECTIONS = [
    (-1, 0), (-1, 1), (0, 1), (1, 1),
    (1, 0), (1, -1), (0, -1), (-1, -1),
]


def find_path(grid, start, goal):
    rows = len(grid)
    columns = len(grid[0])
    queue = deque([start])
    parents = {start: None}
    explored = []

    while queue:
        row, column = queue.popleft()
        explored.append([row, column])
        if (row, column) == goal:
            break

        for row_step, column_step in DIRECTIONS:
            next_row = row + row_step
            next_column = column + column_step
            if not (0 <= next_row < rows and 0 <= next_column < columns):
                continue
            if grid[next_row][next_column] == "#":
                continue
            if row_step and column_step and (
                grid[row + row_step][column] == "#"
                or grid[row][column + column_step] == "#"
            ):
                continue

            next_cell = (next_row, next_column)
            if next_cell in parents:
                continue
            parents[next_cell] = (row, column)
            queue.append(next_cell)

    if goal not in parents:
        return [], explored

    path = []
    current = goal
    while current is not None:
        path.append(list(current))
        current = parents[current]
    return path[::-1], explored


path, explored = find_path(GRID, START, GOAL)
print(json.dumps({"path": path, "explored": explored}))