const searchInput = document.querySelector("#topic-search");
const topicCards = Array.from(document.querySelectorAll(".topic-card"));
const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
const emptyState = document.querySelector("#empty-state");
let activeFilter = "all";

// Progressive pseudocode prompts for the exercises on each topic card.
const practiceCodeHints = {
    modulo: "read a, b, m\nanswer = ((a % m) + (b % m)) % m\nprint answer",
    stack: "stack = empty list\nfor each command:\n    if push: append value\n    if pop/top: handle empty stack, then read the last value",
    queue: "queue = empty deque\nfor each command:\n    if enqueue: add value to the back\n    if dequeue/front: handle empty queue, then read the front",
    "linked-list": "head = null\nfor each input value:\n    create node(value)\n    link it to the current tail\napply reverse or delete x, then traverse from head",
    recursion: "function factorial(n):\n    if n <= 1: return 1\n    return n * factorial(n - 1)",
    binary: "function generate(i, prefix):\n    if i == n: print prefix; return\n    generate(i + 1, prefix + '0')\n    generate(i + 1, prefix + '1')",
    "binary-search": "low = 0; high = n - 1\nwhile low <= high:\n    mid = low + (high - low) // 2\n    compare a[mid] with x; keep the possible half\nprint index or -1",
    "brute-force": "for i in [0, n):\n    for j in (i, n):\n        if a[i] + a[j] == target: report (i, j)\nreport NOT FOUND if no pair matched",
    "sentinel-search": "save original length\nappend x as sentinel\ni = 0\nwhile a[i] != x: i += 1\nreport i only when i < original length",
    "hash-table": "for each value x:\n    bucket = hash(x) % bucket_count\n    search x in bucket\n    insert or update x while handling collisions",
    backtracking: "function search(state):\n    if state is complete: record answer; return\n    for each valid choice:\n        apply choice; search(new state); undo choice",
    "counting-sort": "count = array of zeros\nfor x in a: count[x - min_value] += 1\nwrite each value back according to its frequency",
    "quick-sort": "function quickSort(left, right):\n    choose pivot; partition into <= pivot and > pivot\n    quickSort(left, pivotIndex - 1)\n    quickSort(pivotIndex + 1, right)",
    "merge-sort": "split array into left and right halves\nrecursively sort each half\nmerge by repeatedly taking the smaller front value",
    "divide-conquer": "function solve(left, right):\n    if left == right: return a[left]\n    mid = (left + right) // 2\n    best_left = solve(left, mid); best_right = solve(mid + 1, right)\n    best_cross = best suffix + best prefix across mid\n    return max(best_left, best_right, best_cross)",
    pointers: "sort a\nleft = 0; right = n - 1\nwhile left < right:\n    compare a[left] + a[right] with target\n    move left or right inward",
    window: "sum = sum of first k values\nbest = sum\nfor right from k to n - 1:\n    sum += a[right] - a[right - k]\n    best = max(best, sum)",
    graph: "queue = [start]; visited = {start}\nwhile queue not empty:\n    u = remove front\n    for each unvisited neighbor v of u:\n        mark v; add v to queue",
    dijkstra: "dist[start] = 0; push (0, start)\nwhile priority queue not empty:\n    cost, u = pop minimum\n    for each edge (u, v, weight):\n        if cost + weight < dist[v]: relax edge; push new distance",
    kruskal: "sort edges by weight\nfor each edge (u, v, w):\n    if find(u) != find(v):\n        union(u, v); add w to answer",
    "union-find": "find(x): follow parent links to root\nunion(a, b): connect roots if different\nuse path compression and union by size",
    pathfinding: "frontier = [start]; distance[start] = 0\nwhile frontier not empty:\n    visit next cell; stop if it is goal\n    add each valid, unvisited neighbor\nrebuild the path from parent links",
    heap: "for each value: push into heap\nwhile heap not empty: pop the root\nkeep parent/child heap order after each operation",
    "min-heap": "push x at the end; sift up while parent > x\npop: save root, move last value to root, sift down",
    "max-heap": "push x at the end; sift up while parent < x\npop: save root, move last value to root, sift down",
    "priority-min": "push (priority, value) into min-priority-queue\nwhile queue not empty:\n    pop and print the smallest priority",
    "priority-max": "push (priority, value) into max-priority-queue\nwhile queue not empty:\n    pop and print the largest priority",
    "top-k": "heap = empty min-heap\nfor x in a:\n    push x; if heap size > k: pop smallest\nprint heap values in descending order",
    dp: "dp[0] = 0; dp[1] = 1\nfor i from 2 to n:\n    dp[i] = dp[i - 1] + dp[i - 2]\nprint dp[n]",
    bst: "insert each key by comparing with current node\nsmaller key -> left; larger key -> right\ninorder traversal prints sorted keys",
    "segment-tree": "build(node, left, right) from the array\nquery(node, left, right, ql, qr):\n    return stored sum for full cover; combine child sums otherwise"
};

topicCards.forEach((card) => {
    const modelButton = card.querySelector(".open-model");
    const practice = card.querySelector(".topic-practice");
    const hint = modelButton && practiceCodeHints[modelButton.dataset.practiceHint || modelButton.dataset.model];
    if (!hint || !practice) return;

    const details = document.createElement("details");
    details.className = "topic-code-hint";
    const summary = document.createElement("summary");
    summary.className = "card-link";
    summary.textContent = "Gợi ý code mở · chưa phải lời giải";
    const pre = document.createElement("pre");
    pre.textContent = hint;
    details.append(summary, pre);
    practice.insertAdjacentElement("afterend", details);
});

function filterTopics() {
    const query = searchInput.value.trim().toLocaleLowerCase("vi");
    const normalizedQuery = normalizeSearchText(query);
    let visibleCount = 0;

    topicCards.forEach((card) => {
        const categories = card.dataset.category.split(" ");
        const matchesFilter = activeFilter === "all" || categories.includes(activeFilter);
        const matchesSearch = normalizeSearchText(card.dataset.search).includes(normalizedQuery);
        const isVisible = matchesFilter && matchesSearch;
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
    });

    emptyState.hidden = visibleCount > 0;
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        filterButtons.forEach((filterButton) => {
            const isActive = filterButton === button;
            filterButton.classList.toggle("is-active", isActive);
            filterButton.setAttribute("aria-pressed", String(isActive));
        });
        filterTopics();
    });
});

searchInput.addEventListener("input", filterTopics);
searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const matches = topicCards.filter((card) => !card.hidden);
    const query = normalizeSearchText(searchInput.value);
    const exactTitleMatch = matches.find((card) => normalizeSearchText(card.querySelector("h3")?.textContent || "").startsWith(query));
    const selectedCard = exactTitleMatch || (matches.length === 1 ? matches[0] : null);
    if (!selectedCard) return;
    const modelLink = selectedCard.querySelector(".open-model");
    if (!modelLink) return;
    event.preventDefault();
    modelLink.click();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }
    if (event.key === "Escape" && document.activeElement === searchInput) {
        searchInput.value = "";
        filterTopics();
        searchInput.blur();
    }
});

const modelSelect = document.querySelector("#model-select");
const normalizeSearchText = (value) => value.toLocaleLowerCase("vi")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
function openModelForExactSearch(query) {
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery) return false;
    const match = Array.from(modelSelect.options).find((option) => normalizeSearchText(option.value) === normalizedQuery);
    if (!match) return false;
    modelSelect.value = match.value;
    modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelector("#mo-phong")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
}
searchInput.addEventListener("input", () => openModelForExactSearch(searchInput.value));
const modelTitle = document.querySelector("#model-title");
const modelDescription = document.querySelector("#model-description");
const modelIdea = document.querySelector("#model-idea");
const modelComplexity = document.querySelector("#model-complexity");
const modelResource = document.querySelector("#model-resource");
const modelProblemLabel = document.querySelector("#model-problem-label");
const modelDimensionLabel = document.querySelector("#model-dimension-label");
const modelCanvas = document.querySelector("#model-canvas");
const modelControls = document.querySelector("#model-controls");
const modelFormula = document.querySelector("#model-formula");
const modelStatus = document.querySelector("#sim-status");
const stepLabel = document.querySelector("#step-label");
const autoButton = document.querySelector("#model-auto");
const stepButton = document.querySelector("#model-step");
const previousButton = document.querySelector("#model-previous");
const resetButton = document.querySelector("#model-reset");
const simulationLanguage = document.querySelector("#simulation-language");
const simulationCodeInput = document.querySelector("#simulation-code-input");
const simulationCodeLineHighlight = document.querySelector("#simulation-code-line-highlight");
const simulationCodeOutput = document.querySelector("#simulation-code-output");
const runSimulationCodeButton = document.querySelector("#run-simulation-code");
const simulationCodeRunNote = document.querySelector("#simulation-code-run-note");

function isRunnableSimulationLanguage(language) {
    return ["python", "cpp", "php"].includes(language);
}

const simulationCodeTemplates = {
    python: `import json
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
print(json.dumps({"path": path, "explored": explored}))`,
    php: `<?php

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

echo json_encode(findPath($grid, $start, $goal, $directions));`,
    cpp: `#include <cstdio>

int main() {
    const int size = 9;
    const char grid[size][size + 1] = {
        "..###....",
        "....#....",
        ".#..#.#..",
        "....#.#..",
        "..###....",
        "....#....",
        ".#..#.#..",
        ".#.#..#..",
        ".........",
    };
    const int row_steps[8] = {-1, -1, 0, 1, 1, 1, 0, -1};
    const int column_steps[8] = {0, 1, 1, 1, 0, -1, -1, -1};
    int parent_rows[size][size];
    int parent_columns[size][size];
    bool discovered[size][size] = {};
    int queue_rows[size * size];
    int queue_columns[size * size];
    int explored_rows[size * size];
    int explored_columns[size * size];
    int queue_head = 0;
    int queue_tail = 0;
    int explored_count = 0;

    for (int row = 0; row < size; ++row) {
        for (int column = 0; column < size; ++column) {
            parent_rows[row][column] = -1;
            parent_columns[row][column] = -1;
        }
    }

    discovered[0][0] = true;
    queue_rows[queue_tail] = 0;
    queue_columns[queue_tail++] = 0;
    while (queue_head < queue_tail) {
        const int row = queue_rows[queue_head];
        const int column = queue_columns[queue_head++];
        explored_rows[explored_count] = row;
        explored_columns[explored_count++] = column;
        if (row == size - 1 && column == size - 1) {
            break;
        }

        for (int direction = 0; direction < 8; ++direction) {
            const int row_step = row_steps[direction];
            const int column_step = column_steps[direction];
            const int next_row = row + row_step;
            const int next_column = column + column_step;
            if (next_row < 0 || next_row >= size || next_column < 0 || next_column >= size) {
                continue;
            }
            if (grid[next_row][next_column] == '#') {
                continue;
            }
            if (row_step != 0 && column_step != 0 &&
                (grid[row + row_step][column] == '#' || grid[row][column + column_step] == '#')) {
                continue;
            }
            if (discovered[next_row][next_column]) {
                continue;
            }

            discovered[next_row][next_column] = true;
            parent_rows[next_row][next_column] = row;
            parent_columns[next_row][next_column] = column;
            queue_rows[queue_tail] = next_row;
            queue_columns[queue_tail++] = next_column;
        }
    }

    int path_rows[size * size];
    int path_columns[size * size];
    int path_count = 0;
    if (discovered[size - 1][size - 1]) {
        int row = size - 1;
        int column = size - 1;
        while (row != -1 && column != -1) {
            path_rows[path_count] = row;
            path_columns[path_count++] = column;
            const int previous_row = parent_rows[row][column];
            const int previous_column = parent_columns[row][column];
            row = previous_row;
            column = previous_column;
        }
    }

    std::printf("{\\"path\\":[");
    for (int index = path_count - 1; index >= 0; --index) {
        std::printf("%s[%d,%d]", index == path_count - 1 ? "" : ",",
            path_rows[index], path_columns[index]);
    }
    std::printf("],\\"explored\\":[");
    for (int index = 0; index < explored_count; ++index) {
        std::printf("%s[%d,%d]", index == 0 ? "" : ",",
            explored_rows[index], explored_columns[index]);
    }
    std::printf("]}\\n");
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    static final String[] GRID = {
        "..###....", "....#....", ".#..#.#..", "....#.#..",
        "..###....", "....#....", ".#..#.#..", ".#.#..#..", "........."
    };
    static final int[][] DIRECTIONS = {
        {-1, 0}, {-1, 1}, {0, 1}, {1, 1},
        {1, 0}, {1, -1}, {0, -1}, {-1, -1}
    };

    static List<int[]> findPath() {
        int size = GRID.length;
        int[][] parentRow = new int[size][size];
        int[][] parentColumn = new int[size][size];
        boolean[][] seen = new boolean[size][size];
        for (int[] row : parentRow) Arrays.fill(row, -1);
        for (int[] row : parentColumn) Arrays.fill(row, -1);
        Queue<int[]> queue = new ArrayDeque<>();
        List<int[]> explored = new ArrayList<>();
        queue.add(new int[]{0, 0});
        seen[0][0] = true;

        while (!queue.isEmpty()) {
            int[] cell = queue.remove();
            int row = cell[0], column = cell[1];
            explored.add(cell);
            if (row == size - 1 && column == size - 1) break;
            for (int[] direction : DIRECTIONS) {
                int dr = direction[0], dc = direction[1];
                int nextRow = row + dr, nextColumn = column + dc;
                if (nextRow < 0 || nextRow >= size || nextColumn < 0 || nextColumn >= size) continue;
                if (GRID[nextRow].charAt(nextColumn) == '#') continue;
                if (dr != 0 && dc != 0 &&
                    (GRID[row + dr].charAt(column) == '#' || GRID[row].charAt(column + dc) == '#')) continue;
                if (seen[nextRow][nextColumn]) continue;
                seen[nextRow][nextColumn] = true;
                parentRow[nextRow][nextColumn] = row;
                parentColumn[nextRow][nextColumn] = column;
                queue.add(new int[]{nextRow, nextColumn});
            }
        }

        List<int[]> path = new ArrayList<>();
        if (seen[size - 1][size - 1]) {
            int row = size - 1, column = size - 1;
            while (row != -1 && column != -1) {
                path.add(new int[]{row, column});
                int previousRow = parentRow[row][column];
                int previousColumn = parentColumn[row][column];
                row = previousRow;
                column = previousColumn;
            }
            Collections.reverse(path);
        }
        System.out.println("path: " + format(path));
        System.out.println("explored: " + format(explored));
        return path;
    }

    static String format(List<int[]> cells) {
        List<String> values = new ArrayList<>();
        for (int[] cell : cells) values.add(Arrays.toString(cell));
        return values.toString();
    }

    public static void main(String[] args) {
        findPath();
    }
}`,
    pascal: `{$mode objfpc}
program FindPath;
type
  TCell = record
    Row, Col: Integer;
  end;
const
  Grid: array[0..8] of string = (
    '..###....', '....#....', '.#..#.#..', '....#.#..',
    '..###....', '....#....', '.#..#.#..', '.#.#..#..', '.........'
  );
  Dr: array[0..7] of Integer = (-1, -1, 0, 1, 1, 1, 0, -1);
  Dc: array[0..7] of Integer = (0, 1, 1, 1, 0, -1, -1, -1);
var
  Queue, Path: array[0..80] of TCell;
  ParentRow, ParentCol: array[0..8, 0..8] of Integer;
  Seen: array[0..8, 0..8] of Boolean;
  Head, Tail, PathCount, Row, Col, NextRow, NextCol, I: Integer;
begin
  FillChar(Seen, SizeOf(Seen), 0);
  for Row := 0 to 8 do
    for Col := 0 to 8 do begin
      ParentRow[Row, Col] := -1;
      ParentCol[Row, Col] := -1;
    end;
  Head := 0; Tail := 1;
  Queue[0].Row := 0; Queue[0].Col := 0; Seen[0, 0] := True;
  while Head < Tail do begin
    Row := Queue[Head].Row; Col := Queue[Head].Col; Inc(Head);
    if (Row = 8) and (Col = 8) then Break;
    for I := 0 to 7 do begin
      NextRow := Row + Dr[I]; NextCol := Col + Dc[I];
      if (NextRow < 0) or (NextRow > 8) or (NextCol < 0) or (NextCol > 8) then Continue;
      if Grid[NextRow][NextCol + 1] = '#' then Continue;
      if (Dr[I] <> 0) and (Dc[I] <> 0) and
        ((Grid[Row + Dr[I]][Col + 1] = '#') or (Grid[Row][Col + Dc[I] + 1] = '#')) then Continue;
      if Seen[NextRow, NextCol] then Continue;
      Seen[NextRow, NextCol] := True;
      ParentRow[NextRow, NextCol] := Row;
      ParentCol[NextRow, NextCol] := Col;
      Queue[Tail].Row := NextRow; Queue[Tail].Col := NextCol; Inc(Tail);
    end;
  end;

  PathCount := 0;
  if Seen[8, 8] then begin
    Row := 8; Col := 8;
    while (Row <> -1) and (Col <> -1) do begin
      Path[PathCount].Row := Row; Path[PathCount].Col := Col; Inc(PathCount);
      NextRow := ParentRow[Row, Col]; NextCol := ParentCol[Row, Col];
      Row := NextRow; Col := NextCol;
    end;
  end;
  Write('Path in reverse: ');
  for I := 0 to PathCount - 1 do Write('(', Path[I].Row, ',', Path[I].Col, ') ');
  WriteLn;
end.`,
};

const modelCodeExamples = {
    python: {
        bubble: `values = [5, 2, 8, 1, 6, 3, 7]
for end in range(len(values) - 1, 0, -1):
    for index in range(end):
        if values[index] > values[index + 1]:
            values[index], values[index + 1] = values[index + 1], values[index]
print(values)`,
        "binary-search": `def lower_bound(values, target):
    low, high = 0, len(values)
    while low < high:
        middle = (low + high) // 2
        if values[middle] < target: low = middle + 1
        else: high = middle
    return low  # lower_bound

def upper_bound(values, target):
    low, high = 0, len(values)
    while low < high:
        middle = (low + high) // 2
        if values[middle] <= target: low = middle + 1
        else: high = middle
    return low  # upper_bound

def binary_search(values, target):
    index = lower_bound(values, target)
    return index < len(values) and values[index] == target

values = [3, 7, 10, 14, 18, 22, 27, 31, 35]
target = 22
print("lower_bound:", lower_bound(values, target))
print("upper_bound:", upper_bound(values, target))
print("binary_search:", binary_search(values, target))`,
        "merge-sort": `def merge_sort(values):
    if len(values) < 2:
        return values
    middle = len(values) // 2
    left = merge_sort(values[:middle])
    right = merge_sort(values[middle:])
    merged = []
    while left and right:
        merged.append(left.pop(0) if left[0] <= right[0] else right.pop(0))
    return merged + left + right

print(merge_sort([8, 3, 6, 1, 7, 2, 5, 4]))`,
        stack: `stack = [12, 7, 4]
stack.append(9)            # push
removed = stack.pop()      # pop
print("removed:", removed)
print("stack:", stack)`,
        queue: `from collections import deque

queue = deque([4, 8, 12])
queue.append(9)             # enqueue
removed = queue.popleft()   # dequeue
print("removed:", removed)
print("queue:", list(queue))`,
        graph: `from collections import deque

graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": ["F"], "F": []}
mode = "__MODE__"
frontier = deque(["A"]) if mode == "bfs" else ["A"]
seen, order = {"A"}, []
while frontier:
    node = frontier.popleft() if mode == "bfs" else frontier.pop()
    order.append(node)
    neighbors = graph[node] if mode == "bfs" else reversed(graph[node])
    for neighbor in neighbors:
        if neighbor not in seen:
            seen.add(neighbor)
            frontier.append(neighbor)
print(order)`,
        kruskal: `edges = [(1, "A", "C"), (2, "C", "F"), (3, "B", "E"), (4, "A", "B"), (5, "E", "F"), (6, "B", "D"), (7, "C", "E")]
parent = {v: v for v in "ABCDEF"}
def find(x):
    if parent[x] != x: parent[x] = find(parent[x])
    return parent[x]
total, chosen = 0, []
for weight, u, v in sorted(edges):
    ru, rv = find(u), find(v)
    if ru != rv:
        parent[ru] = rv
        chosen.append((u, v, weight)); total += weight
print("MST:", chosen, "total:", total)`,
        "hash-table": `buckets = [[] for _ in range(5)]
for key in [12, 7, 17, 22]:
    buckets[key % 5].append(key)  # chaining
key = 17
bucket = buckets[key % 5]
found = key in bucket
print("buckets:", buckets)
print("found:", found)`,
        bst: `class Node:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None

def insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    else:
        root.right = insert(root.right, value)
    return root

root = None
for value in [8, 3, 10, 1, 6, 14]:
    root = insert(root, value)
print("root:", root.value)`,
        dp: `dp = [0, 1]
for index in range(2, 11):
    dp.append(dp[index - 1] + dp[index - 2])
print("F(10):", dp[10])
print(dp)`,
        binary: `from itertools import product

length = 3
for bits in product("01", repeat=length):
    print("".join(bits))`,
        window: `values, width = [2, 1, 5, 1, 3, 2, 6, 1], 3
current = sum(values[:width])
best = current
for right in range(width, len(values)):
    current += values[right] - values[right - width]
    best = max(best, current)
print("maximum window sum:", best)`,
        modulo: `a, b, modulus = 17, 29, 12
result = ((a % modulus) + (b % modulus)) % modulus
print(f"({a} + {b}) mod {modulus} =", result)`,
        pointers: `values, target = [1, 3, 4, 6, 8, 10], 13
left, right = 0, len(values) - 1
while left < right:
    total = values[left] + values[right]
    if total == target:
        print(values[left], "+", values[right], "=", target)
        break
    if total < target:
        left += 1
    else:
        right -= 1`,
        "linked-list": `class Node:
    def __init__(self, value, next_node=None):
        self.value, self.next = value, next_node

def append(head, value):
    if head is None:
        return Node(value)
    current = head
    while current.next is not None:
        current = current.next
    current.next = Node(value)
    return head

def delete(head, value):
    if head is None:
        return None
    if head.value == value:
        return head.next
    current = head
    while current.next is not None and current.next.value != value:
        current = current.next
    if current.next is not None:
        current.next = current.next.next
    return head

def reverse(head):
    previous = None
    current = head
    while current is not None:
        next_node = current.next
        current.next = previous
        previous = current
        current = next_node
    return previous

head = Node(4, Node(8, Node(12)))
head = Node(2, head)  # prepend
current = head
while current:
    print(current.value, end=" -> ")
    current = current.next
print("None")`,
        "union-find": `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

    def connected(self, a, b):
        return self.find(a) == self.find(b)

dsu = DSU(6)
dsu.union(0, 1)
dsu.union(2, 3)
dsu.find(3)
dsu.union(1, 2)
print("connected(0, 3):", dsu.connected(0, 3))
dsu.union(4, 5)
print("connected(0, 5):", dsu.connected(0, 5))`,
    },
    cpp: {
        bubble: `#include <iostream>
#include <utility>
#include <vector>
int main() {
    std::vector<int> values{5, 2, 8, 1, 6, 3, 7};
    for (int end = values.size() - 1; end > 0; --end)
        for (int i = 0; i < end; ++i)
            if (values[i] > values[i + 1]) std::swap(values[i], values[i + 1]);
    for (int value : values) std::cout << value << " ";
}`,
        "binary-search": `#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{3, 7, 10, 14, 18, 22, 27, 31, 35};
    int target = 22;
    int low = 0, high = static_cast<int>(values.size());
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (values[mid] < target) low = mid + 1;
        else high = mid;
    }
    int first = low;
    low = 0; high = static_cast<int>(values.size());
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (values[mid] <= target) low = mid + 1;
        else high = mid;
    }
    int after = low;
    bool found = first < values.size() && values[first] == target;
    std::cout << "lower_bound: " << first << '\\n'
              << "upper_bound: " << after << '\\n'
              << std::boolalpha << "binary_search: " << found;
}`,
        "merge-sort": `#include <algorithm>
#include <iostream>
#include <vector>
void mergeSort(std::vector<int>& a, int left, int right) {
    if (right - left < 2) return;
    int mid = left + (right - left) / 2;
    mergeSort(a, left, mid); mergeSort(a, mid, right);
    std::inplace_merge(a.begin() + left, a.begin() + mid, a.begin() + right);
}
int main() {
    std::vector<int> values{8, 3, 6, 1, 7, 2, 5, 4};
    mergeSort(values, 0, values.size());
    for (int value : values) std::cout << value << " ";
}`,
        stack: `#include <iostream>
#include <initializer_list>
#include <stack>
int main() {
    std::stack<int> values;
    for (int value : {12, 7, 4}) values.push(value);
    values.push(9);                 // push
    int removed = values.top();     // pop
    values.pop();
    std::cout << "removed: " << removed << ", size: " << values.size();
}`,
        queue: `#include <iostream>
#include <initializer_list>
#include <queue>
int main() {
    std::queue<int> values;
    for (int value : {4, 8, 12}) values.push(value);
    values.push(9);                 // enqueue
    int removed = values.front();   // dequeue
    values.pop();
    std::cout << "removed: " << removed << ", next: " << values.front();
}`,
        graph: `#include <algorithm>
#include <iostream>
#include <map>
#include <vector>
int main() {
    const bool useBfs = __MODE_BFS__;
    std::map<char, std::vector<char>> graph{{'A', {'B','C'}}, {'B', {'D','E'}},
        {'C', {'F'}}, {'D', {}}, {'E', {'F'}}, {'F', {}}};
    std::vector<char> frontier{'A'}, seen{'A'};
    std::size_t head = 0;
    while (useBfs ? head < frontier.size() : !frontier.empty()) {
        char node = useBfs ? frontier[head++] : frontier.back();
        if (!useBfs) frontier.pop_back();
        std::cout << node << " ";
        auto neighbors = graph[node];
        if (!useBfs) std::reverse(neighbors.begin(), neighbors.end());
        for (char next : neighbors) if (std::find(seen.begin(), seen.end(), next) == seen.end()) {
            seen.push_back(next); frontier.push_back(next);
        }
    }
}`,
        kruskal: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
struct Edge { int u, v, w; };
int main() {
    std::vector<Edge> e{{0,2,1},{2,5,2},{1,4,3},{0,1,4},{4,5,5},{1,3,6},{2,4,7}};
    std::sort(e.begin(), e.end(), [](auto a, auto b){ return a.w < b.w; });
    std::vector<int> p(6); std::iota(p.begin(), p.end(), 0);
    auto find = [&](auto&& self, int x) -> int { return p[x] == x ? x : p[x] = self(self, p[x]); };
    int total = 0, count = 0;
    for (auto edge : e) { int a=find(find,edge.u), b=find(find,edge.v); if (a != b) { p[a]=b; total+=edge.w; ++count; std::cout<<edge.u<<'-'<<edge.v<<' '; if(count==5) break; } }
    std::cout << "total=" << total;
}`,
        "hash-table": `#include <iostream>
#include <algorithm>
#include <vector>
int main() {
    std::vector<std::vector<int>> buckets(5);
    for (int key : {12, 7, 17, 22}) buckets[key % 5].push_back(key);
    for (int index = 0; index < buckets.size(); ++index) {
        std::cout << index << ": ";
        for (int key : buckets[index]) std::cout << key << " ";
        std::cout << std::endl;
    }
    int key = 17;
    bool found = std::find(buckets[key % 5].begin(), buckets[key % 5].end(), key) != buckets[key % 5].end();
    std::cout << "found: " << found;
}`,
        bst: `#include <iostream>
struct Node { int value; Node *left = nullptr, *right = nullptr; };
void insert(Node*& root, int value) {
    if (!root) root = new Node{value};
    else if (value < root->value) insert(root->left, value);
    else insert(root->right, value);
}
int main() {
    Node* root = nullptr;
    for (int value : {8, 3, 10, 1, 6, 14}) insert(root, value);
    std::cout << "root: " << root->value;
}`,
        dp: `#include <iostream>
#include <vector>
int main() {
    std::vector<int> dp(11);
    dp[0] = 0; dp[1] = 1;
    for (int i = 2; i <= 10; ++i) dp[i] = dp[i - 1] + dp[i - 2];
    std::cout << "F(10): " << dp[10];
}`,
        binary: `#include <iostream>
#include <bitset>
#include <string>
int main() {
    int length = 3;
    for (int value = 0; value < (1 << length); ++value)
        std::cout << std::bitset<3>(value) << std::endl;
}`,
        window: `#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{2, 1, 5, 1, 3, 2, 6, 1};
    int width = 3, current = 0;
    for (int i = 0; i < width; ++i) current += values[i];
    int best = current;
    for (int right = width; right < values.size(); ++right) {
        current += values[right] - values[right - width];
        best = std::max(best, current);
    }
    std::cout << "maximum window sum: " << best;
}`,
        modulo: `#include <iostream>
int main() {
    int a = 17, b = 29, modulus = 12;
    int result = ((a % modulus) + (b % modulus)) % modulus;
    std::cout << "(" << a << " + " << b << ") mod " << modulus << " = " << result;
}`,
        pointers: `#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{1, 3, 4, 6, 8, 10};
    int target = 13, left = 0, right = values.size() - 1;
    while (left < right) {
        int sum = values[left] + values[right];
        if (sum == target) { std::cout << values[left] << " + " << values[right]; break; }
        if (sum < target) ++left; else --right;
    }
}`,
        "linked-list": `#include <iostream>
struct Node { int value; Node* next; };
void append(Node*& head, int value) {
    if (!head) { head = new Node{value, nullptr}; return; }
    Node* current = head;
    while (current->next) current = current->next;
    current->next = new Node{value, nullptr};
}
void erase(Node*& head, int value) {
    Node** current = &head;
    while (*current && (*current)->value != value) current = &(*current)->next;
    if (*current) { Node* removed = *current; *current = removed->next; delete removed; }
}
void reverse(Node*& head) {
    Node* previous = nullptr;
    Node* current = head;
    while (current) {
        Node* next = current->next;
        current->next = previous;
        previous = current;
        current = next;
    }
    head = previous;
}
int main() {
    Node third{12, nullptr}, second{8, &third}, first{4, &second};
    Node* head = &first;
    Node added{2, head};          // prepend
    head = &added;
    for (Node* node = head; node; node = node->next)
        std::cout << node->value << " -> ";
    std::cout << "nullptr";
}`,
        "union-find": `#include <iostream>
#include <numeric>
#include <utility>
#include <vector>
struct DSU {
    std::vector<int> parent, size;
    explicit DSU(int n) : parent(n), size(n, 1) { std::iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) std::swap(a, b);
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    bool connected(int a, int b) { return find(a) == find(b); }
};
int main() {
    DSU dsu(6);
    dsu.unite(0, 1);
    dsu.unite(2, 3);
    dsu.find(3);
    dsu.unite(1, 2);
    std::cout << std::boolalpha << dsu.connected(0, 3) << '\\n';
    dsu.unite(4, 5);
    std::cout << dsu.connected(0, 5);
}`
    },
    java: {
    bubble: `import java.util.Arrays;
class Main {
    public static void main(String[] args) {
    int[] values = {5, 2, 8, 1, 6, 3, 7};
    for (int end = values.length - 1; end > 0; end--)
        for (int i = 0; i < end; i++)
            if (values[i] > values[i + 1]) {
                int temp = values[i]; values[i] = values[i + 1]; values[i + 1] = temp;
            }
    System.out.println(Arrays.toString(values));
    }
}`,
    "binary-search": `import java.util.Arrays;
class Main {
    static int lowerBound(int[] a, int x) {
        int low = 0, high = a.length;
        while (low < high) { int mid = low + (high - low) / 2; if (a[mid] < x) low = mid + 1; else high = mid; }
        return low; // lower_bound
    }
    static int upperBound(int[] a, int x) {
        int low = 0, high = a.length;
        while (low < high) { int mid = low + (high - low) / 2; if (a[mid] <= x) low = mid + 1; else high = mid; }
        return low; // upper_bound
    }
    static boolean binarySearch(int[] a, int x) { int i = lowerBound(a, x); return i < a.length && a[i] == x; }
    public static void main(String[] args) {
        int[] a = {3, 7, 10, 14, 18, 22, 27, 31, 35}; int x = 22;
        System.out.println("lower_bound: " + lowerBound(a, x));
        System.out.println("upper_bound: " + upperBound(a, x));
        System.out.println("binary_search: " + binarySearch(a, x));
    }
}`,
    "merge-sort": `import java.util.Arrays;
class Main {
    static int[] sort(int[] values) {
    if (values.length < 2) return values;
    int middle = values.length / 2;
    int[] left = sort(Arrays.copyOfRange(values, 0, middle));
    int[] right = sort(Arrays.copyOfRange(values, middle, values.length));
    int[] merged = new int[values.length];
    int i = 0, j = 0, k = 0;
    while (i < left.length && j < right.length)
        merged[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    while (i < left.length) merged[k++] = left[i++];
    while (j < right.length) merged[k++] = right[j++];
    return merged;
    }
    public static void main(String[] args) {
    System.out.println(Arrays.toString(sort(new int[]{8, 3, 6, 1, 7, 2, 5, 4})));
    }
}`,
    stack: `import java.util.ArrayDeque;
class Main {
    public static void main(String[] args) {
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    for (int value : new int[]{12, 7, 4}) stack.push(value);
    stack.push(9);
    int removed = stack.pop();
    System.out.println("removed: " + removed + ", stack: " + stack);
    }
}`,
    queue: `import java.util.ArrayDeque;
class Main {
    public static void main(String[] args) {
    ArrayDeque<Integer> queue = new ArrayDeque<>();
    for (int value : new int[]{4, 8, 12}) queue.addLast(value);
    queue.addLast(9);
    int removed = queue.removeFirst();
    System.out.println("removed: " + removed + ", queue: " + queue);
    }
}`,
    graph: `import java.util.*;
class Main {
    public static void main(String[] args) {
    Map<String, List<String>> graph = Map.of(
        "A", List.of("B", "C"), "B", List.of("D", "E"), "C", List.of("F"),
        "D", List.of(), "E", List.of("F"), "F", List.of());
    String mode = "__MODE__";
    Deque<String> frontier = new ArrayDeque<>();
    Set<String> seen = new HashSet<>();
    List<String> order = new ArrayList<>();
    frontier.add("A"); seen.add("A");
    while (!frontier.isEmpty()) {
        String node = mode.equals("bfs") ? frontier.removeFirst() : frontier.removeLast();
        order.add(node);
        List<String> neighbors = graph.get(node);
        for (int i = mode.equals("bfs") ? 0 : neighbors.size() - 1;
             mode.equals("bfs") ? i < neighbors.size() : i >= 0;
             i += mode.equals("bfs") ? 1 : -1) {
            String next = neighbors.get(i);
            if (seen.add(next)) frontier.addLast(next);
        }
    }
    System.out.println(order);
    }
}`,
    kruskal: `import java.util.*;
class Main {
    static int find(int[] p, int x) { if (p[x] != x) p[x] = find(p, p[x]); return p[x]; }
    public static void main(String[] args) {
        int[][] edges = {{0,2,1},{2,5,2},{1,4,3},{0,1,4},{4,5,5},{1,3,6},{2,4,7}};
        Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
        int[] parent = {0,1,2,3,4,5}; int total = 0, count = 0;
        for (int[] e : edges) { int a=find(parent,e[0]), b=find(parent,e[1]); if(a!=b) { parent[a]=b; total+=e[2]; count++; System.out.println(e[0]+"-"+e[1]+" w="+e[2]); if(count==5) break; } }
        System.out.println("total=" + total);
    }
}`,
    "hash-table": `import java.util.*;
class Main {
    public static void main(String[] args) {
    List<List<Integer>> buckets = new ArrayList<>();
    for (int i = 0; i < 5; i++) buckets.add(new ArrayList<>());
    for (int key : new int[]{12, 7, 17, 22}) buckets.get(key % 5).add(key);
    int key = 17;
    System.out.println("buckets: " + buckets);
    System.out.println("found: " + buckets.get(key % 5).contains(key));
    }
}`,
    bst: `class Main {
    static class Node { int value; Node left, right; Node(int value) { this.value = value; } }
    static Node insert(Node root, int value) {
    if (root == null) return new Node(value);
    if (value < root.value) root.left = insert(root.left, value);
    else root.right = insert(root.right, value);
    return root;
    }
    public static void main(String[] args) {
    Node root = null;
    for (int value : new int[]{8, 3, 10, 1, 6, 14}) root = insert(root, value);
    System.out.println("root: " + root.value);
    }
}`,
    dp: `class Main {
    public static void main(String[] args) {
    int[] dp = new int[11];
    dp[0] = 0; dp[1] = 1;
    for (int i = 2; i <= 10; i++) dp[i] = dp[i - 1] + dp[i - 2];
    System.out.println("F(10): " + dp[10]);
    }
}`,
    binary: `class Main {
    public static void main(String[] args) {
    int length = 3;
    for (int value = 0; value < (1 << length); value++)
        System.out.printf("%" + length + "s%n", Integer.toBinaryString(value).replace(' ', '0'));
    }
}`,
    window: `class Main {
    public static void main(String[] args) {
    int[] values = {2, 1, 5, 1, 3, 2, 6, 1};
    int width = 3, current = 0;
    for (int i = 0; i < width; i++) current += values[i];
    int best = current;
    for (int right = width; right < values.length; right++) {
        current += values[right] - values[right - width];
        best = Math.max(best, current);
    }
    System.out.println("maximum window sum: " + best);
    }
}`,
    modulo: `class Main {
    public static void main(String[] args) {
    int a = 17, b = 29, modulus = 12;
    int result = ((a % modulus) + (b % modulus)) % modulus;
    System.out.println("(" + a + " + " + b + ") mod " + modulus + " = " + result);
    }
}`,
    pointers: `class Main {
    public static void main(String[] args) {
    int[] values = {1, 3, 4, 6, 8, 10};
    int target = 13, left = 0, right = values.length - 1;
    while (left < right) {
        int sum = values[left] + values[right];
        if (sum == target) { System.out.println(values[left] + " + " + values[right]); break; }
        if (sum < target) left++; else right--;
    }
    }
}`,
    "linked-list": `class Main {
    static class Node { int value; Node next; Node(int value, Node next) { this.value = value; this.next = next; } }
    static Node append(Node head, int value) {
    if (head == null) return new Node(value, null);
    Node current = head;
    while (current.next != null) current = current.next;
    current.next = new Node(value, null);
    return head;
    }
    static Node delete(Node head, int value) {
    if (head == null) return null;
    if (head.value == value) return head.next;
    Node current = head;
    while (current.next != null && current.next.value != value) current = current.next;
    if (current.next != null) current.next = current.next.next;
    return head;
    }
    static Node reverse(Node head) {
    Node previous = null, current = head;
    while (current != null) {
        Node next = current.next;
        current.next = previous;
        previous = current;
        current = next;
    }
    return previous;
    }
    public static void main(String[] args) {
    Node head = new Node(4, new Node(8, new Node(12, null)));
    head = new Node(2, head);
    for (Node node = head; node != null; node = node.next) System.out.print(node.value + " -> ");
    System.out.println("null");
    }
}`,
        "union-find": `class DSU {
    int[] parent, size;
    DSU(int n) {
        parent = new int[n]; size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    boolean union(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int temp = a; a = b; b = temp; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    boolean connected(int a, int b) { return find(a) == find(b); }
}
class Main {
    public static void main(String[] args) {
        DSU dsu = new DSU(6);
        dsu.union(0, 1);
        dsu.union(2, 3);
        dsu.find(3);
        dsu.union(1, 2);
        System.out.println(dsu.connected(0, 3));
        dsu.union(4, 5);
        System.out.println(dsu.connected(0, 5));
    }
}`
    },
    pascal: {
        kruskal: `{$mode objfpc}
program KruskalMST;
const N = 6; M = 7;
type TEdge = record U, V, Weight: Integer; end;
var Edges: array[1..M] of TEdge;
    Parent, Size: array[0..N - 1] of Integer;
    I, Total, Chosen, Temp: Integer;
    SwapEdge: TEdge;
function Find(X: Integer): Integer;
begin
  if Parent[X] <> X then Parent[X] := Find(Parent[X]);
  Find := Parent[X];
end;
procedure Union(A, B: Integer);
var RootA, RootB, SwapValue: Integer;
begin
  RootA := Find(A); RootB := Find(B);
  if RootA = RootB then Exit;
  if Size[RootA] < Size[RootB] then begin
    SwapValue := RootA; RootA := RootB; RootB := SwapValue;
  end;
  Parent[RootB] := RootA;
  Inc(Size[RootA], Size[RootB]);
end;
begin
  Edges[1].U := 0; Edges[1].V := 2; Edges[1].Weight := 1;
  Edges[2].U := 2; Edges[2].V := 5; Edges[2].Weight := 2;
  Edges[3].U := 1; Edges[3].V := 4; Edges[3].Weight := 3;
  Edges[4].U := 0; Edges[4].V := 1; Edges[4].Weight := 4;
  Edges[5].U := 4; Edges[5].V := 5; Edges[5].Weight := 5;
  Edges[6].U := 1; Edges[6].V := 3; Edges[6].Weight := 6;
  Edges[7].U := 2; Edges[7].V := 4; Edges[7].Weight := 7;
  for I := 1 to M do begin
    Temp := I;
    while (Temp > 1) and (Edges[Temp].Weight < Edges[Temp - 1].Weight) do begin
      SwapEdge := Edges[Temp]; Edges[Temp] := Edges[Temp - 1];
      Edges[Temp - 1] := SwapEdge; Dec(Temp);
    end;
  end;
  for I := 0 to N - 1 do begin Parent[I] := I; Size[I] := 1; end;
  Total := 0; Chosen := 0;
  for I := 1 to M do
    if Find(Edges[I].U) <> Find(Edges[I].V) then begin
      Union(Edges[I].U, Edges[I].V);
      Inc(Total, Edges[I].Weight); Inc(Chosen);
      WriteLn(Edges[I].U, ' - ', Edges[I].V, ' (w=', Edges[I].Weight, ')');
      if Chosen = N - 1 then Break;
    end;
  WriteLn('MST total: ', Total);
end.`,
    bubble: `{$mode objfpc}
program BubbleSort;
var
  Values: array[0..6] of Integer = (5, 2, 8, 1, 6, 3, 7);
  I, J, Temp: Integer;
begin
  for I := High(Values) downto 1 do
    for J := 0 to I - 1 do
      if Values[J] > Values[J + 1] then begin
    Temp := Values[J]; Values[J] := Values[J + 1]; Values[J + 1] := Temp;
      end;
  for I := Low(Values) to High(Values) do Write(Values[I], ' ');
  WriteLn;
end.`,
    "binary-search": `{$mode objfpc}
program BinarySearch;
type TIntArray = array[0..8] of Integer;
const Values: TIntArray = (3, 7, 10, 14, 18, 22, 27, 31, 35);
function LowerBound(const A: TIntArray; N, X: Integer): Integer;
var L, R, M: Integer;
begin L := 0; R := N; while L < R do begin M := L + (R-L) div 2; if A[M] < X then L := M+1 else R := M; end; LowerBound := L; end;
function UpperBound(const A: TIntArray; N, X: Integer): Integer;
var L, R, M: Integer;
begin L := 0; R := N; while L < R do begin M := L + (R-L) div 2; if A[M] <= X then L := M+1 else R := M; end; UpperBound := L; end;
function BinarySearch(const A: TIntArray; N, X: Integer): Boolean;
var I: Integer;
begin I := LowerBound(A, N, X); BinarySearch := (I < N) and (A[I] = X); end;
var Target: Integer;
begin
  Target := 22;
  WriteLn('lower_bound: ', LowerBound(Values, 9, Target));
  WriteLn('upper_bound: ', UpperBound(Values, 9, Target));
  WriteLn('binary_search: ', BinarySearch(Values, 9, Target));
end.`,
    "merge-sort": `{$mode objfpc}
program MergeSort;
type TIntArray = array of Integer;
var Values, Sorted: TIntArray; I: Integer;
function Sort(Values: TIntArray): TIntArray;
var Middle, I, J, K: Integer; Left, Right: TIntArray;
begin
  if Length(Values) < 2 then Exit(Values);
  Middle := Length(Values) div 2;
  Left := Copy(Values, 0, Middle);
  Right := Copy(Values, Middle, Length(Values) - Middle);
  Left := Sort(Left); Right := Sort(Right); SetLength(Result, Length(Values));
  I := 0; J := 0; K := 0;
  while (I < Length(Left)) and (J < Length(Right)) do begin
    if Left[I] <= Right[J] then begin Result[K] := Left[I]; Inc(I); end
    else begin Result[K] := Right[J]; Inc(J); end;
    Inc(K);
  end;
  while I < Length(Left) do begin Result[K] := Left[I]; Inc(I); Inc(K); end;
  while J < Length(Right) do begin Result[K] := Right[J]; Inc(J); Inc(K); end;
end;
begin
  SetLength(Values, 8);
  Values[0] := 8; Values[1] := 3; Values[2] := 6; Values[3] := 1;
  Values[4] := 7; Values[5] := 2; Values[6] := 5; Values[7] := 4;
  Sorted := Sort(Values);
  for I := 0 to High(Sorted) do Write(Sorted[I], ' ');
  WriteLn;
end.`,
    stack: `{$mode objfpc}
program StackDemo;
var Stack: array[0..9] of Integer; Top, Removed: Integer;
begin
  Top := 0; Stack[Top] := 12; Inc(Top); Stack[Top] := 7; Inc(Top);
  Stack[Top] := 4; Inc(Top);
  Stack[Top] := 9; Inc(Top); { push }
  Dec(Top); Removed := Stack[Top]; { pop }
  WriteLn('removed: ', Removed, ', remaining: ', Top);
end.`,
    queue: `{$mode objfpc}
program QueueDemo;
var Queue: array[0..9] of Integer; Head, Tail, Removed, I: Integer;
begin
  Head := 0; Tail := 0;
  for I := 0 to 2 do begin Queue[Tail] := (I + 1) * 4; Inc(Tail); end;
  Queue[Tail] := 9; Inc(Tail); { enqueue }
  Removed := Queue[Head]; Inc(Head); { dequeue }
  WriteLn('removed: ', Removed, ', next: ', Queue[Head]);
end.`,
    graph: `{$mode objfpc}
program GraphTraversal;
var
  Graph: array[0..5, 0..5] of Boolean;
  Frontier, Order: array[0..5] of Char;
  Seen: array['A'..'F'] of Boolean;
  Mode: string;
  Head, Tail, I, NodeIndex, NextIndex: Integer;
  Node, NextNode: Char;
begin
  Graph[0,1] := True; Graph[0,2] := True; Graph[1,3] := True;
  Graph[1,4] := True; Graph[2,5] := True; Graph[4,5] := True;
  Mode := '__MODE__'; Head := 0; Tail := 1; Frontier[0] := 'A'; Seen['A'] := True;
  while Head < Tail do begin
    if Mode = 'bfs' then begin Node := Frontier[Head]; Inc(Head); end
    else begin Dec(Tail); Node := Frontier[Tail]; end;
    Write(Node, ' '); NodeIndex := Ord(Node) - Ord('A');
    for I := 0 to 5 do begin
      if Mode = 'bfs' then NextIndex := I else NextIndex := 5 - I;
      if Graph[NodeIndex, NextIndex] then begin
    NextNode := Chr(Ord('A') + NextIndex);
    if not Seen[NextNode] then begin
      Seen[NextNode] := True; Frontier[Tail] := NextNode; Inc(Tail);
    end;
      end;
    end;
  end;
  WriteLn;
end.`,
    "hash-table": `{$mode objfpc}
program HashTable;
var Buckets: array[0..4, 0..4] of Integer;
    Counts: array[0..4] of Integer;
    Keys: array[0..3] of Integer = (12, 7, 17, 22);
    I, Key, Bucket: Integer;
    Found: Boolean;
begin
  for I := 0 to High(Keys) do begin
    Bucket := Keys[I] mod 5;
    Buckets[Bucket, Counts[Bucket]] := Keys[I]; Inc(Counts[Bucket]);
  end;
  Key := 17; Bucket := Key mod 5; Found := False;
  for I := 0 to Counts[Bucket] - 1 do
    if Buckets[Bucket, I] = Key then Found := True;
  WriteLn('bucket ', Bucket, ', found: ', Found);
end.`,
    bst: `{$mode objfpc}
program BinarySearchTree;
type PNode = ^TNode;
     TNode = record Value: Integer; Left, Right: PNode; end;
var Root: PNode; Values: array[0..5] of Integer = (8, 3, 10, 1, 6, 14); I: Integer;
procedure Insert(var Node: PNode; Value: Integer);
begin
  if Node = nil then begin New(Node); Node^.Value := Value; Node^.Left := nil; Node^.Right := nil; end
  else if Value < Node^.Value then Insert(Node^.Left, Value)
  else Insert(Node^.Right, Value);
end;
begin
  Root := nil;
  for I := 0 to High(Values) do Insert(Root, Values[I]);
  WriteLn('root: ', Root^.Value);
end.`,
    dp: `{$mode objfpc}
program FibonacciDP;
var DP: array[0..10] of Integer; I: Integer;
begin
  DP[0] := 0; DP[1] := 1;
  for I := 2 to 10 do DP[I] := DP[I - 1] + DP[I - 2];
  WriteLn('F(10): ', DP[10]);
end.`,
    binary: `{$mode objfpc}
program BinaryStrings;
var Value, Bit: Integer;
begin
  for Value := 0 to 7 do begin
    for Bit := 2 downto 0 do Write((Value shr Bit) and 1);
    WriteLn;
  end;
end.`,
    window: `{$mode objfpc}
program SlidingWindow;
const Values: array[0..7] of Integer = (2, 1, 5, 1, 3, 2, 6, 1);
var Width, Current, Best, Right, I: Integer;
begin
  Width := 3; Current := 0;
  for I := 0 to Width - 1 do Inc(Current, Values[I]);
  Best := Current;
  for Right := Width to High(Values) do begin
    Inc(Current, Values[Right] - Values[Right - Width]);
    if Current > Best then Best := Current;
  end;
  WriteLn('maximum window sum: ', Best);
end.`,
    modulo: `{$mode objfpc}
program ModularArithmetic;
var A, B, Modulus, ResultValue: Integer;
begin
  A := 17; B := 29; Modulus := 12;
  ResultValue := ((A mod Modulus) + (B mod Modulus)) mod Modulus;
  WriteLn('(', A, ' + ', B, ') mod ', Modulus, ' = ', ResultValue);
end.`,
    pointers: `{$mode objfpc}
program TwoPointers;
const Values: array[0..5] of Integer = (1, 3, 4, 6, 8, 10);
var Target, Left, Right, Total: Integer;
begin
  Target := 13; Left := Low(Values); Right := High(Values);
  while Left < Right do begin
    Total := Values[Left] + Values[Right];
    if Total = Target then begin WriteLn(Values[Left], ' + ', Values[Right]); Break; end;
    if Total < Target then Inc(Left) else Dec(Right);
  end;
end.`,
    "linked-list": `{$mode objfpc}
program LinkedList;
type PNode = ^TNode;
     TNode = record Value: Integer; Next: PNode; end;
var Head, Current, Added: PNode;
procedure Append(var First: PNode; Value: Integer);
var Node: PNode;
begin
  New(Node); Node^.Value := Value; Node^.Next := nil;
  if First = nil then begin First := Node; Exit; end;
  Current := First;
  while Current^.Next <> nil do Current := Current^.Next;
  Current^.Next := Node;
end;
procedure Delete(var First: PNode; Value: Integer);
var Node: PNode;
begin
  if First = nil then Exit;
  if First^.Value = Value then begin Node := First; First := First^.Next; Dispose(Node); Exit; end;
  Current := First;
  while (Current^.Next <> nil) and (Current^.Next^.Value <> Value) do Current := Current^.Next;
  if Current^.Next <> nil then begin Node := Current^.Next; Current^.Next := Node^.Next; Dispose(Node); end;
end;
procedure Reverse(var First: PNode);
var Previous, Node, NextNode: PNode;
begin
  Previous := nil; Node := First;
  while Node <> nil do begin
    NextNode := Node^.Next;
    Node^.Next := Previous;
    Previous := Node; Node := NextNode;
  end;
  First := Previous;
end;
begin
  New(Head); Head^.Value := 4; New(Head^.Next);
  Head^.Next^.Value := 8; New(Head^.Next^.Next);
  Head^.Next^.Next^.Value := 12; Head^.Next^.Next^.Next := nil;
  New(Added); Added^.Value := 2; Added^.Next := Head; Head := Added;
  Current := Head;
  while Current <> nil do begin Write(Current^.Value, ' -> '); Current := Current^.Next; end;
  WriteLn('nil');
end.`,
        "union-find": `{$mode objfpc}
program UnionFindDemo;
const N = 6;
var Parent, Size: array[0..N - 1] of Integer;
    I: Integer;
function DSUFind(X: Integer): Integer;
begin
  if Parent[X] <> X then Parent[X] := DSUFind(Parent[X]);
  DSUFind := Parent[X];
end;
procedure DSUUnion(A, B: Integer);
var RootA, RootB, Temp: Integer;
begin
  RootA := DSUFind(A); RootB := DSUFind(B);
  if RootA = RootB then Exit;
  if Size[RootA] < Size[RootB] then begin Temp := RootA; RootA := RootB; RootB := Temp; end;
  Parent[RootB] := RootA;
  Inc(Size[RootA], Size[RootB]);
end;
function DSUConnected(A, B: Integer): Boolean;
begin
  DSUConnected := DSUFind(A) = DSUFind(B);
end;
begin
  for I := 0 to N - 1 do begin Parent[I] := I; Size[I] := 1; end;
  DSUUnion(0, 1);
  DSUUnion(2, 3);
  DSUFind(3);
  DSUUnion(1, 2);
  WriteLn(DSUConnected(0, 3));
  DSUUnion(4, 5);
  WriteLn(DSUConnected(0, 5));
end.`
    }
};

const advancedModelIds = [
    "recursion", "backtracking", "quick-sort", "counting-sort", "heap",
    "divide-conquer",
    "max-heap", "min-heap", "priority-max", "priority-min", "top-k", "segment-tree",
    "brute-force", "sentinel-search"
];
const dijkstraCodeExamples = {
    python: `import heapq
graph = {"A": [("B", 4), ("C", 2)], "B": [("D", 5)], "C": [("B", 1), ("F", 7)], "D": [("E", 2)], "E": [("F", 1)], "F": []}
dist = {v: float("inf") for v in graph}; dist["A"] = 0
heap = [(0, "A")]
while heap:
    cost, u = heapq.heappop(heap)
    if cost != dist[u]: continue
    for v, weight in graph[u]:
        if cost + weight < dist[v]:
            dist[v] = cost + weight; heapq.heappush(heap, (dist[v], v))
print(dist)`,
    cpp: `#include <iostream>\n#include <queue>\n#include <vector>\n#include <climits>\nint main() {\n std::vector<std::vector<std::pair<int,int>>> g(6);\n auto add=[&](int a,int b,int w){g[a].push_back({b,w});};\n add(0,1,4); add(0,2,2); add(2,1,1); add(1,3,5); add(3,4,2); add(4,5,1); add(2,5,7);\n std::vector<int>d(6,INT_MAX); d[0]=0; using P=std::pair<int,int>;\n std::priority_queue<P,std::vector<P>,std::greater<P>> q; q.push({0,0});\n while(!q.empty()){auto [cost,u]=q.top();q.pop();if(cost!=d[u])continue;\n  for(auto [v,w]:g[u])if(cost+w<d[v]){d[v]=cost+w;q.push({d[v],v});}}\n for(int x:d)std::cout<<x<<" ";\n}`,
    java: `import java.util.*;\nclass Main { public static void main(String[] args) {\n int[][][] g={{{1,4},{2,2}},{{3,5}},{{1,1},{5,7}},{{4,2}},{{5,1}},{}};\n int[] d=new int[6]; Arrays.fill(d,Integer.MAX_VALUE); d[0]=0;\n PriorityQueue<int[]> q=new PriorityQueue<>(Comparator.comparingInt(a->a[0])); q.add(new int[]{0,0});\n while(!q.isEmpty()){int[] c=q.poll();int cost=c[0],u=c[1];if(cost!=d[u])continue;\n  for(int[] e:g[u])if(cost+e[1]<d[e[0]]){d[e[0]]=cost+e[1];q.add(new int[]{d[e[0]],e[0]});}}\n System.out.println(Arrays.toString(d));\n}}`,
    pascal: `{$mode objfpc}\nprogram DijkstraDemo;\nconst N=6;\nvar D:array[0..N-1] of Integer; W:array[0..N-1,0..N-1] of Integer; Used:array[0..N-1] of Boolean; I,J,U,V,Best:Integer;\nbegin\n for I:=0 to N-1 do begin D[I]:=MaxInt; for J:=0 to N-1 do W[I,J]:=0; end; D[0]:=0;\n W[0,1]:=4;W[0,2]:=2;W[2,1]:=1;W[1,3]:=5;W[3,4]:=2;W[4,5]:=1;W[2,5]:=7;\n for I:=0 to N-1 do begin U:=-1;Best:=MaxInt;for J:=0 to N-1 do if (not Used[J]) and (D[J]<Best) then begin Best:=D[J];U:=J;end;\n  if U<0 then Break;Used[U]:=True;for V:=0 to N-1 do if (W[U,V]>0) and (D[U]+W[U,V]<D[V]) then D[V]:=D[U]+W[U,V];end;\n for I:=0 to N-1 do Write(D[I],' ');WriteLn;\nend.`
};

const minHeapPythonCode = `import heapq

values = [8, 3, 6, 2, 7, 1, 5, 4]
heap = []
for value in values:
    heapq.heappush(heap, value)
while heap:
    print(heapq.heappop(heap), end=" ")`;
const maxHeapPythonCode = `import heapq

values = [8, 3, 6, 2, 7, 1, 5, 4]
heap = []
for value in values:
    heapq.heappush(heap, -value)
while heap:
    print(-heapq.heappop(heap), end=" ")`;
const minHeapCppCode = `#include <functional>
#include <initializer_list>
#include <iostream>
#include <queue>
#include <vector>
int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> heap;
    for (int value : {8, 3, 6, 2, 7, 1, 5, 4}) heap.push(value);
    while (!heap.empty()) { std::cout << heap.top() << " "; heap.pop(); }
}`;
const maxHeapCppCode = `#include <initializer_list>
#include <iostream>
#include <queue>
int main() {
    std::priority_queue<int> heap;
    for (int value : {8, 3, 6, 2, 7, 1, 5, 4}) heap.push(value);
    while (!heap.empty()) { std::cout << heap.top() << " "; heap.pop(); }
}`;
const minHeapPascalCode = `{$mode objfpc}
program MinHeapDemo;
const Values: array[0..7] of Integer = (8, 3, 6, 2, 7, 1, 5, 4);
var Heap: array[1..32] of Integer;
    HeapSize, I: Integer;
procedure Push(Value: Integer);
var Index, ParentIndex, SwapValue: Integer;
begin
  Inc(HeapSize); Heap[HeapSize] := Value; Index := HeapSize;
  while Index > 1 do begin
    ParentIndex := Index div 2;
    if Heap[ParentIndex] <= Heap[Index] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[ParentIndex];
    Heap[ParentIndex] := SwapValue; Index := ParentIndex;
  end;
end;
function Pop: Integer;
var Index, Child, SwapValue: Integer;
begin
  Pop := Heap[1]; Heap[1] := Heap[HeapSize]; Dec(HeapSize); Index := 1;
  while Index * 2 <= HeapSize do begin
    Child := Index * 2;
    if (Child < HeapSize) and (Heap[Child + 1] < Heap[Child]) then Inc(Child);
    if Heap[Index] <= Heap[Child] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[Child]; Heap[Child] := SwapValue; Index := Child;
  end;
end;
begin
  HeapSize := 0;
  for I := Low(Values) to High(Values) do Push(Values[I]);
  while HeapSize > 0 do Write(Pop, ' ');
end.`;
const maxHeapPascalCode = `{$mode objfpc}
program MaxHeapDemo;
const Values: array[0..7] of Integer = (8, 3, 6, 2, 7, 1, 5, 4);
var Heap: array[1..32] of Integer;
    HeapSize, I: Integer;
procedure Push(Value: Integer);
var Index, ParentIndex, SwapValue: Integer;
begin
  Inc(HeapSize); Heap[HeapSize] := Value; Index := HeapSize;
  while Index > 1 do begin
    ParentIndex := Index div 2;
    if Heap[ParentIndex] >= Heap[Index] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[ParentIndex];
    Heap[ParentIndex] := SwapValue; Index := ParentIndex;
  end;
end;
function Pop: Integer;
var Index, Child, SwapValue: Integer;
begin
  Pop := Heap[1]; Heap[1] := Heap[HeapSize]; Dec(HeapSize); Index := 1;
  while Index * 2 <= HeapSize do begin
    Child := Index * 2;
    if (Child < HeapSize) and (Heap[Child + 1] > Heap[Child]) then Inc(Child);
    if Heap[Index] >= Heap[Child] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[Child]; Heap[Child] := SwapValue; Index := Child;
  end;
end;
begin
  HeapSize := 0;
  for I := Low(Values) to High(Values) do Push(Values[I]);
  while HeapSize > 0 do Write(Pop, ' ');
end.`;
const topKPascalCode = `{$mode objfpc}
program TopKHeap;
const Values: array[0..7] of Integer = (7, 2, 9, 4, 10, 3, 8, 1);
var Heap: array[1..8] of Integer;
    HeapSize, I, Removed: Integer;
procedure Push(Value: Integer);
var Index, ParentIndex, SwapValue: Integer;
begin
  Inc(HeapSize); Heap[HeapSize] := Value; Index := HeapSize;
  while Index > 1 do begin
    ParentIndex := Index div 2;
    if Heap[ParentIndex] <= Heap[Index] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[ParentIndex];
    Heap[ParentIndex] := SwapValue; Index := ParentIndex;
  end;
end;
function Pop: Integer;
var Index, Child, SwapValue: Integer;
begin
  Pop := Heap[1]; Heap[1] := Heap[HeapSize]; Dec(HeapSize); Index := 1;
  while Index * 2 <= HeapSize do begin
    Child := Index * 2;
    if (Child < HeapSize) and (Heap[Child + 1] < Heap[Child]) then Inc(Child);
    if Heap[Index] <= Heap[Child] then Break;
    SwapValue := Heap[Index]; Heap[Index] := Heap[Child]; Heap[Child] := SwapValue; Index := Child;
  end;
end;
begin
  HeapSize := 0;
  for I := Low(Values) to High(Values) do begin
    Push(Values[I]);
    if HeapSize > 3 then Removed := Pop;
  end;
  Write('Top 3: ');
  while HeapSize > 0 do Write(Pop, ' ');
end.`;
const minHeapJavaCode = `import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        int[] values = {8, 3, 6, 2, 7, 1, 5, 4};
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int value : values) heap.add(value);
        while (!heap.isEmpty()) System.out.print(heap.poll() + " ");
    }
}`;
const maxHeapJavaCode = `import java.util.Collections;
import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        int[] values = {8, 3, 6, 2, 7, 1, 5, 4};
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        for (int value : values) heap.add(value);
        while (!heap.isEmpty()) System.out.print(heap.poll() + " ");
    }
}`;
const topKJavaCode = `import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        int[] values = {7, 2, 9, 4, 10, 3, 8, 1};
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int value : values) {
            heap.add(value);
            if (heap.size() > 3) heap.poll();
        }
        System.out.println("Top 3: " + heap);
    }
}`;
const pascalCoreCodeExamples = {
    bubble: `{$mode objfpc}
program BubbleSort;
var A: array[0..6] of Integer = (5, 2, 8, 1, 6, 3, 7); I, J, T: Integer;
begin
  for I := High(A) downto 1 do for J := 0 to I - 1 do
    if A[J] > A[J + 1] then begin T := A[J]; A[J] := A[J + 1]; A[J + 1] := T; end;
  for I := Low(A) to High(A) do Write(A[I], ' ');
end.`,
    "binary-search": `{$mode objfpc}
program BinarySearch;
const A: array[0..8] of Integer = (3, 7, 10, 14, 18, 22, 27, 31, 35);
var L, R, M, Target: Integer;
begin
  Target := 22; L := Low(A); R := High(A);
  while L <= R do begin M := L + (R - L) div 2; if A[M] = Target then Break;
    if A[M] < Target then L := M + 1 else R := M - 1;
  end;
  if (L <= High(A)) and (A[M] = Target) then WriteLn('index: ', M) else WriteLn('index: -1');
end.`,
    "merge-sort": `{$mode objfpc}
program MergeSort;
type TIntArray = array of Integer;
var A: TIntArray; I: Integer;
procedure Sort(L, R: Integer);
var M, X, Y, K: Integer; T: TIntArray;
begin
  if L >= R then Exit; M := (L + R) div 2; Sort(L, M); Sort(M + 1, R);
  SetLength(T, R - L + 1); X := L; Y := M + 1; K := 0;
  while (X <= M) and (Y <= R) do begin
    if A[X] <= A[Y] then begin T[K] := A[X]; Inc(X); end else begin T[K] := A[Y]; Inc(Y); end; Inc(K);
  end;
  while X <= M do begin T[K] := A[X]; Inc(X); Inc(K); end;
  while Y <= R do begin T[K] := A[Y]; Inc(Y); Inc(K); end;
  for K := 0 to High(T) do A[L + K] := T[K];
end;
begin A := TIntArray.Create(8, 3, 6, 1, 7, 2, 5, 4); Sort(0, High(A));
  for I := 0 to High(A) do Write(A[I], ' ');
end.`,
    stack: `{$mode objfpc}
program StackDemo;
var A: array[1..8] of Integer; Top, I: Integer;
begin Top := 3; A[1] := 12; A[2] := 7; A[3] := 4; Inc(Top); A[Top] := 9;
  WriteLn('pop: ', A[Top]); Dec(Top); for I := 1 to Top do Write(A[I], ' ');
end.`,
    queue: `{$mode objfpc}
program QueueDemo;
var A: array[0..7] of Integer; Head, Tail, I: Integer;
begin Head := 0; Tail := 3; A[0] := 4; A[1] := 8; A[2] := 12;
  A[Tail] := 9; Inc(Tail); WriteLn('dequeue: ', A[Head]); Inc(Head);
  for I := Head to Tail - 1 do Write(A[I], ' ');
end.`,
    graph: `{$mode objfpc}
program GraphBFS;
const N = 6;
var Adj: array[0..N-1, 0..N-1] of Boolean; Q, Seen: array[0..N-1] of Integer;
    H, T, U, V: Integer;
begin
  Adj[0,1] := True; Adj[0,2] := True; Adj[1,3] := True; Adj[1,4] := True; Adj[2,5] := True; Adj[4,5] := True;
  H := 0; T := 1; Q[0] := 0; Seen[0] := 1;
  while H < T do begin U := Q[H]; Inc(H); Write(Chr(Ord('A') + U), ' ');
    for V := 0 to N - 1 do if Adj[U,V] and (Seen[V] = 0) then begin Seen[V] := 1; Q[T] := V; Inc(T); end;
  end;
end.`,
    "hash-table": `{$mode objfpc}
program HashTableDemo;
const Keys: array[0..3] of Integer = (12, 7, 17, 22);
var Buckets: array[0..4] of Integer; I: Integer;
begin FillChar(Buckets, SizeOf(Buckets), 0);
  for I := Low(Keys) to High(Keys) do Inc(Buckets[Keys[I] mod 5]);
  for I := Low(Buckets) to High(Buckets) do WriteLn(I, ': ', Buckets[I]);
end.`,
    bst: `{$mode objfpc}
program BSTSearch;
type PNode = ^TNode; TNode = record Value: Integer; L, R: PNode; end;
var Root: PNode;
procedure Insert(var N: PNode; V: Integer);
begin if N = nil then begin New(N); N^.Value := V; N^.L := nil; N^.R := nil; end
  else if V < N^.Value then Insert(N^.L, V) else Insert(N^.R, V); end;
function Find(N: PNode; V: Integer): Boolean;
begin if N = nil then Exit(False); if N^.Value = V then Exit(True);
  if V < N^.Value then Find := Find(N^.L, V) else Find := Find(N^.R, V); end;
begin Root := nil; Insert(Root, 8); Insert(Root, 3); Insert(Root, 10); Insert(Root, 6);
  WriteLn('contains 6: ', Find(Root, 6)); end.`,
    dp: `{$mode objfpc}
program FibonacciDP;
var D: array[0..10] of Integer; I: Integer;
begin D[0] := 0; D[1] := 1; for I := 2 to 10 do D[I] := D[I-1] + D[I-2];
  WriteLn('F(10): ', D[10]); end.`,
    binary: `{$mode objfpc}
program BinaryStrings;
var V, B: Integer;
begin for V := 0 to 7 do begin for B := 2 downto 0 do Write((V shr B) and 1); WriteLn; end; end.`,
    window: `{$mode objfpc}
program SlidingWindow;
const A: array[0..7] of Integer = (2, 1, 5, 1, 3, 2, 6, 1);
var S, Best, I: Integer;
begin S := A[0] + A[1] + A[2]; Best := S;
  for I := 3 to High(A) do begin Inc(S, A[I] - A[I-3]); if S > Best then Best := S; end;
  WriteLn('maximum window sum: ', Best); end.`,
    modulo: `{$mode objfpc}
program ModularArithmetic;
var A, B, M: Integer;
begin A := 17; B := 29; M := 12;
  WriteLn('result: ', ((A mod M) + (B mod M)) mod M); end.`,
    pointers: `{$mode objfpc}
program TwoPointers;
const A: array[0..5] of Integer = (1, 3, 4, 6, 8, 10);
var L, R, S: Integer;
begin L := Low(A); R := High(A);
  while L < R do begin S := A[L] + A[R]; if S = 13 then begin WriteLn(A[L], ' + ', A[R]); Break; end;
    if S < 13 then Inc(L) else Dec(R); end;
end.`,
    "linked-list": `{$mode objfpc}
program LinkedListDemo;
type PNode = ^TNode; TNode = record Value: Integer; Next: PNode; end;
var Head, N: PNode;
begin Head := nil; New(N); N^.Value := 4; N^.Next := Head; Head := N;
  New(N); N^.Value := 8; N^.Next := Head; Head := N; N := Head;
  while N <> nil do begin Write(N^.Value, ' -> '); N := N^.Next; end; WriteLn('nil');
end.`
};

const advancedModelCodeExamples = {
    python: {
        "divide-conquer": `def max_subarray(a, left, right):
    if left == right:
        return a[left]
    mid = (left + right) // 2
    best_left = max_subarray(a, left, mid)
    best_right = max_subarray(a, mid + 1, right)
    left_sum = best = a[mid]
    for i in range(mid - 1, left - 1, -1):
        left_sum += a[i]
        best = max(best, left_sum)
    right_sum = 0
    for i in range(mid + 1, right + 1):
        right_sum += a[i]
        best = max(best, left_sum + right_sum)
    return max(best_left, best_right, best)

a = [-2, 1, -3, 4, -1, 2, 1, -5]
print(max_subarray(a, 0, len(a) - 1))`,
        "brute-force": `values = [2, 7, 11, 15, 3]
target = 18
pair = None
for i in range(len(values)):
    for j in range(i + 1, len(values)):
        if values[i] + values[j] == target:
            pair = (i, j)
            break
    if pair is not None:
        break
print("pair:", pair)`,
        "sentinel-search": `values = [4, 8, 12, 17, 21]
target = 17
length = len(values)
values.append(target)
index = 0
while values[index] != target:
    index += 1
print("index:", index if index < length else -1)`,
        recursion: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))`,
        backtracking: `def permutations(values, path=None):
    path = [] if path is None else path
    if not values:
        print(path)
        return
    for index, value in enumerate(values):
        permutations(values[:index] + values[index + 1:], path + [value])

permutations([1, 2, 3])`,
        "quick-sort": `def quick_sort(values, low, high):
    if low >= high:
        return
    pivot = values[high]
    boundary = low
    for current in range(low, high):
        if values[current] <= pivot:
            values[boundary], values[current] = values[current], values[boundary]
            boundary += 1
    values[boundary], values[high] = values[high], values[boundary]
    quick_sort(values, low, boundary - 1)
    quick_sort(values, boundary + 1, high)

values = [8, 3, 6, 2, 7, 1, 5, 4]
quick_sort(values, 0, len(values) - 1)
print(values)`,
        "counting-sort": `values = [4, 2, 2, 8, 3, 3, 1]
counts = [0] * (max(values) + 1)
for value in values:
    counts[value] += 1
sorted_values = []
for value, count in enumerate(counts):
    sorted_values.extend([value] * count)
print(sorted_values)`,
        heap: minHeapPythonCode,
        "max-heap": maxHeapPythonCode,
        "min-heap": minHeapPythonCode,
        "priority-max": maxHeapPythonCode,
        "priority-min": minHeapPythonCode,
        "top-k": `import heapq

values, k = [7, 2, 9, 4, 10, 3, 8, 1], 3
heap = []
for value in values:
    heapq.heappush(heap, value)
    if len(heap) > k:
        heapq.heappop(heap)
print(sorted(heap, reverse=True))`,
        "segment-tree": `values = [2, 1, 5, 3, 4, 7, 6, 8]
tree = [0] * (4 * len(values))

def build(node, left, right):
    if left == right:
        tree[node] = values[left]
        return
    middle = (left + right) // 2
    build(node * 2, left, middle)
    build(node * 2 + 1, middle + 1, right)
    tree[node] = tree[node * 2] + tree[node * 2 + 1]

def query(node, left, right, ql, qr):
    if qr < left or right < ql:
        return 0
    if ql <= left and right <= qr:
        return tree[node]
    middle = (left + right) // 2
    return query(node * 2, left, middle, ql, qr) + query(node * 2 + 1, middle + 1, right, ql, qr)

build(1, 0, len(values) - 1)
print(query(1, 0, len(values) - 1, 2, 5))`
    },
    cpp: {
        "divide-conquer": `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;
int solve(const vector<int>& a, int left, int right) {
    if (left == right) return a[left];
    int mid = left + (right - left) / 2;
    int bestLeft = solve(a, left, mid), bestRight = solve(a, mid + 1, right);
    int leftSum = 0, bestCross = a[mid];
    for (int i = mid; i >= left; --i) bestCross = max(bestCross, leftSum += a[i]);
    leftSum = bestCross;
    int rightSum = 0;
    for (int i = mid + 1; i <= right; ++i) { rightSum += a[i]; bestCross = max(bestCross, leftSum + rightSum); }
    return max({bestLeft, bestRight, bestCross});
}
int main() { vector<int> a{-2,1,-3,4,-1,2,1,-5}; cout << solve(a, 0, (int)a.size()-1); }`,
        "brute-force": `#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{2, 7, 11, 15, 3};
    int target = 18;
    bool found = false;
    for (int i = 0; i < values.size() && !found; ++i)
        for (int j = i + 1; j < values.size(); ++j)
            if (values[i] + values[j] == target) {
                std::cout << "pair: (" << i << ", " << j << ")";
                found = true;
                break;
            }
    if (!found) std::cout << "pair: NOT FOUND";
}`,
        "sentinel-search": `#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{4, 8, 12, 17, 21};
    int target = 17;
    const std::size_t length = values.size();
    values.push_back(target);
    std::size_t index = 0;
    while (values[index] != target) ++index;
    std::cout << "index: " << (index < length ? static_cast<int>(index) : -1);
}`,
        recursion: `#include <iostream>
int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}
int main() { std::cout << factorial(5); }`,
        backtracking: `#include <iostream>
#include <utility>
#include <vector>
void permute(std::vector<int>& values, int index) {
    if (index == values.size()) {
        for (int value : values) std::cout << value << " ";
        std::cout << "\\n";
        return;
    }
    for (int i = index; i < values.size(); ++i) {
        std::swap(values[index], values[i]);
        permute(values, index + 1);
        std::swap(values[index], values[i]);
    }
}
int main() { std::vector<int> values{1, 2, 3}; permute(values, 0); }`,
        "quick-sort": `#include <iostream>
#include <utility>
#include <vector>
void quickSort(std::vector<int>& a, int low, int high) {
    if (low >= high) return;
    int pivot = a[high], boundary = low;
    for (int current = low; current < high; ++current)
        if (a[current] <= pivot) std::swap(a[boundary++], a[current]);
    std::swap(a[boundary], a[high]);
    quickSort(a, low, boundary - 1);
    quickSort(a, boundary + 1, high);
}
int main() {
    std::vector<int> values{8, 3, 6, 2, 7, 1, 5, 4};
    quickSort(values, 0, static_cast<int>(values.size()) - 1);
    for (int value : values) std::cout << value << " ";
}`,
        "counting-sort": `#include <iostream>
#include <vector>
int main() {
    std::vector<int> values{4, 2, 2, 8, 3, 3, 1}, count(9);
    for (int value : values) ++count[value];
    for (int value = 0; value < count.size(); ++value)
        while (count[value]--) std::cout << value << " ";
}`,
        heap: minHeapCppCode,
        "max-heap": maxHeapCppCode,
        "min-heap": minHeapCppCode,
        "priority-max": maxHeapCppCode,
        "priority-min": minHeapCppCode,
        "top-k": `#include <functional>
#include <initializer_list>
#include <iostream>
#include <queue>
#include <vector>
int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> heap;
    for (int value : {7, 2, 9, 4, 10, 3, 8, 1}) {
        heap.push(value);
        if (heap.size() > 3) heap.pop();
    }
    while (!heap.empty()) { std::cout << heap.top() << " "; heap.pop(); }
}`,
        "segment-tree": `#include <iostream>
#include <vector>
std::vector<int> values{2, 1, 5, 3, 4, 7, 6, 8}, tree(32);
void build(int node, int left, int right) {
    if (left == right) { tree[node] = values[left]; return; }
    int middle = (left + right) / 2;
    build(node * 2, left, middle);
    build(node * 2 + 1, middle + 1, right);
    tree[node] = tree[node * 2] + tree[node * 2 + 1];
}
int query(int node, int left, int right, int ql, int qr) {
    if (qr < left || right < ql) return 0;
    if (ql <= left && right <= qr) return tree[node];
    int middle = (left + right) / 2;
    return query(node * 2, left, middle, ql, qr) +
        query(node * 2 + 1, middle + 1, right, ql, qr);
}
int main() {
    build(1, 0, static_cast<int>(values.size()) - 1);
    std::cout << query(1, 0, static_cast<int>(values.size()) - 1, 2, 5);
}`
    },
    pascal: {
        "divide-conquer": `program DivideConquerMaxSubarray;
type TIntArray = array[0..7] of Integer;
var A: TIntArray = (-2, 1, -3, 4, -1, 2, 1, -5);
function Max3(X, Y, Z: Integer): Integer;
begin Max3 := X; if Y > Max3 then Max3 := Y; if Z > Max3 then Max3 := Z; end;
function Solve(L, R: Integer): Integer;
var M, I, S, LeftResult, RightBest, LeftBest, CrossBest, RightSum: Integer;
begin
  if L = R then Exit(A[L]);
  M := (L + R) div 2;
  LeftResult := Solve(L, M); RightBest := Solve(M + 1, R);
  S := 0; LeftBest := A[M];
  for I := M downto L do begin S := S + A[I]; if S > LeftBest then LeftBest := S; end;
  CrossBest := LeftBest;
  RightSum := 0;
  for I := M + 1 to R do begin RightSum := RightSum + A[I]; if LeftBest + RightSum > CrossBest then CrossBest := LeftBest + RightSum; end;
  Solve := Max3(LeftResult, RightBest, CrossBest);
end;
begin WriteLn(Solve(0, 7)); end.`,
        "brute-force": `{$mode objfpc}
program BruteForcePair;
const Values: array[0..4] of Integer = (2, 7, 11, 15, 3);
var I, J, Target: Integer;
    Found: Boolean;
begin
  Target := 18; Found := False;
  for I := Low(Values) to High(Values) do begin
    if Found then Break;
    for J := I + 1 to High(Values) do
      if Values[I] + Values[J] = Target then begin
        WriteLn('pair: (', I, ', ', J, ')'); Found := True; Break;
      end;
  end;
  if not Found then WriteLn('pair: NOT FOUND');
end.`,
        "sentinel-search": `{$mode objfpc}
program SentinelSearch;
var Values: array[0..5] of Integer = (4, 8, 12, 17, 21, 0);
    Target, Length, Index: Integer;
begin
  Target := 17; Length := 5; Values[Length] := Target; Index := 0;
  while Values[Index] <> Target do Inc(Index);
  if Index < Length then WriteLn('index: ', Index)
  else WriteLn('index: -1');
end.`,
        recursion: `{$mode objfpc}
program RecursiveFactorial;
function Factorial(N: Integer): Int64;
begin
  if N <= 1 then Factorial := 1
  else Factorial := N * Factorial(N - 1);
end;
begin
  WriteLn(Factorial(5));
end.`,
        backtracking: `{$mode objfpc}
program Permutations;
var Values: array[0..2] of Integer = (1, 2, 3);
procedure Permute(Depth: Integer);
var I, Temp: Integer;
begin
  if Depth = 3 then begin
    for I := 0 to 2 do Write(Values[I], ' ');
    WriteLn;
    Exit;
  end;
  for I := Depth to 2 do begin
    Temp := Values[Depth]; Values[Depth] := Values[I]; Values[I] := Temp;
    Permute(Depth + 1);
    Temp := Values[Depth]; Values[Depth] := Values[I]; Values[I] := Temp;
  end;
end;
begin
  Permute(0);
end.`,
        "quick-sort": `{$mode objfpc}
program QuickSortDemo;
type TIntArray = array of Integer;
var Values: TIntArray;
    I: Integer;
procedure QuickSort(var Values: TIntArray; LowIndex, HighIndex: Integer);
var I, Boundary, Pivot, Temp: Integer;
begin
  if LowIndex >= HighIndex then Exit;
  Pivot := Values[HighIndex]; Boundary := LowIndex;
  for I := LowIndex to HighIndex - 1 do
    if Values[I] <= Pivot then begin
      Temp := Values[I]; Values[I] := Values[Boundary]; Values[Boundary] := Temp;
      Inc(Boundary);
    end;
  Temp := Values[Boundary]; Values[Boundary] := Values[HighIndex]; Values[HighIndex] := Temp;
  QuickSort(Values, LowIndex, Boundary - 1);
  QuickSort(Values, Boundary + 1, HighIndex);
end;
begin
  SetLength(Values, 8);
  Values[0] := 8; Values[1] := 3; Values[2] := 6; Values[3] := 2;
  Values[4] := 7; Values[5] := 1; Values[6] := 5; Values[7] := 4;
  QuickSort(Values, Low(Values), High(Values));
  for I := Low(Values) to High(Values) do Write(Values[I], ' ');
end.`,
        "counting-sort": `{$mode objfpc}
program CountingSortDemo;
const Values: array[0..6] of Integer = (4, 2, 2, 8, 3, 3, 1);
var Counts: array[0..8] of Integer;
    I, Value: Integer;
begin
  FillChar(Counts, SizeOf(Counts), 0);
  for I := Low(Values) to High(Values) do Inc(Counts[Values[I]]);
  for Value := Low(Counts) to High(Counts) do
    while Counts[Value] > 0 do begin
      Write(Value, ' ');
      Dec(Counts[Value]);
    end;
end.`,
        heap: minHeapPascalCode,
        "max-heap": maxHeapPascalCode,
        "min-heap": minHeapPascalCode,
        "priority-max": maxHeapPascalCode,
        "priority-min": minHeapPascalCode,
        "top-k": topKPascalCode,
        "segment-tree": `{$mode objfpc}
program SegmentTreeDemo;
const N = 8;
      Values: array[0..7] of Integer = (2, 1, 5, 3, 4, 7, 6, 8);
var Tree: array[1..32] of Integer;
procedure Build(Node, Left, Right: Integer);
var Middle: Integer;
begin
  if Left = Right then begin Tree[Node] := Values[Left]; Exit; end;
  Middle := (Left + Right) div 2;
  Build(Node * 2, Left, Middle);
  Build(Node * 2 + 1, Middle + 1, Right);
  Tree[Node] := Tree[Node * 2] + Tree[Node * 2 + 1];
end;
function Query(Node, Left, Right, QL, QR: Integer): Integer;
var Middle: Integer;
begin
  if (QR < Left) or (Right < QL) then Exit(0);
  if (QL <= Left) and (Right <= QR) then Exit(Tree[Node]);
  Middle := (Left + Right) div 2;
  Query := Query(Node * 2, Left, Middle, QL, QR)
         + Query(Node * 2 + 1, Middle + 1, Right, QL, QR);
end;
begin
  Build(1, 0, N - 1);
  WriteLn(Query(1, 0, N - 1, 2, 5));
end.`
    },
    java: {
        "divide-conquer": `import java.util.*;
class Main {
    static int solve(int[] a, int left, int right) {
        if (left == right) return a[left];
        int mid = left + (right - left) / 2;
        int bestLeft = solve(a, left, mid), bestRight = solve(a, mid + 1, right);
        int leftSum = 0, bestCross = a[mid];
        for (int i = mid; i >= left; i--) { leftSum += a[i]; bestCross = Math.max(bestCross, leftSum); }
        int rightSum = 0;
        for (int i = mid + 1; i <= right; i++) { rightSum += a[i]; bestCross = Math.max(bestCross, leftSum + rightSum); }
        return Math.max(bestLeft, Math.max(bestRight, bestCross));
    }
    public static void main(String[] args) { int[] a = {-2,1,-3,4,-1,2,1,-5}; System.out.println(solve(a, 0, a.length - 1)); }
}`,
        "brute-force": `class Main {
    public static void main(String[] args) {
        int[] values = {2, 7, 11, 15, 3};
        int target = 18, left = -1, right = -1;
        for (int i = 0; i < values.length && left == -1; i++)
            for (int j = i + 1; j < values.length; j++)
                if (values[i] + values[j] == target) { left = i; right = j; break; }
        System.out.println(left == -1 ? "pair: NOT FOUND" : "pair: (" + left + ", " + right + ")");
    }
}`,
        "sentinel-search": `class Main {
    public static void main(String[] args) {
        int[] values = {4, 8, 12, 17, 21, 0};
        int target = 17, length = values.length - 1, index = 0;
        values[length] = target;
        while (values[index] != target) index++;
        System.out.println("index: " + (index < length ? index : -1));
    }
}`,
        recursion: `public class Main {
    static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
    public static void main(String[] args) {
        System.out.println(factorial(5));
    }
}`,
        backtracking: `public class Main {
    static int[] values = {1, 2, 3};
    static void swap(int i, int j) {
        int temp = values[i]; values[i] = values[j]; values[j] = temp;
    }
    static void permute(int depth) {
        if (depth == values.length) {
            for (int value : values) System.out.print(value + " ");
            System.out.println();
            return;
        }
        for (int i = depth; i < values.length; i++) {
            swap(depth, i);
            permute(depth + 1);
            swap(depth, i);
        }
    }
    public static void main(String[] args) { permute(0); }
}`,
        "quick-sort": `import java.util.Arrays;

public class Main {
    static void quickSort(int[] values, int low, int high) {
        if (low >= high) return;
        int pivot = values[high], boundary = low;
        for (int i = low; i < high; i++) {
            if (values[i] <= pivot) {
                int temp = values[boundary];
                values[boundary++] = values[i];
                values[i] = temp;
            }
        }
        int temp = values[boundary];
        values[boundary] = values[high]; values[high] = temp;
        quickSort(values, low, boundary - 1);
        quickSort(values, boundary + 1, high);
    }
    public static void main(String[] args) {
        int[] values = {8, 3, 6, 2, 7, 1, 5, 4};
        quickSort(values, 0, values.length - 1);
        System.out.println(Arrays.toString(values));
    }
}`,
        "counting-sort": `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] values = {4, 2, 2, 8, 3, 3, 1};
        int[] counts = new int[9];
        for (int value : values) counts[value]++;
        int index = 0;
        for (int value = 0; value < counts.length; value++)
            while (counts[value]-- > 0) values[index++] = value;
        System.out.println(Arrays.toString(values));
    }
}`,
        heap: minHeapJavaCode,
        "max-heap": maxHeapJavaCode,
        "min-heap": minHeapJavaCode,
        "priority-max": maxHeapJavaCode,
        "priority-min": minHeapJavaCode,
        "top-k": topKJavaCode,
        "segment-tree": `public class Main {
    static int[] values = {2, 1, 5, 3, 4, 7, 6, 8};
    static int[] tree = new int[4 * values.length];
    static void build(int node, int left, int right) {
        if (left == right) { tree[node] = values[left]; return; }
        int middle = (left + right) / 2;
        build(node * 2, left, middle);
        build(node * 2 + 1, middle + 1, right);
        tree[node] = tree[node * 2] + tree[node * 2 + 1];
    }
    static int query(int node, int left, int right, int ql, int qr) {
        if (qr < left || right < ql) return 0;
        if (ql <= left && right <= qr) return tree[node];
        int middle = (left + right) / 2;
        return query(node * 2, left, middle, ql, qr)
            + query(node * 2 + 1, middle + 1, right, ql, qr);
    }
    public static void main(String[] args) {
        build(1, 0, values.length - 1);
        System.out.println(query(1, 0, values.length - 1, 2, 5));
    }
}`
    }
};

let activeCodeTemplateKey = "";

function findSimulationCodeLine(...fragments) {
    const lines = simulationCodeInput.value.split(/\r?\n/);
    const line = lines.findIndex((value) => fragments.some((fragment) => value.includes(fragment)));
    return line < 0 ? null : line;
}

function getSimulationCodeLineIndex() {
    if (isAdvancedModel()) {
        const frame = algorithmFrames[algorithmFrameIndex];
        if (!frame) return null;
        if (activeModel === "brute-force") {
            if (frame.left === null) return null;
            return findSimulationCodeLine(
                "if values[i] + values[j] == target",
                "if (values[i] + values[j] == target)",
                "if (values[i] + values[j] == target)",
                "if Values[I] + Values[J] = Target then"
            );
        }
        if (activeModel === "sentinel-search") {
            if (frame.action === "append") {
                return findSimulationCodeLine("values.append(target)", "values.push_back(target)", "values[length] = target", "Values[Length] := Target");
            }
            if (frame.action === "compare") {
                return findSimulationCodeLine("while values[index] != target", "while (values[index] != target)", "while (values[index] != target)", "while Values[Index] <> Target");
            }
            if (frame.action === "found" || frame.action === "missing") {
                return findSimulationCodeLine("index < length", "index < length", "index < length", "Index < Length");
            }
            return null;
        }
        if (activeModel === "divide-conquer") {
            if (frame.best !== undefined) {
                return findSimulationCodeLine(
                    "return max(best_left, best_right, best)",
                    "return max({bestLeft, bestRight, bestCross})",
                    "return Math.max(bestLeft, Math.max(bestRight, bestCross))",
                    "Solve := Max3(LeftResult, RightBest, CrossBest)"
                );
            }
            if (frame.left === frame.right) {
                return findSimulationCodeLine(
                    "if left == right", "if (left == right)",
                    "if (left == right)", "if L = R then"
                );
            }
            return findSimulationCodeLine(
                "mid = (left + right) // 2", "int mid = left + (right - left) / 2",
                "int mid = left + (right - left) / 2", "M := (L + R) div 2"
            );
        }
        if (activeModel === "recursion") {
            return frame.message.includes("điều kiện dừng")
                ? findSimulationCodeLine("if n <= 1", "if (n <= 1)", "if N <= 1 then")
                : findSimulationCodeLine("return n * factorial", "Factorial := N * Factorial(N - 1)");
        }
        if (activeModel === "backtracking") {
            return frame.message.includes("Tìm thấy")
                ? findSimulationCodeLine("print(path)", "for (int value : values)", "System.out.print(value", "for I := 0 to 2 do Write")
                : findSimulationCodeLine("permutations(values[:index]", "permute(values, index + 1)", "permute(depth + 1)", "Permute(Depth + 1)");
        }
        if (activeModel === "quick-sort") {
            if (frame.message.includes("Pivot")) return findSimulationCodeLine("pivot = values[high]", "int pivot = a[high]", "int pivot = values[high]", "Pivot := Values[HighIndex]");
            if (frame.message.includes("≤")) return findSimulationCodeLine("if values[current] <= pivot", "if (a[current] <= pivot)", "if (values[i] <= pivot)", "if Values[I] <= Pivot then");
            if (frame.message.includes("vị trí")) return findSimulationCodeLine("values[boundary], values[high]", "std::swap(a[boundary]", "values[boundary] = values[high]", "Values[Boundary] := Values[HighIndex]");
            return findSimulationCodeLine("quick_sort(values, low, boundary - 1)", "quickSort(a, low, boundary - 1)", "quickSort(values, low, boundary - 1)", "QuickSort(Values, LowIndex, Boundary - 1)");
        }
        if (activeModel === "counting-sort") {
            return frame.message.includes("Ghi giá trị")
                ? findSimulationCodeLine("sorted_values.extend", "while (count[value]--)", "while (counts[value]-- > 0)", "while Counts[Value] > 0")
                : findSimulationCodeLine("counts[value] += 1", "++count[value]", "counts[value]++", "Inc(Counts[Values[I]])");
        }
        if (activeModel === "heap" || activeModel.includes("heap") || activeModel.startsWith("priority-")) {
            const isPushStep = frame.message.includes("Thêm") || frame.message.includes("Sift up") || frame.message.includes("Đã xét");
            return isPushStep
                ? findSimulationCodeLine("heapq.heappush", "heap.push(value)", "heap.add(value)", "Push(Values[I])")
                : findSimulationCodeLine("heapq.heappop", "heap.pop()", "heap.poll()", "Pop, ' '");
        }
        if (activeModel === "top-k") {
            const isPushStep = frame.message.includes("Thêm") || frame.message.includes("Sift up") || frame.message.includes("Đã xét");
            return isPushStep
                ? findSimulationCodeLine("heapq.heappush", "heap.push(value)", "heap.add(value)", "Push(Values[I])")
                : findSimulationCodeLine("heapq.heappop", "heap.pop()", "heap.poll()", "Removed := Pop");
        }
        if (activeModel === "segment-tree") {
            return frame.message.includes("Tạo nút")
                ? findSimulationCodeLine("tree[node] = tree[node * 2]", "Tree[Node] := Tree[Node * 2]")
                : findSimulationCodeLine("def query(", "int query(", "static int query(", "function Query(");
        }
    }

    if (activeModel === "pathfinding") {
        if (movementState.phase === "idle") return null;
        if (movementState.phase === "no-path") {
            return findSimulationCodeLine(
                "if goal not in parents:",
                "if (!array_key_exists($goalKey, $parents))",
                "if (discovered[size - 1][size - 1])",
                "if (seen[size - 1][size - 1])",
                "if Seen[8, 8] then"
            );
        }
        if (movementState.phase === "done") {
            return findSimulationCodeLine(
                "print(json.dumps", "echo json_encode", "std::printf",
                "System.out.println(\"path:", "Write('Path in reverse:"
            );
        }
        if (movementState.index === 0) {
            return findSimulationCodeLine(
                "while current is not None:",
                "for ($key = $goalKey; $key !== null;",
                "while (row != -1 && column != -1)",
                "while (!queue.isEmpty())",
                "while Head < Tail do"
            );
        }
        if (movementState.index % 2 === 1) {
            return findSimulationCodeLine(
                "path.append(list(current))",
                '$path[] = array_map("intval", explode(",", $key));',
                "path_rows[path_count] = row;",
                "path.add(new int[]{row, column})",
                "Path[PathCount].Row := Row;"
            );
        }
        return findSimulationCodeLine(
            "current = parents[current]",
            "for ($key = $goalKey; $key !== null;",
            "row = previous_row;",
            "int previousRow = parentRow[row][column]",
            "NextRow := ParentRow[Row, Col]"
        );
    }

    if (activeModel === "bubble") {
        if (bubbleFrame === 0) return null;
        const frame = bubbleFrames[bubbleFrame];
        if (!frame.compared.length) return findSimulationCodeLine(
            "print(values)", "for (int value : values)", "System.out.println(Arrays.toString(values))",
            "for I := Low(Values) to High(Values)"
        );
        if (frame.swapped) {
            return findSimulationCodeLine(
                "values[index], values[index + 1] =", "std::swap(values[i], values[i + 1])",
                "int temp = values[i]", "Temp := Values[J]"
            );
        }
        return findSimulationCodeLine(
            "if values[index] > values[index + 1]", "if (values[i] > values[i + 1])",
            "if Values[J] > Values[J + 1]"
        );
    }

    if (activeModel === "binary-search") {
        if (!binarySearchState.steps) return null;
        if (binarySearchState.action === "done") {
            if (binarySearchState.mode === "binary_search") {
                return findSimulationCodeLine("values[index] == target", "values[first] == target", "a[i] == x", "(A[I] = X)");
            }
            return binarySearchState.mode === "upper_bound"
                ? findSimulationCodeLine("return low  # upper_bound", "int after = low", "return low; // upper_bound", "UpperBound := L")
                : findSimulationCodeLine("return low  # lower_bound", "int first = low", "return low; // lower_bound", "LowerBound := L");
        }
        if (binarySearchState.action === "move-low") {
            return findSimulationCodeLine("low = middle + 1", "low = mid + 1", "L := M+1", "LowIndex := Middle + 1");
        }
        if (binarySearchState.action === "move-high") {
            return findSimulationCodeLine("high = middle", "high = mid", "R := M", "HighIndex := Middle");
        }
        return null;
    }

    if (activeModel === "merge-sort") {
        if (!mergeState.steps) return null;
        if (mergeState.width >= mergeInput.length) {
            return findSimulationCodeLine(
                "print(merge_sort", "for (int value : values)",
                "System.out.println(Arrays.toString(sort", "for I := 0 to High(Sorted)"
            );
        }
        return findSimulationCodeLine("merged.append(", "std::inplace_merge", "merged[k++]", "Result[K] :=");
    }

    if (activeModel === "stack" || activeModel === "queue") {
        if (!lastDataStructureAction) return null;
        if (activeModel === "stack") {
            return lastDataStructureAction === "push"
                ? findSimulationCodeLine("stack.append(9)", "values.push(9)", "stack.push(9)", "Stack[Top] := 9")
                : findSimulationCodeLine("stack.pop()", "values.pop();", "stack.pop()", "Dec(Top)");
        }
        return lastDataStructureAction === "enqueue"
            ? findSimulationCodeLine("queue.append(9)", "values.push(9)", "queue.addLast(9)", "Queue[Tail] := 9")
            : findSimulationCodeLine("queue.popleft()", "values.pop();", "queue.removeFirst()", "Removed := Queue[Head]");
    }

    if (activeModel === "graph" && graphState.mode === "dijkstra") {
        if (!graphState.steps) return null;
        if (graphState.codeAction === "select") return findSimulationCodeLine("cost, u = heapq.heappop", "auto [cost,u]=q.top()", "int[] c=q.poll()", "U:=-1;Best:=MaxInt");
        if (graphState.codeAction === "edge") return findSimulationCodeLine("for v, weight in graph[u]", "for(auto [v,w]:g[u])", "for(int[] e:g[u])", "for V:=0 to N-1");
        return findSimulationCodeLine("if cost + weight < dist[v]:", "if(cost+w<d[v])", "if(cost+e[1]<d[e[0]])", "D[U]+W[U,V]<D[V]");
    }
    if (activeModel === "graph") {
        if (!graphState.steps) return null;
        return graphState.codeAction === "enqueue"
            ? findSimulationCodeLine(
                "frontier.append(neighbor)", "frontier.push_back(next)", "frontier.addLast(next)",
                "Frontier[Tail] := NextNode"
            )
            : findSimulationCodeLine(
                "order.append(node)", 'std::cout << node << " "', "order.add(node)", "Write(Node, ' ')"
            );
    }

    if (activeModel === "kruskal") {
        if (!kruskalState.steps) return null;
        return kruskalState.rejected.includes(kruskalState.current)
            ? findSimulationCodeLine(
                "if ru != rv:", "if (a != b)", "if(a!=b)",
                "if RootA = RootB then Exit"
            )
            : findSimulationCodeLine(
                "parent[ru] = rv", "p[a]=b", "parent[a]=b",
                "Parent[RootB] := RootA"
            );
    }

    if (activeModel === "union-find") {
        const operation = unionFindState.current;
        if (!unionFindState.steps || !operation) return null;
        const a = unionFindVertices.indexOf(operation.a);
        const b = unionFindVertices.indexOf(operation.b);
        if (operation.type === "union") {
            return findSimulationCodeLine(
                `dsu.union(${a}, ${b})`, `dsu.unite(${a}, ${b})`,
                `dsu.union(${a}, ${b})`, `DSUUnion(${a}, ${b})`
            );
        }
        if (operation.type === "find") {
            return findSimulationCodeLine("dsu.find(3)", "dsu.find(3)", "dsu.find(3)", "DSUFind(3)");
        }
        return findSimulationCodeLine(
            `dsu.connected(${a}, ${b})`, `dsu.connected(${a}, ${b})`,
            `dsu.connected(${a}, ${b})`, `DSUConnected(${a}, ${b})`
        );
    }

    if (activeModel === "hash-table") {
        if (!lastHashAction) return null;
        return lastHashAction === "insert"
            ? findSimulationCodeLine(
                "buckets[key % 5].append(key)", "buckets[key % 5].push_back(key)",
                "buckets.get(key % 5).add(key)", "Buckets[Bucket, Counts[Bucket]] := Keys[I]"
            )
            : findSimulationCodeLine(
                "found = key in bucket", "bool found = std::find",
                "buckets.get(key % 5).contains(key)", "Found := False"
            );
    }

    if (activeModel === "bst") {
        if (!bstNext) return null;
        return bstNext >= bstInsertions.length
            ? findSimulationCodeLine(
                'print("root:"', 'std::cout << "root: "', 'System.out.println("root: "',
                "WriteLn('root: ', Root^.Value)"
            )
            : findSimulationCodeLine(
                "root = insert(root, value)", "insert(root, value);",
                "root = insert(root, value)", "Insert(Root, Values[I])"
            );
    }

    if (activeModel === "dp") {
        if (dpNext === 2) return null;
        return dpNext > 10
            ? findSimulationCodeLine(
                'print("F(10):"', 'std::cout << "F(10): "', 'System.out.println("F(10): "',
                "WriteLn('F(10): ', DP[10])"
            )
            : findSimulationCodeLine(
                "dp.append(dp[index - 1] + dp[index - 2])", "dp[i] = dp[i - 1] + dp[i - 2]",
                "dp[i] = dp[i - 1] + dp[i - 2]", "DP[I] := DP[I - 1] + DP[I - 2]"
            );
    }

    if (activeModel === "binary") {
        if (!binaryCount) return null;
        return findSimulationCodeLine(
            'print("".join(bits))', "std::cout << std::bitset<3>(value)",
            "System.out.printf", "for Bit := 2 downto 0"
        );
    }

    if (activeModel === "window") {
        if (!windowStart) return null;
        return windowLastAction === "best"
            ? findSimulationCodeLine(
                "best = max(best, current)", "best = std::max(best, current)",
                "best = Math.max(best, current)", "if Current > Best then"
            )
            : findSimulationCodeLine(
                "current += values[right] - values[right - width]",
                "current += values[right] - values[right - width]",
                "current += values[right] - values[right - width]",
                "Inc(Current, Values[Right] - Values[Right - Width])"
            );
    }

    if (activeModel === "modulo") {
        if (!moduloState.stage) return null;
        return moduloState.stage === 1
            ? findSimulationCodeLine(
                "result = ((a % modulus)", "int result = ((a % modulus)",
                "int result = ((a % modulus)", "ResultValue := ((A mod Modulus)"
            )
            : findSimulationCodeLine(
                'print(f"(', 'std::cout << "("', 'System.out.println("(', "WriteLn('(', A"
            );
    }

    if (activeModel === "pointers") {
        if (!pointerState.moves) return null;
        if (pointerState.action === "found") {
            return findSimulationCodeLine(
                "if total == target", "if (sum == target)", "if (sum == target)",
                "if Total = Target then"
            );
        }
        return pointerState.action === "move-left"
            ? findSimulationCodeLine("left += 1", "++left", "left++", "Inc(Left)")
            : findSimulationCodeLine("right -= 1", "--right", "right--", "Dec(Right)");
    }

    if (activeModel === "linked-list") {
        if (!lastDataStructureAction) return null;
        if (lastDataStructureAction === "prepend") {
            return findSimulationCodeLine(
                "head = Node(2, head)", "Node added{2, head}", "head = new Node(2, head)",
                "Added^.Next := Head"
            );
        }
        if (lastDataStructureAction === "append") {
            return findSimulationCodeLine(
                "current.next = Node(value)", "current->next = new Node{value, nullptr}",
                "current.next = new Node(value, null)", "Current^.Next := Node"
            );
        }
        if (lastDataStructureAction === "delete") {
            return findSimulationCodeLine(
                "current.next = current.next.next", "*current = removed->next",
                "current.next = current.next.next", "Current^.Next := Node^.Next"
            );
        }
        return findSimulationCodeLine(
            "current.next = previous", "current->next = previous", "current.next = previous",
            "Node^.Next := Previous"
        );
    }

    return null;
}

function updateSimulationCodeHighlight(keepLineVisible = false) {
    let lineIndex = null;
    try {
        lineIndex = getSimulationCodeLineIndex();
    } catch (error) {
        // A missing source line must never stop the visual simulation itself.
        console.warn("Không tìm được dòng mã cần tô sáng:", error);
    }
    if (lineIndex === null) {
        simulationCodeLineHighlight.classList.remove("is-visible");
        return;
    }

    const lineHeight = Number.parseFloat(getComputedStyle(simulationCodeInput).lineHeight);
    const paddingTop = Number.parseFloat(getComputedStyle(simulationCodeInput).paddingTop);
    const lineTop = paddingTop + lineIndex * lineHeight;
    const lineBottom = lineTop + lineHeight;
    if (keepLineVisible) {
        const viewportTop = simulationCodeInput.scrollTop + paddingTop;
        const viewportBottom = simulationCodeInput.scrollTop + simulationCodeInput.clientHeight - paddingTop;
        if (lineTop < viewportTop || lineBottom > viewportBottom) {
            const visibleHeight = simulationCodeInput.clientHeight - paddingTop * 2;
            simulationCodeInput.scrollTop = Math.max(
                0,
                lineTop - paddingTop - Math.max(0, (visibleHeight - lineHeight) / 2)
            );
        }
    }
    const top = 1 + lineTop - simulationCodeInput.scrollTop;

    simulationCodeLineHighlight.style.transform = `translateY(${top}px)`;
    simulationCodeLineHighlight.classList.add("is-visible");
}

function syncSimulationCodeTemplate() {
    const phpAvailable = activeModel === "pathfinding";
    Array.from(simulationLanguage.options).forEach((option) => {
        if (option.value === "php") {
            option.hidden = !phpAvailable;
            return;
        }
        const languageExamples = modelCodeExamples[option.value];
        const hasTemplate = activeModel === "pathfinding"
            ? Boolean(simulationCodeTemplates[option.value])
            : Boolean(languageExamples && languageExamples[activeModel]) ||
                Boolean(advancedModelCodeExamples[option.value] && advancedModelCodeExamples[option.value][activeModel]) ||
                (option.value === "pascal" && Boolean(pascalCoreCodeExamples[activeModel]));
        option.hidden = !hasTemplate;
    });
    const selectedOption = simulationLanguage.selectedOptions[0];
    if (!selectedOption || selectedOption.hidden) simulationLanguage.value = "python";

    const language = simulationLanguage.value;
    const canRunLanguage = isRunnableSimulationLanguage(language);
    runSimulationCodeButton.disabled = !canRunLanguage;
    simulationCodeRunNote.textContent = canRunLanguage
        ? "Chạy trong trình duyệt · không gửi mã lên máy chủ"
        : "Mã " + language.toUpperCase() + " chỉ để xem; trình chạy hiện hỗ trợ Python, C++ và PHP.";
    const templateKey = `${activeModel}:${language}:${activeModel === "graph" ? graphMode : ""}`;
    if (templateKey === activeCodeTemplateKey) return;

    let template = activeModel === "pathfinding"
        ? simulationCodeTemplates[language]
        : modelCodeExamples[language] && modelCodeExamples[language][activeModel]
            ? modelCodeExamples[language][activeModel]
            : advancedModelCodeExamples[language] && advancedModelCodeExamples[language][activeModel]
                ? advancedModelCodeExamples[language][activeModel]
                : language === "pascal" ? pascalCoreCodeExamples[activeModel] : undefined;
    if (activeModel === "graph" && graphMode === "dijkstra") {
        template = dijkstraCodeExamples[language] || "";
    } else if (activeModel === "graph") {
        template = language === "cpp"
            ? template.replace("__MODE_BFS__", graphMode === "bfs" ? "true" : "false")
            : template.replace("__MODE__", graphMode);
    }

    simulationCodeInput.value = template;
    simulationCodeOutput.textContent = "Chạy mã để xem kết quả; dùng các nút điều khiển để mô phỏng từng bước.";
    simulationCodeOutput.classList.remove("is-error");
    activeCodeTemplateKey = templateKey;
    updateSimulationCodeHighlight(true);
}

simulationCodeInput.addEventListener("scroll", updateSimulationCodeHighlight);
simulationCodeInput.addEventListener("input", updateSimulationCodeHighlight);

const wasmWorkerSource = `
self.onmessage = async ({ data }) => {
    try {
        self.postMessage({ type: "loading", message: "Đang tải runtime WebAssembly..." });
        let output = "";
        let diagnostics = "";
        if (data.language === "python") {
            const { loadPyodide } = await import("https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs");
            const pyodide = await loadPyodide();
            self.postMessage({ type: "ready" });
            let outputExceeded = false;
            pyodide.setStdout({
                batched(line) {
                    if (output.length < 20000) output += (output ? "\\n" : "") + line;
                    else outputExceeded = true;
                }
            });
            pyodide.runPython(data.code);
            if (outputExceeded) throw new Error("Đầu ra vượt quá giới hạn 20 KB.");
        } else if (data.language === "php") {
            const [universal, web] = await Promise.all([
                import("https://cdn.jsdelivr.net/npm/@php-wasm/universal@3.1.68/+esm"),
                import("https://cdn.jsdelivr.net/npm/@php-wasm/web@3.1.68/+esm")
            ]);
            const php = new universal.PHP(await web.loadWebRuntime("8.5"));
            self.postMessage({ type: "ready" });
            php.writeFile("/simulation.php", data.code);
            const response = await php.runStream({ scriptPath: "/simulation.php" });
            output = await response.stdoutText;
            if (output.length > 20000) throw new Error("Đầu ra vượt quá giới hạn 20 KB.");
        } else if (data.language === "cpp") {
            self.postMessage({ type: "loading", message: "Đang tải Clang/WASI để biên dịch C++..." });
            const [clang, wasiShim] = await Promise.all([
                import("https://cdn.jsdelivr.net/npm/@yowasp/clang@21.1.4-3/gen/bundle.js"),
                import("https://cdn.jsdelivr.net/npm/@bjorn3/browser_wasi_shim@0.4.2/+esm")
            ]);
            let diagnosticsExceeded = false;
            const collectDiagnostics = (bytes) => {
                if (!bytes) return;
                if (diagnostics.length < 20000) diagnostics += new TextDecoder().decode(bytes);
                else diagnosticsExceeded = true;
            };
            const files = await clang.commands["clang++"](
                ["-std=c++20", "-O2", "-fno-exceptions", "main.cpp", "-o", "main.wasm"],
                { "main.cpp": data.code },
                {
                    decodeASCII: false,
                    stdout: collectDiagnostics,
                    stderr: collectDiagnostics,
                    fetchProgress(progress) {
                        if (!progress || typeof progress.doneLength !== "number" ||
                            typeof progress.totalLength !== "number" || progress.totalLength <= 0) return;
                        const percent = Math.floor(progress.doneLength / progress.totalLength * 100);
                        self.postMessage({
                            type: "progress",
                            message: "Đang tải Clang/WASI... " + percent + "%"
                        });
                    }
                }
            );
            if (diagnosticsExceeded) throw new Error("Thông báo biên dịch vượt quá giới hạn 20 KB.");
            const wasmBinary = files && files["main.wasm"];
            if (!wasmBinary) throw new Error(diagnostics.trim() || "Clang không tạo được chương trình WebAssembly.");

            const wasmModule = await WebAssembly.compile(wasmBinary);
            let outputExceeded = false;
            let runtimeErrors = "";
            let runtimeErrorsExceeded = false;
            const outputDecoder = new TextDecoder();
            const collectOutput = (bytes) => {
                if (!bytes) return;
                const chunk = outputDecoder.decode(bytes, { stream: true });
                const remaining = 20000 - output.length;
                output += chunk.slice(0, remaining);
                if (chunk.length > remaining) outputExceeded = true;
            };
            const collectRuntimeErrors = (bytes) => {
                if (!bytes) return;
                const chunk = new TextDecoder().decode(bytes);
                const remaining = 20000 - runtimeErrors.length;
                runtimeErrors += chunk.slice(0, remaining);
                if (chunk.length > remaining) runtimeErrorsExceeded = true;
            };
            const standardFiles = [
                new wasiShim.OpenFile(new wasiShim.File([])),
                new wasiShim.ConsoleStdout(collectOutput),
                new wasiShim.ConsoleStdout(collectRuntimeErrors)
            ];
            const wasi = new wasiShim.WASI(["main"], [], standardFiles);
            const instance = await WebAssembly.instantiate(wasmModule, {
                wasi_snapshot_preview1: wasi.wasiImport
            });
            self.postMessage({ type: "ready" });
            const exitCode = wasi.start(instance);
            const finalOutput = outputDecoder.decode();
            const remainingOutput = 20000 - output.length;
            output += finalOutput.slice(0, remainingOutput);
            if (finalOutput.length > remainingOutput) outputExceeded = true;
            if (outputExceeded) throw new Error("Đầu ra vượt quá giới hạn 20 KB.");
            if (runtimeErrorsExceeded) throw new Error("Thông báo lỗi vượt quá giới hạn 20 KB.");
            if (typeof exitCode === "number" && exitCode !== 0) {
                throw new Error(runtimeErrors.trim() || "Chương trình C++ kết thúc với mã " + exitCode + ".");
            }
            self.postMessage({
                type: "result",
                output,
                diagnostics: [diagnostics.trim(), runtimeErrors.trim()].filter(Boolean).join("\n")
            });
            return;
        } else {
            throw new Error("Ngôn ngữ không được hỗ trợ.");
        }
        self.postMessage({ type: "result", output, diagnostics });
    } catch (error) {
        self.postMessage({ type: "error", message: error.message || String(error) });
    }
};`;

function runWasmCode(language, code, onStatus) {
    return new Promise((resolve, reject) => {
        const workerUrl = URL.createObjectURL(new Blob([wasmWorkerSource], { type: "text/javascript" }));
        let worker;
        try {
            worker = new Worker(workerUrl, { type: "module" });
        } catch (error) {
            URL.revokeObjectURL(workerUrl);
            reject(error);
            return;
        }

        let settled = false;
        let timeout = window.setTimeout(() => finish(new Error("Runtime tải quá lâu. Kiểm tra kết nối Internet rồi thử lại.")), 180000);
        const cleanup = () => {
            window.clearTimeout(timeout);
            worker.terminate();
            URL.revokeObjectURL(workerUrl);
            if (cancelWasmWorker === cancelThisRun) cancelWasmWorker = null;
        };
        const finish = (error, output) => {
            if (settled) return;
            settled = true;
            cleanup();
            if (error) reject(error);
            else resolve(output);
        };
        const cancelThisRun = () => finish(new Error("Đã hủy lượt chạy mã."));
        cancelWasmWorker = cancelThisRun;

        worker.addEventListener("message", (event) => {
            if (event.data.type === "loading") {
                onStatus(event.data.message || "Đang tải runtime WebAssembly...");
            } else if (event.data.type === "progress") {
                onStatus(event.data.message);
            } else if (event.data.type === "ready") {
                onStatus("Runtime đã sẵn sàng; đang thực thi mã...");
                window.clearTimeout(timeout);
                timeout = window.setTimeout(() => finish(new Error("Mã chạy quá 15 giây và đã được dừng.")), 15000);
            } else if (event.data.type === "result") {
                finish(null, { output: event.data.output, diagnostics: event.data.diagnostics || "" });
            } else if (event.data.type === "error") {
                finish(new Error(event.data.message));
            }
        });
        worker.addEventListener("error", (event) => {
            finish(new Error(event.message || "Không thể khởi động WebAssembly worker."));
        });
        worker.postMessage({ language, code });
    });
}

const modelInfo = {
    "divide-conquer": {
        title: "Chia để trị.<br><span>Chia, giải, kết hợp.</span>",
        description: "Tìm tổng đoạn con lớn nhất: chia mảng, giải từng nửa rồi so sánh với đoạn cắt qua điểm giữa.",
        idea: "Đáp án nằm ở nửa trái, nửa phải hoặc băng qua điểm chia.",
        complexity: "O(n log n) thời gian · O(log n) ngăn xếp",
        resource: "#tai-nguyen",
        label: "ĐOẠN CON · CHIA ĐỂ TRỊ",
        formula: "solve(left) + solve(right) + <span class=\"code-accent\">crossing</span>;"
    },
    bubble: {
        title: "Thử nghiệm.<br><span>Quan sát. Hiểu sâu.</span>",
        description: "So sánh các cặp phần tử liền kề; mỗi lượt đẩy phần tử lớn nhất về cuối dãy.",
        idea: "Đổi chỗ hai phần tử kề nhau nếu chúng sai thứ tự.",
        complexity: "O(n²) thời gian · O(1) bộ nhớ",
        resource: "#tai-nguyen",
        label: "SẮP XẾP MẢNG",
        formula: "<span class=\"code-accent\">if</span> (a[i] &gt; a[i + 1]) <span class=\"code-accent\">swap</span>(a[i], a[i + 1]);"
    },
    "binary-search": {
        title: "Tìm kiếm nhị phân.<br><span>Thu hẹp mỗi lần đoán.</span>",
        description: "Tìm số 22 trong dãy đã sắp xếp. Mỗi bước loại bỏ một nửa khoảng tìm kiếm.",
        idea: "So sánh phần tử giữa; cập nhật cận trái hoặc cận phải.",
        complexity: "O(log n) thời gian · O(1) bộ nhớ",
        resource: "#tai-nguyen",
        label: "TÌM SỐ 22 TRONG DÃY",
        formula: "<span class=\"code-accent\">mid</span> = (low + high) // 2;"
    },
    "merge-sort": {
        title: "Merge Sort.<br><span>Chia nhỏ rồi trộn lại.</span>",
        description: "Sắp xếp 8 số bằng cách trộn các nhóm con đã có thứ tự; mỗi hàng là một vòng gộp.",
        idea: "Tách thành nhóm nhỏ, trộn hai nhóm đã sắp xếp.",
        complexity: "O(n log n) thời gian · O(n) bộ nhớ",
        resource: "#tai-nguyen",
        label: "CÁC LỚP TRỘN MẢNG",
        formula: "merge(left, right) → <span class=\"code-accent\">sorted array</span>;"
    },
    stack: {
        title: "Ngăn xếp.<br><span>Vào sau, ra trước.</span>",
        description: "Thử Push để thêm vào đỉnh và Pop để lấy phần tử ở đỉnh ngăn xếp.",
        idea: "LIFO: phần tử thêm sau được lấy ra trước.",
        complexity: "Push / Pop: O(1)",
        resource: "#tai-nguyen",
        label: "MÔ HÌNH LIFO",
        formula: "push(x) → top; pop() → <span class=\"code-accent\">top</span>;"
    },
    queue: {
        title: "Hàng đợi.<br><span>Vào trước, ra trước.</span>",
        description: "Mô phỏng hàng chờ: thêm người ở cuối hàng và phục vụ người ở đầu hàng.",
        idea: "FIFO: phần tử thêm trước được lấy ra trước.",
        complexity: "Enqueue / Dequeue: O(1)",
        resource: "#tai-nguyen",
        label: "MÔ HÌNH FIFO",
        formula: "enqueue(x) → rear; dequeue() → <span class=\"code-accent\">front</span>;"
    },
    graph: {
        title: "Duyệt đồ thị.<br><span>Khám phá từng đỉnh.</span>",
        description: "Theo dõi thứ tự thăm các đỉnh trên đồ thị nhỏ; đổi BFS/DFS để so sánh cách duyệt.",
        idea: "BFS dùng hàng đợi; DFS ưu tiên đi sâu bằng ngăn xếp.",
        complexity: "O(V + E) thời gian · O(V) bộ nhớ",
        resource: "#tai-nguyen",
        label: "ĐỒ THỊ 3D · ĐIỂM BẮT ĐẦU A",
        formula: "BFS: queue · DFS: <span class=\"code-accent\">stack</span>;"
    },
    kruskal: {
        title: "Kruskal.<br><span>Nối các thành phần với chi phí nhỏ nhất.</span>",
        description: "Xét cạnh theo trọng số tăng dần; DSU bỏ qua cạnh tạo chu trình và giữ lại cây khung nhỏ nhất.",
        idea: "Chọn cạnh nhẹ nhất nối hai thành phần khác nhau; tổng trọng số mẫu là 16.",
        complexity: "O(E log E) thời gian · O(V) bộ nhớ",
        resource: "#tai-nguyen",
        label: "KRUSKAL · CÂY KHUNG NHỎ NHẤT",
        formula: "edge(u,v): <span class=\"code-accent\">find(u) ≠ find(v)</span> → union;"
    },
    "union-find": {
        title: "Union-Find.<br><span>Gộp tập hợp, tìm đại diện.</span>",
        description: "A–F là sáu đỉnh (tương ứng chỉ số 0–5 trong mã). Mũi tên chỉ từ nút con tới parent; gốc là nút tự làm cha. Màu giống nhau nghĩa là cùng tập.",
        idea: "find lần theo parent đến gốc rồi nén đường đi. union nối hai gốc, treo cây nhỏ dưới cây lớn; connected so sánh hai gốc.",
        complexity: "O(α(n)) khấu hao mỗi thao tác · O(n) bộ nhớ",
        resource: "#tai-nguyen",
        label: "DSU · parent / root",
        formula: "find(x): cha đến gốc · union(a,b): nối hai gốc · connected(a,b): <span class=\"code-accent\">so sánh gốc</span>"
    },
    pathfinding: {
        title: "Tìm đường trên lưới.<br><span>Đi tới đích, tránh vật cản.</span>",
        description: "So sánh BFS và A* trên lưới 9 × 9 được dựng nổi trong không gian 3D. Nhân vật trượt trên đường tìm được; bước chéo cập nhật cả hai tọa độ cùng lúc.",
        idea: "BFS mở rộng theo lớp; A* ưu tiên g(n) + h(n), với h là khoảng cách chéo.",
        complexity: "BFS O(V + E) · A* dùng heuristic",
        resource: "#tai-nguyen",
        label: "LƯỚI KHỐI 3D · 8 HƯỚNG",
        formula: "A*: <span class=\"code-accent\">f(n) = g(n) + h(n)</span>; h = khoảng cách chéo;"
    },
    "hash-table": {
        title: "Bảng băm.<br><span>Tìm nhanh theo khóa.</span>",
        description: "Băm khóa vào một trong năm ô; các khóa cùng ô được nối thành chuỗi để xử lý va chạm.",
        idea: "bucket = key mod 5; xử lý va chạm bằng chaining.",
        complexity: "Tra cứu trung bình O(1) · xấu nhất O(n)",
        resource: "#tai-nguyen",
        label: "BẢNG BĂM 5 Ô · CHAINING",
        formula: "bucket = <span class=\"code-accent\">key % 5</span>;"
    },
    bst: {
        title: "Cây tìm kiếm nhị phân.<br><span>Mỗi nhánh có quy tắc.</span>",
        description: "Thêm lần lượt các giá trị vào cây: nhỏ hơn đi trái, lớn hơn đi phải.",
        idea: "Duyệt từ gốc để tìm vị trí phù hợp cho nút mới.",
        complexity: "Trung bình O(log n) · xấu nhất O(n)",
        resource: "#tai-nguyen",
        label: "THÊM NÚT VÀO CÂY",
        formula: "value &lt; node ? left : <span class=\"code-accent\">right</span>;"
    },
    dp: {
        title: "Quy hoạch động.<br><span>Ghi nhớ để đi xa.</span>",
        description: "Bài toán Fibonacci: tính F(10) bằng cách dùng lại hai kết quả liền trước thay vì tính lặp nhiều lần.",
        idea: "F(i) = F(i - 1) + F(i - 2); lưu từng đáp án con.",
        complexity: "O(n) thời gian · O(n) bộ nhớ",
        resource: "#tai-nguyen",
        label: "FIBONACCI · BẢNG DP",
        formula: "<span class=\"code-accent\">dp[i]</span> = dp[i - 1] + dp[i - 2];"
    },
    binary: {
        title: "Sinh nhị phân.<br><span>Liệt kê có hệ thống.</span>",
        description: "Sinh lần lượt mọi xâu nhị phân độ dài n. Mô hình cho phép đổi n để quan sát số trường hợp tăng theo 2ⁿ.",
        idea: "Mỗi vị trí chọn 0 hoặc 1; đếm từ 0 đến 2ⁿ − 1.",
        complexity: "2ⁿ kết quả · O(n) mỗi kết quả",
        resource: "#tai-nguyen",
        label: "SINH XÂU NHỊ PHÂN",
        formula: "số xâu độ dài n = <span class=\"code-accent\">2ⁿ</span>;"
    },
    window: {
        title: "Cửa sổ trượt.<br><span>Cập nhật, không tính lại.</span>",
        description: "Tìm tổng lớn nhất của một đoạn liên tiếp có k phần tử trên dãy số mẫu.",
        idea: "Bỏ số rời cửa sổ, cộng số mới đi vào.",
        complexity: "O(n) thời gian · O(1) bộ nhớ",
        resource: "#tai-nguyen",
        label: "TỔNG LỚN NHẤT · K = 3",
        formula: "sum = sum − <span class=\"code-accent\">a[left]</span> + a[left + k];"
    },
    modulo: {
        title: "Đồng dư thức.<br><span>Tính trên số dư.</span>",
        description: "Theo dõi từng bước để tính (a + b) mod m; có thể nhập dữ liệu mới vào mô hình.",
        idea: "Lấy phần dư sau phép cộng; kết quả luôn thuộc [0, m − 1].",
        complexity: "Thời gian O(1) · chuẩn hóa số dư",
        resource: "#tai-nguyen",
        label: "PHÉP CỘNG MODULO",
        formula: "(a + b) mod m = <span class=\"code-accent\">((a mod m) + (b mod m)) mod m</span>;"
    },
    pointers: {
        title: "Hai con trỏ.<br><span>Thu hẹp không gian tìm.</span>",
        description: "Tìm hai số trong mảng đã sắp xếp có tổng bằng mục tiêu; con trỏ trái/phải di chuyển theo kết quả so sánh.",
        idea: "Tổng nhỏ thì tăng trái; tổng lớn thì giảm phải.",
        complexity: "O(n) thời gian · O(1) bộ nhớ",
        resource: "#tai-nguyen",
        label: "TÌM CẶP CÓ TỔNG = 13",
        formula: "<span class=\"code-accent\">sum &lt; target</span> ? left++ : right--;"
    },
    "linked-list": {
        title: "Danh sách liên kết.<br><span>Nối các nút dữ liệu.</span>",
        description: "Thử thêm đầu/cuối, xóa theo giá trị hoặc đảo chiều các nút trong danh sách đơn.",
        idea: "Mỗi nút giữ giá trị và liên kết tới nút kế tiếp.",
        complexity: "Thêm đầu O(1) · tìm/xóa O(n)",
        resource: "#tai-nguyen",
        label: "DANH SÁCH ĐƠN",
        formula: "node.next = <span class=\"code-accent\">head</span>; head = node;"
    }
};

Object.assign(modelInfo, {
    "brute-force": {
        title: "Vét cạn.<br><span>Kiểm tra mọi khả năng.</span>",
        description: "Thử từng cặp phần tử để tìm hai số có tổng bằng mục tiêu; có thể nhập mục tiêu khác.",
        idea: "Duyệt các cặp chỉ số i < j cho tới khi tìm thấy hoặc hết cặp.",
        complexity: "O(n²) thời gian · O(1) bộ nhớ",
        resource: "#tai-nguyen",
        label: "VÉT CẠN · TÌM CẶP TỔNG",
        formula: "for i: for j &gt; i: <span class=\"code-accent\">a[i] + a[j] == target</span>;"
    },
    "sentinel-search": {
        title: "Tìm kiếm lính canh.<br><span>Dừng đúng lúc, không vượt biên.</span>",
        description: "Thêm mục tiêu vào cuối dãy làm lính canh, rồi tìm tuần tự và kiểm tra kết quả.",
        idea: "Lính canh bảo đảm vòng tìm dừng; so sánh vị trí với độ dài ban đầu để xác nhận tìm thấy.",
        complexity: "O(n) thời gian · O(1) bộ nhớ phụ",
        resource: "#tai-nguyen",
        label: "TÌM TUẦN TỰ · CÓ LÍNH CANH",
        formula: "while a[i] != target: i++;<br><span class=\"code-accent\">i &lt; original_length</span> ? found : missing;"
    },
    recursion: {
        title: "Đệ quy.<br><span>Mỗi lời gọi là một khung mới.</span>",
        description: "Theo dõi lời gọi factorial(5) đi xuống điều kiện dừng rồi trả kết quả ngược lên.",
        idea: "Mỗi lời gọi lưu n; khi chạm n = 1, các khung lần lượt trả kết quả.",
        complexity: "O(n) thời gian · O(n) ngăn xếp",
        resource: "#tai-nguyen",
        label: "CALL STACK · FACTORIAL(5)",
        formula: "factorial(n) = n × <span class=\"code-accent\">factorial(n − 1)</span>;"
    },
    backtracking: {
        title: "Quay lui.<br><span>Thử, đi sâu, hoàn tác.</span>",
        description: "Tạo hoán vị của [1, 2, 3]. Mỗi bước chọn một số hoặc quay lại để thử nhánh tiếp theo.",
        idea: "Lưu lựa chọn hiện tại; khi hết lựa chọn thì bỏ lựa chọn cuối và thử nhánh khác.",
        complexity: "Hoán vị: O(n · n!) thời gian · O(n) ngăn xếp",
        resource: "#tai-nguyen",
        label: "CÂY LỰA CHỌN · HOÁN VỊ",
        formula: "choose → recurse → <span class=\"code-accent\">undo</span>;"
    },
    "quick-sort": {
        title: "Quick Sort.<br><span>Phân hoạch quanh pivot.</span>",
        description: "Dùng phần tử cuối đoạn làm pivot, đưa giá trị nhỏ hơn sang trái rồi đệ quy hai phía.",
        idea: "Sau mỗi phân hoạch, pivot nằm đúng vị trí cuối cùng của nó.",
        complexity: "Trung bình O(n log n) · xấu nhất O(n²)",
        resource: "#tai-nguyen",
        label: "QUICK SORT · PIVOT CUỐI ĐOẠN",
        formula: "a[i] ≤ <span class=\"code-accent\">pivot</span> → đưa sang trái;"
    },
    "counting-sort": {
        title: "Counting Sort.<br><span>Đếm trước, dựng lại sau.</span>",
        description: "Đếm tần suất các số nguyên không âm trong mảng mẫu rồi ghi lại theo thứ tự tăng dần.",
        idea: "Dùng bảng đếm theo miền giá trị thay vì so sánh từng cặp phần tử.",
        complexity: "O(n + k) thời gian · O(k) bộ nhớ",
        resource: "#tai-nguyen",
        label: "BẢNG TẦN SUẤT · MIỀN 0–8",
        formula: "count[value] += 1; <span class=\"code-accent\">write values by count</span>;"
    },
    heap: {
        title: "Heap.<br><span>Cây nhị phân lưu bằng mảng.</span>",
        description: "Xây min heap và lấy lần lượt phần tử ưu tiên nhất để quan sát cách phần tử đổi vị trí.",
        idea: "Mỗi nút cha ≤ con trong min heap; thao tác thêm/lấy khôi phục tính chất bằng sift.",
        complexity: "Xây dựng O(n) · thêm/lấy O(log n)",
        resource: "#tai-nguyen",
        label: "HEAP · MẢNG VÀ CÂY 2D",
        formula: "parent(i) = (i − 1) // 2;"
    },
    "max-heap": {
        title: "Max Heap.<br><span>Giá trị lớn nhất ở gốc.</span>",
        description: "Chèn các số vào max heap rồi lấy cực đại; các nút cha luôn không nhỏ hơn nút con.",
        idea: "Mỗi lần lấy gốc, phần tử cuối thay thế và sift xuống để phục hồi heap.",
        complexity: "Xem cực đại O(1) · thêm/lấy O(log n)",
        resource: "#tai-nguyen",
        label: "MAX HEAP · LẤY CỰC ĐẠI",
        formula: "parent(i) ≥ <span class=\"code-accent\">child(i)</span>;"
    },
    "min-heap": {
        title: "Min Heap.<br><span>Giá trị nhỏ nhất ở gốc.</span>",
        description: "Chèn các số vào min heap rồi lấy cực tiểu theo thứ tự ưu tiên.",
        idea: "Mỗi lần lấy gốc, sift xuống bằng cách đổi với con nhỏ hơn.",
        complexity: "Xem cực tiểu O(1) · thêm/lấy O(log n)",
        resource: "#tai-nguyen",
        label: "MIN HEAP · LẤY CỰC TIỂU",
        formula: "parent(i) ≤ <span class=\"code-accent\">child(i)</span>;"
    },
    "priority-max": {
        title: "Priority Queue Max.<br><span>Ưu tiên giá trị lớn nhất.</span>",
        description: "Mô phỏng hàng đợi ưu tiên cực đại bằng max heap; phần tử lớn nhất được lấy trước.",
        idea: "Đọc đỉnh O(1); thêm hoặc lấy đỉnh cần O(log n).",
        complexity: "Xem đỉnh O(1) · thêm/lấy O(log n)",
        resource: "#tai-nguyen",
        label: "PRIORITY QUEUE · MAX",
        formula: "pop() → <span class=\"code-accent\">largest priority</span>;"
    },
    "priority-min": {
        title: "Priority Queue Min.<br><span>Ưu tiên giá trị nhỏ nhất.</span>",
        description: "Mô phỏng hàng đợi ưu tiên cực tiểu bằng min heap; phần tử nhỏ nhất được lấy trước.",
        idea: "Đọc đỉnh O(1); thêm hoặc lấy đỉnh cần O(log n).",
        complexity: "Xem đỉnh O(1) · thêm/lấy O(log n)",
        resource: "#tai-nguyen",
        label: "PRIORITY QUEUE · MIN",
        formula: "pop() → <span class=\"code-accent\">smallest priority</span>;"
    },
    "top-k": {
        title: "Top K.<br><span>Giữ lại k giá trị lớn nhất.</span>",
        description: "Duyệt dãy bằng min heap kích thước 3; nếu heap lớn hơn k, bỏ phần tử nhỏ nhất.",
        idea: "Gốc min heap là phần tử nhỏ nhất trong nhóm Top K hiện tại.",
        complexity: "O(n log k) thời gian · O(k) bộ nhớ",
        resource: "#tai-nguyen",
        label: "TOP 3 · MIN HEAP GIỮ KẾT QUẢ",
        formula: "if size > k: <span class=\"code-accent\">pop smallest</span>;"
    },
    "segment-tree": {
        title: "Segment Tree.<br><span>Gộp thông tin theo đoạn.</span>",
        description: "Xây cây tổng cho 8 phần tử và truy vấn tổng đoạn [2, 5] theo chỉ số bắt đầu từ 0.",
        idea: "Mỗi nút lưu tổng đoạn; truy vấn bỏ qua đoạn ngoài phạm vi và lấy trọn đoạn nằm trong.",
        complexity: "Xây dựng O(n) · truy vấn/cập nhật O(log n)",
        resource: "#tai-nguyen",
        label: "SEGMENT TREE · QUERY [2, 5]",
        formula: "sum(parent) = sum(left) + <span class=\"code-accent\">sum(right)</span>;"
    }
});

let activeModel = "bubble";
let autoTimer = null;
let modelStepHistory = [];
let bubbleFrames = [];
let bubbleFrame = 0;
const binarySearchValues = [3, 7, 10, 14, 18, 22, 27, 31, 35];
let binarySearchState = { low: 0, high: binarySearchValues.length, target: 22, mode: "lower_bound", checked: null, result: null, action: null, steps: 0 };
const mergeInput = [8, 3, 6, 2, 7, 1, 5, 4];
let mergeState = { values: [...mergeInput], width: 1, history: [], steps: 0 };
let graphMode = "bfs";
let stackValues = [12, 7, 4];
let queueValues = [4, 8, 12];
const graphPoints = [
    { id: "A", x: 210, y: 25 },
    { id: "B", x: 105, y: 90 },
    { id: "C", x: 315, y: 90 },
    { id: "D", x: 45, y: 165 },
    { id: "E", x: 165, y: 165 },
    { id: "F", x: 315, y: 165 }
];
const graphEdges = [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["E", "F"]];
let graphState = { mode: "bfs", frontier: ["A"], visited: [], seen: ["A"], current: null, codeAction: null, steps: 0, distances: {} };
const kruskalEdges = [
    { u: "A", v: "C", w: 1 }, { u: "C", v: "F", w: 2 }, { u: "B", v: "E", w: 3 },
    { u: "A", v: "B", w: 4 }, { u: "E", v: "F", w: 5 }, { u: "B", v: "D", w: 6 }, { u: "C", v: "E", w: 7 }
];
let kruskalState = { index: 0, parent: ["A", "B", "C", "D", "E", "F"], chosen: [], rejected: [], current: null, total: 0, steps: 0 };
const unionFindVertices = ["A", "B", "C", "D", "E", "F"];
const unionFindOperations = [
    { type: "union", a: "A", b: "B" }, { type: "union", a: "C", b: "D" },
    { type: "find", a: "D" }, { type: "union", a: "B", b: "C" },
    { type: "connected", a: "A", b: "D" }, { type: "union", a: "E", b: "F" },
    { type: "connected", a: "A", b: "F" }
];
let unionFindState = { parent: [...unionFindVertices], size: unionFindVertices.map(() => 1), index: 0, current: null, result: null, components: unionFindVertices.length, steps: 0 };
const movementSize = 9;
const movementStart = { row: 0, col: 0 };
const movementGoal = { row: movementSize - 1, col: movementSize - 1 };
const movementWalls = new Set([
    "0,2", "0,3", "0,4", "1,4", "2,1", "2,4", "2,6",
    "3,4", "3,6", "4,2", "4,3", "4,4", "5,4", "6,1",
    "6,4", "6,6", "7,1", "7,3", "7,6"
]);
const movementDirections = [
    [-1, 0], [-1, 1], [0, 1], [1, 1],
    [1, 0], [1, -1], [0, -1], [-1, -1]
];
let movementAlgorithm = "astar";
let movementState = {
    phase: "idle",
    path: [],
    explored: new Set(),
    index: 0,
    position: { ...movementStart },
    source: null
};
let wasmRunInProgress = false;
let wasmRunId = 0;
let cancelWasmWorker = null;
let hashBuckets = Array.from({ length: 5 }, () => []);
let lastHashAction = null;
let lastDataStructureAction = null;
const bstInsertions = [8, 3, 10, 1, 6, 14, 4, 7, 13];
let bstRoot = null;
let bstNext = 0;
let dpValues = [];
let dpNext = 2;
let binarySize = 3;
let binaryCount = 0;
const windowValues = [2, 1, 5, 1, 3, 2];
const windowSize = 3;
let windowStart = 0;
let windowSum = 0;
let windowBest = 0;
let windowBestStart = 0;
let windowLastAction = null;
let moduloState = { a: 17, b: 29, mod: 12, stage: 0 };
const pointerValues = [1, 2, 4, 6, 8, 9];
let pointerState = { left: 0, right: pointerValues.length - 1, target: 13, moves: 0, result: null, action: null };
let linkedValues = [];
let algorithmFrames = [];
let algorithmFrameIndex = 0;
const bruteForceValues = [2, 7, 11, 15, 3];
let bruteForceTarget = 18;
const sentinelValues = [4, 8, 12, 17, 21];
let sentinelTarget = 17;

function setStepLabel(step, total) {
    stepLabel.textContent = total === null ? `BƯỚC ${step}` : `BƯỚC ${step} / ${total}`;
}

function setStatus(message) {
    modelStatus.textContent = message;
}

function createBubbleFrames(values) {
    const working = [...values];
    const frames = [{
        values: [...working],
        compared: [],
        swapped: false,
        sortedFrom: working.length,
        message: "Nhấn “Bắt đầu” hoặc “Từng bước” để xem Bubble Sort."
    }];

    for (let end = working.length - 1; end > 0; end -= 1) {
        for (let index = 0; index < end; index += 1) {
            const left = working[index];
            const right = working[index + 1];
            const swapped = left > right;
            if (swapped) {
                working[index] = right;
                working[index + 1] = left;
            }
            frames.push({
                values: [...working],
                compared: [index, index + 1],
                swapped,
                sortedFrom: end + 1,
                message: swapped
                    ? `${left} lớn hơn ${right} — đổi chỗ hai phần tử.`
                    : `${left} nhỏ hơn hoặc bằng ${right} — giữ nguyên vị trí.`
            });
        }
        frames[frames.length - 1].sortedFrom = end;
    }

    frames.push({
        values: [...working],
        compared: [],
        swapped: false,
        sortedFrom: 0,
        message: "Hoàn tất! Dãy số đã được sắp xếp tăng dần."
    });
    return frames;
}

function renderBubble() {
    const frame = bubbleFrames[bubbleFrame];
    const bars = document.createElement("div");
    bars.className = "bars";
    bars.setAttribute("role", "img");
    bars.setAttribute("aria-label", `Dãy số: ${frame.values.join(", ")}`);

    frame.values.forEach((value, index) => {
        const bar = document.createElement("div");
        bar.className = "bar";
        if (frame.compared.includes(index)) bar.classList.add("is-active");
        if (bubbleFrame === bubbleFrames.length - 1 || index >= frame.sortedFrom) bar.classList.add("is-sorted");
        bar.style.height = `${28 + value * 11}px`;
        bar.textContent = String(value);
        bars.append(bar);
    });
    modelCanvas.replaceChildren(bars);
    setStepLabel(bubbleFrame, bubbleFrames.length - 1);
    setStatus(frame.message);
}

function makeSvgElement(name, attributes) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
}

function renderBinarySearch() {
    const board = document.createElement("div");
    board.className = "binary-search-board";
    const middle = binarySearchState.result === null && binarySearchState.low < binarySearchState.high
        ? Math.floor((binarySearchState.low + binarySearchState.high) / 2)
        : binarySearchState.checked;

    binarySearchValues.forEach((value, index) => {
        const cell = document.createElement("div");
        cell.className = "search-cell";
        if (index < binarySearchState.low || index >= binarySearchState.high) cell.classList.add("is-eliminated");
        if (index === middle && binarySearchState.result === null) cell.classList.add("is-active");
        if (binarySearchState.mode === "binary_search" && binarySearchState.result === true && index === binarySearchState.low) cell.classList.add("is-found");
        const position = document.createElement("small");
        position.textContent = String(index);
        const number = document.createElement("strong");
        number.textContent = String(value);
        const marker = document.createElement("span");
        marker.textContent = [
            index === binarySearchState.low ? "L" : "",
            index === middle && binarySearchState.result === null ? "M" : "",
            index === binarySearchState.high ? "R" : ""
        ].filter(Boolean).join("·");
        cell.append(position, number, marker);
        board.append(cell);
    });
    modelCanvas.replaceChildren(board);
    setStepLabel(binarySearchState.steps, 5);
    if (binarySearchState.result !== null) {
        const value = binarySearchState.mode === "binary_search" ? (binarySearchState.result ? "true" : "false") : binarySearchState.result;
        setStatus(`${binarySearchState.mode}(${binarySearchState.target}) = ${value}.`);
    } else {
        setStatus(`Xét đoạn [${binarySearchState.low}, ${binarySearchState.high}): so sánh ${binarySearchValues[middle]} với ${binarySearchState.target}.`);
    }
}

function mergeRuns(values, width) {
    const merged = [];
    for (let start = 0; start < values.length; start += width * 2) {
        const left = values.slice(start, start + width);
        const right = values.slice(start + width, start + width * 2);
        let leftIndex = 0;
        let rightIndex = 0;
        while (leftIndex < left.length && rightIndex < right.length) {
            if (left[leftIndex] <= right[rightIndex]) {
                merged.push(left[leftIndex]);
                leftIndex += 1;
            } else {
                merged.push(right[rightIndex]);
                rightIndex += 1;
            }
        }
        merged.push(...left.slice(leftIndex), ...right.slice(rightIndex));
    }
    return merged;
}

function renderMergeSort() {
    const board = document.createElement("div");
    board.className = "merge-board";
    mergeState.history.forEach((row, rowIndex) => {
        const line = document.createElement("div");
        line.className = "merge-level";
        const label = document.createElement("small");
        label.className = "merge-label";
        label.textContent = rowIndex === 0 ? "ĐẦU VÀO" : `NHÓM ${row.width * 2}`;
        const cells = document.createElement("div");
        cells.className = "merge-row";
        row.values.forEach((value, index) => {
            const cell = document.createElement("span");
            cell.className = "merge-cell";
            if (rowIndex > 0 && index % (row.width * 2) === 0) cell.classList.add("group-start");
            cell.textContent = String(value);
            cells.append(cell);
        });
        line.append(label, cells);
        board.append(line);
    });
    modelCanvas.replaceChildren(board);
    setStepLabel(mergeState.steps, 3);
    setStatus(mergeState.width < mergeInput.length
        ? `Trộn các cặp nhóm con có tối đa ${mergeState.width} phần tử mỗi nhóm.`
        : "Hoàn tất! Hàng cuối là dãy đã được sắp xếp.");
}

function renderStack() {
    const board = document.createElement("div");
    board.className = "stack-board";
    const top = document.createElement("div");
    top.className = "stack-top-label";
    top.textContent = "ĐỈNH · TOP";
    board.append(top);
    [...stackValues].reverse().forEach((value, index) => {
        const cell = document.createElement("div");
        cell.className = `stack-cell${index === 0 ? " is-top" : ""}`;
        cell.textContent = String(value);
        board.append(cell);
    });
    if (stackValues.length === 0) {
        const empty = document.createElement("div");
        empty.className = "stack-empty";
        empty.textContent = "Ngăn xếp rỗng";
        board.append(empty);
    }
    modelCanvas.replaceChildren(board);
    setStepLabel(`${stackValues.length} PHẦN TỬ`, null);
    setStatus(stackValues.length ? `Phần tử ${stackValues[stackValues.length - 1]} đang ở đỉnh.` : "Không còn phần tử nào trong ngăn xếp.");
}

function renderQueue() {
    const board = document.createElement("div");
    board.className = "queue-board";
    if (queueValues.length === 0) {
        const empty = document.createElement("span");
        empty.className = "stack-empty";
        empty.textContent = "Hàng đợi rỗng";
        board.append(empty);
    }
    queueValues.forEach((value, index) => {
        const item = document.createElement("div");
        item.className = "queue-item";
        const label = document.createElement("small");
        label.textContent = index === 0 ? "FRONT" : index === queueValues.length - 1 ? "REAR" : "";
        const number = document.createElement("strong");
        number.textContent = String(value);
        item.append(label, number);
        board.append(item);
        if (index < queueValues.length - 1) {
            const arrow = document.createElement("span");
            arrow.className = "queue-arrow";
            arrow.textContent = "→";
            board.append(arrow);
        }
    });
    modelCanvas.replaceChildren(board);
    setStepLabel(`${queueValues.length} PHẦN TỬ`, null);
    setStatus(queueValues.length ? `Phần tử ${queueValues[0]} sẽ được lấy ra trước.` : "Hàng đợi đang trống.");
}

function renderGraph() {
    const svg = makeSvgElement("svg", { viewBox: "0 0 360 200", class: "graph-board", role: "img", "aria-label": `Đồ thị đang mô phỏng ${graphState.mode.toUpperCase()}` });
    const pointById = Object.fromEntries(graphPoints.map((point) => [point.id, point]));
    graphEdges.forEach(([from, to]) => {
        const first = pointById[from];
        const second = pointById[to];
        const line = makeSvgElement("line", { x1: first.x, y1: first.y, x2: second.x, y2: second.y, class: graphState.visited.includes(from) && graphState.visited.includes(to) ? "sim-graph-edge is-traversed" : "sim-graph-edge" });
        svg.append(line);
    });
    graphPoints.forEach((point) => {
        const group = makeSvgElement("g", { class: "graph-vertex" });
        const status = point.id === graphState.current ? "is-current"
            : graphState.visited.includes(point.id) ? "is-visited"
                : graphState.frontier.includes(point.id) ? "is-frontier" : "";
        const circle = makeSvgElement("circle", { cx: point.x, cy: point.y, r: 17, class: `graph-vertex-circle ${status}`.trim() });
        const label = makeSvgElement("text", { x: point.x, y: point.y + 4, class: "graph-vertex-label" });
        label.textContent = point.id;
        group.append(circle, label);
        svg.append(group);
    });
    modelCanvas.replaceChildren(svg);
    setStepLabel(graphState.steps, null);
    if (graphState.mode === "dijkstra") {
        graphPoints.forEach((point) => {
            const label = [...svg.querySelectorAll(".graph-vertex-label")].find((node) => node.textContent === point.id);
            if (label) label.textContent = `${point.id}:${graphState.distances[point.id] ?? "∞"}`;
        });
        setStatus(graphState.visited.length === graphPoints.length
            ? `Dijkstra hoàn tất từ A. Khoảng cách ngắn nhất: ${graphPoints.map((p) => `${p.id}=${graphState.distances[p.id]}`).join(", ")}.`
            : graphState.current ? `Đã chốt ${graphState.current} với khoảng cách ${graphState.distances[graphState.current]}; đang nới lỏng các cạnh kề.` : "Dijkstra bắt đầu tại A với dist[A] = 0.");
        return;
    }
    const todo = graphState.mode === "bfs" ? "Hàng đợi" : "Ngăn xếp";
    setStatus(graphState.current
        ? `Đang thăm ${graphState.current}. ${todo}: ${graphState.frontier.join(" → ") || "rỗng"}.`
        : `${graphState.mode.toUpperCase()} bắt đầu tại A. ${todo}: ${graphState.frontier.join(" → ")}.`);
    if (!graphState.frontier.length && graphState.visited.length === graphPoints.length) {
        setStatus(`Hoàn tất ${graphState.mode.toUpperCase()}! Thứ tự thăm: ${graphState.visited.join(" → ")}.`);
    }
}

function renderKruskal() {
    const svg = makeSvgElement("svg", { viewBox: "0 0 360 200", class: "graph-board kruskal-board", role: "img", "aria-label": "Mô hình đồ thị có trọng số đang mô phỏng thuật toán Kruskal" });
    const pointById = Object.fromEntries(graphPoints.map((point) => [point.id, point]));
    kruskalEdges.forEach((edge, index) => {
        const a = pointById[edge.u], b = pointById[edge.v];
        const selected = kruskalState.chosen.includes(index);
        const rejected = kruskalState.rejected.includes(index);
        const current = kruskalState.current === index;
        const line = makeSvgElement("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: `kruskal-edge${selected ? " is-selected" : ""}${current ? (rejected ? " is-rejected" : "") + " is-current" : ""}`, "stroke-dasharray": rejected ? "5 4" : "none" });
        svg.append(line);
        const weight = makeSvgElement("text", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 5, class: `kruskal-weight${current ? " is-current" : ""}`, "text-anchor": "middle" });
        weight.textContent = String(edge.w);
        svg.append(weight);
    });
    graphPoints.forEach((point) => {
        const circle = makeSvgElement("circle", { cx: point.x, cy: point.y, r: 17, class: "kruskal-vertex" });
        const label = makeSvgElement("text", { x: point.x, y: point.y + 4, class: "kruskal-vertex-label", "text-anchor": "middle" });
        label.textContent = point.id; svg.append(circle, label);
    });
    modelCanvas.replaceChildren(svg);
    setStepLabel(`${kruskalState.steps} cạnh · tổng ${kruskalState.total}`, null);
    if (kruskalState.chosen.length === graphPoints.length - 1) setStatus(`Hoàn tất cây khung nhỏ nhất: ${kruskalState.total}. Cạnh được chọn: ${kruskalState.chosen.map((i) => `${kruskalEdges[i].u}${kruskalEdges[i].v}`).join(", ")}.`);
    else if (kruskalState.current === null) setStatus("Sắp xếp các cạnh theo trọng số tăng dần. Nhấn từng bước để xét cạnh.");
    else {
        const edge = kruskalEdges[kruskalState.current];
        setStatus(`${edge.u}—${edge.v} (w=${edge.w}): ${kruskalState.rejected.includes(kruskalState.current) ? "bỏ qua vì tạo chu trình" : "chọn để nối hai thành phần"}. Tổng hiện tại: ${kruskalState.total}.`);
    }
}

function unionFindRoot(vertex, parents = unionFindState.parent) {
    const start = unionFindVertices.indexOf(vertex);
    if (start < 0) return null;
    let root = vertex;
    while (parents[unionFindVertices.indexOf(root)] !== root) {
        root = parents[unionFindVertices.indexOf(root)];
    }
    // Compress the full path so every find operation applies the same DSU rule.
    let current = vertex;
    while (parents[unionFindVertices.indexOf(current)] !== current) {
        const index = unionFindVertices.indexOf(current);
        const next = parents[index];
        parents[index] = root;
        current = next;
    }
    return root;
}

function renderUnionFind() {
    const svg = makeSvgElement("svg", { viewBox: "0 0 360 205", width: "360", height: "205", preserveAspectRatio: "xMidYMid meet", class: "graph-board union-find-board", role: "img", "aria-label": "Mô phỏng đồ thị 2D Union-Find: các đỉnh, gốc đại diện và liên kết cha" });
    const palette = ["#2563eb", "#7c3aed", "#059669", "#ea580c", "#db2777", "#0891b2"];
    const operation = unionFindState.current;
    const activeVertices = operation ? [operation.a, operation.b].filter(Boolean) : [];
    const acceptedUnion = operation?.type === "union" && unionFindState.result;
    const connectedResult = operation?.type === "connected" ? unionFindState.result : null;
    const defs = makeSvgElement("defs", {});
    const arrow = makeSvgElement("marker", { id: "union-find-arrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" });
    arrow.append(makeSvgElement("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#475569" }));
    defs.append(arrow);
    svg.append(defs);
    const points = [
        { id: "A", x: 60, y: 55 }, { id: "B", x: 145, y: 55 }, { id: "C", x: 230, y: 55 },
        { id: "D", x: 315, y: 55 }, { id: "E", x: 120, y: 145 }, { id: "F", x: 240, y: 145 }
    ];
    const pointById = Object.fromEntries(points.map((point) => [point.id, point]));
    unionFindVertices.forEach((vertex, index) => {
        const parent = unionFindState.parent[index];
        if (parent === vertex) return;
        const from = pointById[vertex], to = pointById[parent];
        const isNewUnionLink = acceptedUnion && operation.roots?.[1] === vertex;
        const isCompressedLink = operation?.compressed?.includes(vertex);
        const edgeClass = ["uf-edge", isNewUnionLink && "is-linking", isCompressedLink && "is-compressed"]
            .filter(Boolean).join(" ");
        const dx = to.x - from.x, dy = to.y - from.y;
        const distance = Math.hypot(dx, dy) || 1;
        const ux = dx / distance, uy = dy / distance;
        const nodeRadius = 20;
        svg.append(makeSvgElement("line", {
            x1: from.x + ux * nodeRadius, y1: from.y + uy * nodeRadius,
            x2: to.x - ux * (nodeRadius + 3), y2: to.y - uy * (nodeRadius + 3),
            stroke: palette[unionFindVertices.indexOf(unionFindRoot(vertex))],
            "stroke-width": 3, "marker-end": "url(#union-find-arrow)", class: edgeClass
        }));
    });
    points.forEach((point) => {
        const root = unionFindRoot(point.id);
        const isCurrent = activeVertices.includes(point.id);
        const isRoot = unionFindState.parent[unionFindVertices.indexOf(point.id)] === point.id;
        const connectedClass = connectedResult === null || !isCurrent
            ? ""
            : connectedResult ? "is-connected" : "is-disconnected";
        const isUnionRoot = acceptedUnion && operation.roots?.includes(point.id);
        const nodeClass = ["uf-node", isCurrent && "is-active", isRoot && "is-root", isUnionRoot && "is-union-root", connectedClass]
            .filter(Boolean).join(" ");
        const color = palette[unionFindVertices.indexOf(root)];
        svg.append(makeSvgElement("circle", { cx: point.x, cy: point.y, r: 18, fill: "#fff", stroke: isCurrent ? "#f59e0b" : color, "stroke-width": isCurrent ? 5 : 3, class: nodeClass }));
        const label = makeSvgElement("text", { x: point.x, y: point.y + 4, "text-anchor": "middle", fill: "#111827", "font-size": 12, "font-weight": 700 });
        label.textContent = point.id;
        svg.append(label);
        const parentLabel = makeSvgElement("text", { x: point.x, y: point.y + 31, "text-anchor": "middle", fill: "#475569", "font-size": 10 });
        parentLabel.textContent = `cha: ${unionFindState.parent[unionFindVertices.indexOf(point.id)]}`;
        svg.append(parentLabel);
    });
    modelCanvas.replaceChildren(svg);
    setStepLabel(`${unionFindState.steps} thao tác · ${unionFindState.components} tập`, null);
    if (!operation) setStatus("Ban đầu mỗi đỉnh là một tập riêng. Mũi nối đi từ nút con đến cha; gốc có parent trỏ về chính nó.");
    else if (operation.type === "union") {
        const [rootA, rootB] = operation.roots;
        setStatus(unionFindState.result
            ? `union(${operation.a}, ${operation.b}): find trả về ${rootA} và ${rootB}; nối gốc ${rootB} vào ${rootA}. Còn ${unionFindState.components} tập.`
            : `union(${operation.a}, ${operation.b}): cả hai đã có gốc ${rootA}, nên không đổi cấu trúc. Còn ${unionFindState.components} tập.`);
    } else if (operation.type === "find") {
        setStatus(`find(${operation.a}) = ${unionFindState.result}. Đường đi tới gốc được nén để lần tìm sau ngắn hơn.`);
    } else {
        const rootA = unionFindRoot(operation.a), rootB = unionFindRoot(operation.b);
        setStatus(`connected(${operation.a}, ${operation.b}): find trả về ${rootA} và ${rootB} → ${rootA === rootB ? "cùng tập, có kết nối" : "khác tập, chưa kết nối"}.`);
    }
    if (unionFindState.index >= unionFindOperations.length) {
        const last = unionFindState.current;
        const lastResult = last?.type === "connected" ? ` Kết quả cuối: connected(${last.a}, ${last.b}) = ${unionFindState.result}.` : "";
        setStatus(`Hoàn tất.${lastResult} Còn ${unionFindState.components} tập hợp.`);
    }
}

function renderHashTable() {
    const board = document.createElement("div");
    board.className = "hash-board";
    hashBuckets.forEach((bucket, index) => {
        const row = document.createElement("div");
        row.className = "hash-row";
        const label = document.createElement("span");
        label.className = "hash-index";
        label.textContent = `Ô ${index}`;
        const chain = document.createElement("div");
        chain.className = "hash-chain";
        if (!bucket.length) {
            const empty = document.createElement("small");
            empty.textContent = "trống";
            chain.append(empty);
        }
        bucket.forEach((key, keyIndex) => {
            const cell = document.createElement("span");
            cell.className = "hash-key";
            cell.textContent = String(key);
            chain.append(cell);
            if (keyIndex < bucket.length - 1) {
                const arrow = document.createElement("span");
                arrow.className = "node-arrow";
                arrow.textContent = "→";
                chain.append(arrow);
            }
        });
        row.append(label, chain);
        board.append(row);
    });
    modelCanvas.replaceChildren(board);
    const count = hashBuckets.reduce((total, bucket) => total + bucket.length, 0);
    setStepLabel(`${count} KHÓA`, null);
    setStatus(count ? `${count} khóa đang được phân vào các bucket.` : "Bảng băm đang trống. Thêm một khóa để bắt đầu.");
}

function insertBst(value) {
    const node = { value, left: null, right: null };
    if (!bstRoot) {
        bstRoot = node;
        return;
    }
    let current = bstRoot;
    while (true) {
        const side = value < current.value ? "left" : "right";
        if (!current[side]) {
            current[side] = node;
            return;
        }
        current = current[side];
    }
}

function renderBinaryTree() {
    const svg = makeSvgElement("svg", { viewBox: "0 0 420 215", class: "tree-board", role: "img", "aria-label": "Cây tìm kiếm nhị phân" });
    const nodes = [];
    const edges = [];
    function collect(node, x, y, offset) {
        if (!node) return;
        nodes.push({ node, x, y });
        if (node.left) {
            const child = { node: node.left, x: x - offset, y: y + 45 };
            edges.push({ x1: x, y1: y + 14, x2: child.x, y2: child.y - 14 });
            collect(node.left, child.x, child.y, offset / 2);
        }
        if (node.right) {
            const child = { node: node.right, x: x + offset, y: y + 45 };
            edges.push({ x1: x, y1: y + 14, x2: child.x, y2: child.y - 14 });
            collect(node.right, child.x, child.y, offset / 2);
        }
    }
    if (bstRoot) collect(bstRoot, 210, 28, 94);
    edges.forEach((edge) => svg.append(makeSvgElement("line", { ...edge, class: "tree-edge" })));
    nodes.forEach(({ node, x, y }) => {
        const circle = makeSvgElement("circle", { cx: x, cy: y, r: 14, class: "tree-node" });
        const label = makeSvgElement("text", { x, y: y + 4, class: "tree-node-label" });
        label.textContent = String(node.value);
        svg.append(circle, label);
    });
    if (!bstRoot) {
        const empty = makeSvgElement("text", { x: 210, y: 108, class: "tree-empty" });
        empty.textContent = "Cây rỗng · bắt đầu thêm nút";
        svg.append(empty);
    }
    modelCanvas.replaceChildren(svg);
}

function renderBst() {
    renderBinaryTree();
    setStepLabel(bstNext, bstInsertions.length);
    setStatus(bstNext < bstInsertions.length
        ? `Nút kế tiếp cần chèn: ${bstInsertions[bstNext]}. So sánh từ gốc để chọn nhánh.`
        : "Hoàn tất! Mọi giá trị đã được chèn vào cây.");
}

function renderDynamicProgramming() {
    const table = document.createElement("div");
    table.className = "dp-table";
    for (let index = 0; index <= 10; index += 1) {
        const cell = document.createElement("div");
        cell.className = "dp-cell";
        if (index < dpNext) cell.classList.add("is-ready");
        if (index === Math.min(dpNext, 10)) cell.classList.add("is-current");
        const label = document.createElement("small");
        label.textContent = `F(${index})`;
        const value = document.createElement("strong");
        value.textContent = dpValues[index] === undefined ? "·" : String(dpValues[index]);
        cell.append(label, value);
        table.append(cell);
    }
    modelCanvas.replaceChildren(table);
    setStepLabel(Math.min(dpNext - 2, 9), 9);
    setStatus(dpNext <= 10
        ? `Đang cần tính F(${dpNext}) = F(${dpNext - 1}) + F(${dpNext - 2}).`
        : `Hoàn tất! F(10) = ${dpValues[10]}; mỗi giá trị chỉ được tính một lần.`);
}

function renderBinaryGeneration() {
    const results = document.createElement("div");
    results.className = "binary-results";
    for (let index = 0; index < binaryCount; index += 1) {
        const term = document.createElement("span");
        term.className = "binary-term";
        if (index === binaryCount - 1) term.classList.add("is-current");
        term.textContent = index.toString(2).padStart(binarySize, "0");
        results.append(term);
    }
    if (binaryCount === 0) results.textContent = "Chưa sinh kết quả — nhấn “Từng bước”.";
    modelCanvas.replaceChildren(results);
    const total = 2 ** binarySize;
    setStepLabel(binaryCount, total);
    setStatus(binaryCount < total
        ? `Đã sinh ${binaryCount} trên ${total} xâu nhị phân độ dài ${binarySize}.`
        : `Hoàn tất! Đã sinh đủ ${total} xâu nhị phân.`);
}

function renderArray(values, getClassName, pointerLabels) {
    const array = document.createElement("div");
    array.className = "model-array";
    values.forEach((value, index) => {
        const item = document.createElement("div");
        item.className = `array-item ${getClassName(index)}`.trim();
        if (pointerLabels[index]) {
            const label = document.createElement("small");
            label.textContent = pointerLabels[index];
            item.append(label);
        }
        item.append(document.createTextNode(String(value)));
        array.append(item);
    });
    return array;
}

function isAdvancedModel(model = activeModel) {
    return advancedModelIds.includes(model);
}

function createAlgorithmFrames(model) {
    if (model === "divide-conquer") {
        const values = [-2, 1, -3, 4, -1, 2, 1, -5];
        const frames = [];
        const solve = (left, right, depth = 0) => {
            if (left === right) {
                frames.push({ kind: model, values, left, right, depth, message: `Trường hợp cơ sở: đoạn [${left}, ${right}] có tổng ${values[left]}.` });
                return values[left];
            }
            const mid = Math.floor((left + right) / 2);
            frames.push({ kind: model, values, left, right, mid, depth, message: `Chia đoạn [${left}, ${right}] tại ${mid} thành hai bài toán con.` });
            const a = solve(left, mid, depth + 1);
            const b = solve(mid + 1, right, depth + 1);
            let leftSum = 0, bestLeft = -Infinity;
            for (let i = mid; i >= left; i--) { leftSum += values[i]; bestLeft = Math.max(bestLeft, leftSum); }
            let rightSum = 0, bestRight = -Infinity;
            for (let i = mid + 1; i <= right; i++) { rightSum += values[i]; bestRight = Math.max(bestRight, rightSum); }
            const cross = bestLeft + bestRight;
            const best = Math.max(a, b, cross);
            frames.push({ kind: model, values, left, right, mid, depth, best, cross, message: `Kết hợp: trái ${a}, phải ${b}, cắt giữa ${cross}; chọn ${best}.` });
            return best;
        };
        solve(0, values.length - 1);
        return frames;
    }
    if (model === "brute-force") {
        const frames = [{
            kind: "brute-force",
            values: [...bruteForceValues],
            target: bruteForceTarget,
            left: null,
            right: null,
            result: null,
            message: "Thử lần lượt từng cặp chỉ số khác nhau."
        }];
        let result = null;
        for (let left = 0; left < bruteForceValues.length && result === null; left += 1) {
            for (let right = left + 1; right < bruteForceValues.length; right += 1) {
                const sum = bruteForceValues[left] + bruteForceValues[right];
                if (sum === bruteForceTarget) result = [left, right];
                frames.push({
                    kind: "brute-force",
                    values: [...bruteForceValues],
                    target: bruteForceTarget,
                    left,
                    right,
                    result,
                    message: result
                        ? `Tìm thấy ${bruteForceValues[left]} + ${bruteForceValues[right]} = ${bruteForceTarget} tại cặp chỉ số (${left}, ${right}).`
                        : `Thử cặp (${left}, ${right}): ${bruteForceValues[left]} + ${bruteForceValues[right]} = ${sum}, chưa khớp mục tiêu.`
                });
                if (result !== null) break;
            }
        }
        if (result === null) {
            frames.push({
                kind: "brute-force",
                values: [...bruteForceValues],
                target: bruteForceTarget,
                left: null,
                right: null,
                result: false,
                message: `Đã thử hết mọi cặp; không có cặp nào có tổng bằng ${bruteForceTarget}.`
            });
        }
        return frames;
    }

    if (model === "sentinel-search") {
        const length = sentinelValues.length;
        const values = [...sentinelValues, sentinelTarget];
        const frames = [{
            kind: "sentinel-search",
            values: [...sentinelValues],
            length,
            target: sentinelTarget,
            index: null,
            sentinelAdded: false,
            result: null,
            action: null,
            message: "Bắt đầu với dãy ban đầu; chưa thêm lính canh."
        }];
        frames.push({
            kind: "sentinel-search",
            values: [...values],
            length,
            target: sentinelTarget,
            index: null,
            sentinelAdded: true,
            result: null,
            action: "append",
            message: `Thêm ${sentinelTarget} vào cuối dãy làm lính canh.`
        });
        let index = 0;
        while (values[index] !== sentinelTarget) {
            frames.push({
                kind: "sentinel-search",
                values: [...values],
                length,
                target: sentinelTarget,
                index,
                sentinelAdded: true,
                result: null,
                action: "compare",
                message: `Vị trí ${index}: ${values[index]} khác ${sentinelTarget}; tiếp tục tìm.`
            });
            index += 1;
        }
        const found = index < length;
        frames.push({
            kind: "sentinel-search",
            values: [...values],
            length,
            target: sentinelTarget,
            index,
            sentinelAdded: true,
            result: found ? index : false,
            action: found ? "found" : "missing",
            message: found
                ? `Tìm thấy ${sentinelTarget} tại vị trí ${index} trong dãy ban đầu.`
                : `Dừng ở lính canh tại vị trí ${index}; ${sentinelTarget} không có trong dãy ban đầu.`
        });
        return frames;
    }

    if (model === "recursion") {
        const frames = [];
        const stack = [];
        let result = null;
        const save = (message) => frames.push({
            kind: "recursion",
            stack: stack.map((entry) => ({ ...entry })),
            result,
            message
        });
        save("Bắt đầu gọi factorial(5).");
        function factorial(n) {
            stack.push({ n, result: null, phase: "call" });
            save(`Gọi factorial(${n}); tạo một khung mới trên call stack.`);
            if (n <= 1) {
                stack[stack.length - 1].result = 1;
                stack[stack.length - 1].phase = "base";
                save("Chạm điều kiện dừng: factorial(1) = 1.");
            } else {
                const subResult = factorial(n - 1);
                stack[stack.length - 1].result = n * subResult;
                stack[stack.length - 1].phase = "return";
                save(`Trả về ${n} × ${subResult} = ${n * subResult}.`);
            }
            const value = stack[stack.length - 1].result;
            stack.pop();
            result = value;
            return value;
        }
        factorial(5);
        save("Hoàn tất: factorial(5) = 120.");
        return frames;
    }

    if (model === "backtracking") {
        const frames = [];
        const path = [];
        const results = [];
        const input = [1, 2, 3];
        const save = (message, remaining) => frames.push({
            kind: "backtracking",
            input: [...input],
            path: [...path],
            results: results.map((item) => [...item]),
            remaining: [...remaining],
            message
        });
        save("Chọn một giá trị để bắt đầu tạo hoán vị.", input);
        function visit(remaining) {
            if (!remaining.length) {
                results.push([...path]);
                save(`Tìm thấy hoán vị: ${path.join(" → ")}.`, remaining);
                return;
            }
            remaining.forEach((value) => {
                path.push(value);
                const next = remaining.filter((item) => item !== value);
                save(`Chọn ${value}; đi sâu với phần còn lại [${next.join(", ")}].`, next);
                visit(next);
                path.pop();
                save(`Quay lui khỏi ${value}; thử lựa chọn tiếp theo.`, remaining);
            });
        }
        visit(input);
        save("Hoàn tất: đã liệt kê đủ 6 hoán vị.", []);
        return frames;
    }

    if (model === "quick-sort") {
        const frames = [];
        const values = [8, 3, 6, 2, 7, 1, 5, 4];
        const save = (low, high, pivotIndex, activeIndex, message, done = false) => frames.push({
            kind: "quick-sort",
            values: [...values],
            low,
            high,
            pivotIndex,
            activeIndex,
            message,
            done
        });
        save(0, values.length - 1, null, null, "Chọn pivot cuối đoạn rồi phân hoạch mảng.");
        function sort(low, high) {
            if (low >= high) return;
            const pivot = values[high];
            save(low, high, high, null, `Pivot của đoạn [${low}, ${high}] là ${pivot}.`);
            let boundary = low;
            for (let current = low; current < high; current += 1) {
                if (values[current] <= pivot) {
                    [values[boundary], values[current]] = [values[current], values[boundary]];
                    save(low, high, high, current, `${values[boundary]} ≤ ${pivot}; đưa về phía trái pivot.`);
                    boundary += 1;
                } else {
                    save(low, high, high, current, `${values[current]} > ${pivot}; giữ ở phía phải.`);
                }
            }
            [values[boundary], values[high]] = [values[high], values[boundary]];
            save(low, high, boundary, boundary, `Đặt pivot ${pivot} vào vị trí ${boundary}.`);
            sort(low, boundary - 1);
            sort(boundary + 1, high);
        }
        sort(0, values.length - 1);
        save(0, values.length - 1, null, null, "Hoàn tất: mảng đã được sắp xếp tăng dần.", true);
        return frames;
    }

    if (model === "counting-sort") {
        const input = [4, 2, 2, 8, 3, 3, 1];
        const counts = Array(9).fill(0);
        const output = Array(input.length).fill(null);
        const frames = [{
            kind: "counting-sort",
            input: [...input],
            counts: [...counts],
            output: [...output],
            activeIndex: null,
            outputIndex: null,
            message: "Đếm số lần xuất hiện của từng giá trị."
        }];
        input.forEach((value, index) => {
            counts[value] += 1;
            frames.push({
                kind: "counting-sort",
                input: [...input],
                counts: [...counts],
                output: [...output],
                activeIndex: index,
                outputIndex: null,
                message: `Đếm được giá trị ${value}: xuất hiện ${counts[value]} lần.`
            });
        });
        let outputIndex = 0;
        counts.forEach((count, value) => {
            for (let copy = 0; copy < count; copy += 1) {
                output[outputIndex] = value;
                frames.push({
                    kind: "counting-sort",
                    input: [...input],
                    counts: [...counts],
                    output: [...output],
                    activeIndex: null,
                    outputIndex,
                    message: `Ghi giá trị ${value} vào vị trí ${outputIndex}.`
                });
                outputIndex += 1;
            }
        });
        return frames;
    }

    if (["heap", "max-heap", "min-heap", "priority-max", "priority-min", "top-k"].includes(model)) {
        const input = model === "top-k" ? [7, 2, 9, 4, 10, 3, 8, 1] : [8, 3, 6, 2, 7, 1, 5, 4];
        const isMax = ["max-heap", "priority-max"].includes(model);
        const isTopK = model === "top-k";
        const k = 3;
        const heap = [];
        const output = [];
        const frames = [];
        const outranks = (left, right) => isMax ? left > right : left < right;
        const save = (message, active = [], inputIndex = null) => frames.push({
            kind: isTopK ? "top-k" : "heap",
            input: [...input],
            heap: [...heap],
            output: [...output],
            active: [...active],
            inputIndex,
            k,
            isMax,
            message
        });
        save(isTopK ? "Đọc từng phần tử; duy trì min heap có tối đa 3 phần tử." : "Thêm lần lượt các giá trị vào heap.");
        function push(value, inputIndex) {
            heap.push(value);
            let index = heap.length - 1;
            save(`Thêm ${value} vào cuối heap.`, [index], inputIndex);
            while (index > 0) {
                const parent = Math.floor((index - 1) / 2);
                if (!outranks(heap[index], heap[parent])) break;
                [heap[index], heap[parent]] = [heap[parent], heap[index]];
                save(`Sift up: đổi ${heap[parent]} với cha ${heap[index]}.`, [parent, index], inputIndex);
                index = parent;
            }
        }
        function pop(inputIndex = null) {
            if (!heap.length) return null;
            const removed = heap[0];
            const last = heap.pop();
            if (heap.length) {
                heap[0] = last;
                save(`Lấy gốc ${removed}; đưa phần tử cuối lên để sift down.`, [0], inputIndex);
                let index = 0;
                while (true) {
                    const left = index * 2 + 1;
                    const right = left + 1;
                    let best = index;
                    if (left < heap.length && outranks(heap[left], heap[best])) best = left;
                    if (right < heap.length && outranks(heap[right], heap[best])) best = right;
                    if (best === index) break;
                    [heap[index], heap[best]] = [heap[best], heap[index]];
                    save(`Sift down: đổi ${heap[index]} với con ưu tiên hơn ${heap[best]}.`, [index, best], inputIndex);
                    index = best;
                }
            } else {
                save(`Lấy phần tử cuối cùng ${removed}; heap rỗng.`, [], inputIndex);
            }
            output.push(removed);
            save(`Đưa ${removed} vào kết quả đã lấy.`, [], inputIndex);
            return removed;
        }
        input.forEach((value, index) => {
            if (isTopK) {
                push(value, index);
                if (heap.length > k) pop(index);
                else save(`Đã xét ${value}; heap đang giữ ${heap.length} ứng viên.`, [], index);
            } else {
                push(value, index);
            }
        });
        if (!isTopK) {
            while (heap.length) pop();
        }
        save(isTopK
            ? `Hoàn tất: Top ${k} là ${[...heap].sort((a, b) => b - a).join(", ")}.`
            : `Hoàn tất: thứ tự lấy ra là ${output.join(", ")}.`);
        return frames;
    }

    if (model === "segment-tree") {
        const values = [2, 1, 5, 3, 4, 7, 6, 8];
        const nodes = {};
        const frames = [{
            kind: "segment-tree",
            values: [...values],
            nodes: [],
            highlight: [],
            included: [],
            total: 0,
            message: "Xây cây tổng; mỗi nút lưu tổng của đoạn con."
        }];
        function snapshotNodes() {
            return Object.values(nodes).map((node) => ({ ...node }));
        }
        function build(id, left, right) {
            if (left === right) {
                nodes[id] = { id, left, right, sum: values[left] };
            } else {
                const middle = Math.floor((left + right) / 2);
                build(id * 2, left, middle);
                build(id * 2 + 1, middle + 1, right);
                nodes[id] = {
                    id,
                    left,
                    right,
                    sum: nodes[id * 2].sum + nodes[id * 2 + 1].sum
                };
            }
            frames.push({
                kind: "segment-tree",
                values: [...values],
                nodes: snapshotNodes(),
                highlight: [id],
                included: [],
                total: 0,
                message: `Tạo nút [${left}, ${right}] với tổng ${nodes[id].sum}.`
            });
        }
        build(1, 0, values.length - 1);
        const queryLeft = 2;
        const queryRight = 5;
        const included = [];
        let total = 0;
        function query(id, left, right) {
            frames.push({
                kind: "segment-tree",
                values: [...values],
                nodes: snapshotNodes(),
                highlight: [id],
                included: [...included],
                total,
                message: `Kiểm tra nút [${left}, ${right}] cho truy vấn [${queryLeft}, ${queryRight}].`
            });
            if (queryRight < left || right < queryLeft) return;
            if (queryLeft <= left && right <= queryRight) {
                included.push(id);
                total += nodes[id].sum;
                frames.push({
                    kind: "segment-tree",
                    values: [...values],
                    nodes: snapshotNodes(),
                    highlight: [id],
                    included: [...included],
                    total,
                    message: `Lấy trọn đoạn [${left}, ${right}], cộng ${nodes[id].sum}; tổng tạm ${total}.`
                });
                return;
            }
            const middle = Math.floor((left + right) / 2);
            query(id * 2, left, middle);
            query(id * 2 + 1, middle + 1, right);
        }
        query(1, 0, values.length - 1);
        frames.push({
            kind: "segment-tree",
            values: [...values],
            nodes: snapshotNodes(),
            highlight: [],
            included: [...included],
            total,
            message: `Hoàn tất: tổng đoạn [${queryLeft}, ${queryRight}] = ${total}.`
        });
        return frames;
    }

    return [];
}

function createAlgorithmCells(label, values, activeIndex = null, markedIndices = []) {
    const row = document.createElement("div");
    row.className = "algo-data-row";
    const heading = document.createElement("span");
    heading.className = "algo-row-label";
    heading.textContent = label;
    const cells = document.createElement("div");
    cells.className = "algo-cells";
    values.forEach((value, index) => {
        const cell = document.createElement("span");
        cell.className = "algo-cell";
        if (index === activeIndex) cell.classList.add("is-active");
        if (markedIndices.includes(index)) cell.classList.add("is-marked");
        cell.textContent = value === null ? "·" : String(value);
        cells.append(cell);
    });
    row.append(heading, cells);
    return row;
}

function renderAlgorithmBars(frame) {
    const board = document.createElement("div");
    board.className = "algorithm-2d-board";
    const bars = document.createElement("div");
    bars.className = "algo-bars";
    const maximum = Math.max(...frame.values);
    frame.values.forEach((value, index) => {
        const column = document.createElement("div");
        column.className = "algo-bar-column";
        const bar = document.createElement("span");
        bar.className = "algo-bar";
        if (index === frame.activeIndex || index === frame.pivotIndex) bar.classList.add("is-active");
        if (frame.done) bar.classList.add("is-done");
        if (frame.low !== undefined && (index < frame.low || index > frame.high)) bar.classList.add("is-muted");
        bar.style.height = `${22 + (value / maximum) * 112}px`;
        bar.textContent = String(value);
        const indexLabel = document.createElement("small");
        indexLabel.textContent = String(index);
        column.append(bar, indexLabel);
        bars.append(column);
    });
    board.append(bars);
    return board;
}

function renderHeapTree(frame) {
    const board = document.createElement("div");
    board.className = "algorithm-2d-board algo-heap-board";
    if (frame.kind === "top-k") {
        board.append(createAlgorithmCells("ĐÃ XÉT", frame.input, frame.inputIndex));
    }
    const svg = makeSvgElement("svg", {
        class: "algo-tree-svg",
        viewBox: "0 0 620 230",
        role: "img",
        "aria-label": frame.isMax ? "Cây max heap" : "Cây min heap"
    });
    const points = [];
    frame.heap.forEach((value, index) => {
        const level = Math.floor(Math.log2(index + 1));
        const firstAtLevel = 2 ** level - 1;
        const positionInLevel = index - firstAtLevel;
        const slots = 2 ** level;
        points.push({
            x: ((positionInLevel + 0.5) / slots) * 580 + 20,
            y: 30 + level * 55,
            value,
            index
        });
    });
    points.forEach((point) => {
        if (point.index === 0) return;
        const parent = points[Math.floor((point.index - 1) / 2)];
        svg.append(makeSvgElement("line", {
            x1: parent.x, y1: parent.y + 17, x2: point.x, y2: point.y - 17, class: "algo-tree-edge"
        }));
    });
    points.forEach((point) => {
        const circle = makeSvgElement("circle", {
            cx: point.x, cy: point.y, r: 17,
            class: `algo-tree-node${frame.active.includes(point.index) ? " is-active" : ""}`
        });
        const text = makeSvgElement("text", {
            x: point.x, y: point.y + 4, class: "algo-tree-value", "text-anchor": "middle"
        });
        text.textContent = String(point.value);
        svg.append(circle, text);
    });
    board.append(svg, createAlgorithmCells("MẢNG HEAP", frame.heap));
    if (frame.kind === "top-k") {
        board.append(createAlgorithmCells("TOP K", [...frame.heap].sort((a, b) => b - a)));
    } else {
        board.append(createAlgorithmCells("ĐÃ LẤY", frame.output));
    }
    return board;
}

function renderSegmentTree(frame) {
    const board = document.createElement("div");
    board.className = "algorithm-2d-board algo-segment-board";
    const svg = makeSvgElement("svg", {
        class: "algo-tree-svg algo-segment-svg",
        viewBox: "0 0 620 300",
        role: "img",
        "aria-label": "Cây đoạn lưu tổng các khoảng"
    });
    const byId = new Map(frame.nodes.map((node) => [node.id, node]));
    const positions = new Map();
    frame.nodes.forEach((node) => {
        const depth = Math.floor(Math.log2(node.id));
        const x = (((node.left + node.right + 1) / 2) / frame.values.length) * 580 + 20;
        const y = 24 + depth * 54;
        positions.set(node.id, { x, y, node });
    });
    frame.nodes.forEach((node) => {
        const point = positions.get(node.id);
        [node.id * 2, node.id * 2 + 1].forEach((childId) => {
            const child = positions.get(childId);
            if (!child) return;
            svg.append(makeSvgElement("line", {
                x1: point.x, y1: point.y + 16, x2: child.x, y2: child.y - 16, class: "algo-tree-edge"
            }));
        });
    });
    frame.nodes.forEach((node) => {
        const point = positions.get(node.id);
        const selected = frame.highlight.includes(node.id);
        const included = frame.included.includes(node.id);
        svg.append(makeSvgElement("circle", {
            cx: point.x, cy: point.y, r: 17,
            class: `algo-tree-node${selected ? " is-active" : ""}${included ? " is-included" : ""}`
        }));
        const value = makeSvgElement("text", {
            x: point.x, y: point.y + 4, class: "algo-tree-value", "text-anchor": "middle"
        });
        value.textContent = String(node.sum);
        const range = makeSvgElement("text", {
            x: point.x, y: point.y + 29, class: "algo-tree-range", "text-anchor": "middle"
        });
        range.textContent = `${node.left}-${node.right}`;
        svg.append(value, range);
    });
    const total = document.createElement("div");
    total.className = "algo-query-total";
    total.textContent = `Tổng đang tính: ${frame.total}`;
    board.append(svg, total);
    return board;
}

function renderAlgorithmModel() {
    const frame = algorithmFrames[algorithmFrameIndex];
    modelCanvas.classList.add("is-2d");
    let board;
    if (frame.kind === "brute-force") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        board.append(createAlgorithmCells(
            "DÃY SỐ",
            frame.values,
            frame.left,
            frame.right === null ? [] : [frame.right]
        ));
        const target = document.createElement("div");
        target.className = "algo-result";
        target.textContent = `Mục tiêu: ${frame.target}`;
        board.append(target);
        if (Array.isArray(frame.result)) {
            const result = document.createElement("div");
            result.className = "algo-result";
            result.textContent = `Cặp tìm thấy: chỉ số (${frame.result.join(", ")}) · giá trị (${frame.result.map((index) => frame.values[index]).join(", ")})`;
            board.append(result);
        } else if (frame.result === false) {
            const result = document.createElement("div");
            result.className = "algo-result";
            result.textContent = "Không tìm thấy cặp phù hợp.";
            board.append(result);
        }
    } else if (frame.kind === "sentinel-search") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        const values = frame.values.map((value, index) =>
            frame.sentinelAdded && index === frame.length ? `${value} · lính canh` : String(value)
        );
        board.append(createAlgorithmCells(
            frame.sentinelAdded ? "DÃY + LÍNH CANH" : "DÃY BAN ĐẦU",
            values,
            frame.index,
            frame.sentinelAdded ? [frame.length] : []
        ));
        const target = document.createElement("div");
        target.className = "algo-result";
        target.textContent = `Giá trị cần tìm: ${frame.target}`;
        board.append(target);
        if (typeof frame.result === "number") {
            const result = document.createElement("div");
            result.className = "algo-result";
            result.textContent = `Tìm thấy tại chỉ số ${frame.result}.`;
            board.append(result);
        } else if (frame.result === false) {
            const result = document.createElement("div");
            result.className = "algo-result";
            result.textContent = "Chỉ gặp lính canh; không tìm thấy trong dãy ban đầu.";
            board.append(result);
        }
    } else if (frame.kind === "recursion") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        const stack = document.createElement("div");
        stack.className = "algo-call-stack";
        frame.stack.forEach((entry, index) => {
            const card = document.createElement("div");
            card.className = `algo-call-frame${index === frame.stack.length - 1 ? " is-active" : ""}`;
            const call = document.createElement("strong");
            call.textContent = `factorial(${entry.n})`;
            const detail = document.createElement("span");
            detail.textContent = entry.result === null ? "đang gọi…" : `trả về ${entry.result}`;
            card.append(call, detail);
            stack.append(card);
        });
        if (!frame.stack.length) {
            const result = document.createElement("div");
            result.className = "algo-result";
            result.textContent = frame.result === null
                ? "Nhấn “Từng bước” để mở khung factorial(5)."
                : `Kết quả: ${frame.result}`;
            stack.append(result);
        }
        board.append(stack);
    } else if (frame.kind === "backtracking") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        board.append(
            createAlgorithmCells("ĐANG CHỌN", frame.path),
            createAlgorithmCells("CÒN LẠI", frame.remaining)
        );
        const results = document.createElement("div");
        results.className = "algo-results";
        const heading = document.createElement("span");
        heading.className = "algo-row-label";
        heading.textContent = `HOÁN VỊ ĐÃ TÌM (${frame.results.length})`;
        results.append(heading);
        frame.results.forEach((permutation) => {
            const item = document.createElement("span");
            item.className = "algo-result-chip";
            item.textContent = permutation.join(" → ");
            results.append(item);
        });
        board.append(results);
    } else if (frame.kind === "divide-conquer") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        board.append(createAlgorithmCells("MẢNG MẪU", frame.values, frame.mid ?? frame.left, Array.from({ length: frame.right - frame.left + 1 }, (_, i) => frame.left + i)));
        const result = document.createElement("div");
        result.className = "algo-result";
        result.textContent = frame.best === undefined ? `Đang xét đoạn [${frame.left}, ${frame.right}]${frame.mid === undefined ? "" : ` · điểm chia ${frame.mid}`}` : `Tổng tốt nhất của đoạn này: ${frame.best} · qua điểm chia: ${frame.cross}`;
        board.append(result);
    } else if (frame.kind === "quick-sort") {
        board = renderAlgorithmBars(frame);
    } else if (frame.kind === "counting-sort") {
        board = document.createElement("div");
        board.className = "algorithm-2d-board";
        board.append(
            createAlgorithmCells("ĐẦU VÀO", frame.input, frame.activeIndex),
            createAlgorithmCells("TẦN SUẤT", frame.counts),
            createAlgorithmCells("ĐẦU RA", frame.output, frame.outputIndex)
        );
    } else if (frame.kind === "heap" || frame.kind === "top-k") {
        board = renderHeapTree(frame);
    } else {
        board = renderSegmentTree(frame);
    }
    modelCanvas.replaceChildren(board);
    setStepLabel(algorithmFrameIndex, algorithmFrames.length - 1);
    setStatus(frame.message);
}

function renderSlidingWindow() {
    const windowEnd = windowStart + windowSize;
    const array = renderArray(
        windowValues,
        (index) => index >= windowStart && index < windowEnd ? "is-window" : "",
        {}
    );
    modelCanvas.replaceChildren(array);
    setStepLabel(windowStart, windowValues.length - windowSize);
    setStatus(`Cửa sổ hiện tại có tổng ${windowSum}; tổng lớn nhất đã thấy là ${windowBest}.`);
}

function renderModulo() {
    const { a, b, mod, stage } = moduloState;
    const sum = a + b;
    const remainder = ((a % mod) + (b % mod)) % mod;
    const visual = document.createElement("div");
    visual.className = "modulo-visual";
    const equation = document.createElement("div");
    equation.className = "modulo-equation";
    equation.textContent = stage === 0 ? `${a} + ${b}  (mod ${mod})` : stage === 1 ? `${sum} mod ${mod}` : `${sum} mod ${mod} = ${remainder}`;
    const track = document.createElement("div");
    track.className = "modulo-track";
    for (let value = 0; value < Math.min(mod, 16); value += 1) {
        const marker = document.createElement("span");
        marker.className = "modulo-remainder";
        if (stage === 2 && value === remainder) marker.classList.add("is-result");
        marker.textContent = String(value);
        track.append(marker);
    }
    visual.append(equation, track);
    modelCanvas.replaceChildren(visual);
    setStepLabel(stage, 2);
    setStatus(stage === 0
        ? "Bước 1: cộng hai số, sau đó tìm số dư khi chia cho m."
        : stage === 1
            ? `Tổng là ${sum}. Chia ${sum} cho ${mod} để tìm số dư.`
            : `Kết quả: ${a} + ${b} ≡ ${remainder} (mod ${mod}).`);
}

function renderTwoPointers() {
    const labels = {};
    if (pointerState.left < pointerValues.length) labels[pointerState.left] = "L";
    if (pointerState.right >= 0) labels[pointerState.right] = labels[pointerState.right] ? "L/R" : "R";
    const array = renderArray(
        pointerValues,
        (index) => index === pointerState.left || index === pointerState.right ? "is-pointer" : "",
        labels
    );
    const wrapper = document.createElement("div");
    wrapper.append(array);
    const targetLine = document.createElement("p");
    targetLine.className = "model-hint";
    targetLine.style.textAlign = "center";
    targetLine.textContent = `Mục tiêu: ${pointerState.target}`;
    wrapper.append(targetLine);
    modelCanvas.replaceChildren(wrapper);
    setStepLabel(pointerState.moves, null);

    if (pointerState.result === "found") {
        setStatus(`Tìm thấy! ${pointerValues[pointerState.left]} + ${pointerValues[pointerState.right]} = ${pointerState.target}.`);
    } else if (pointerState.result === "missing") {
        setStatus(`Không có cặp số nào có tổng bằng ${pointerState.target}.`);
    } else {
        setStatus(`So sánh ${pointerValues[pointerState.left]} + ${pointerValues[pointerState.right]} với ${pointerState.target}.`);
    }
}

function renderLinkedList() {
    const list = document.createElement("div");
    list.className = "linked-list-view";
    linkedValues.forEach((value, index) => {
        const node = document.createElement("span");
        node.className = "list-node";
        node.textContent = String(value);
        list.append(node);
        const arrow = document.createElement("span");
        arrow.className = "node-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        list.append(arrow);
        if (index === linkedValues.length - 1) {
            const nullNode = document.createElement("span");
            nullNode.className = "null-node";
            nullNode.textContent = "NULL";
            list.append(nullNode);
        }
    });
    if (linkedValues.length === 0) {
        const empty = document.createElement("span");
        empty.className = "null-node";
        empty.textContent = "HEAD → NULL (danh sách rỗng)";
        list.append(empty);
    }
    modelCanvas.replaceChildren(list);
    setStepLabel(`${linkedValues.length} NÚT`, null);
}

function movementKey(position) {
    return `${position.row},${position.col}`;
}

function getMovementNeighbors(position) {
    return movementDirections.flatMap(([rowStep, colStep]) => {
        const row = position.row + rowStep;
        const col = position.col + colStep;
        if (row < 0 || row >= movementSize || col < 0 || col >= movementSize) return [];
        if (movementWalls.has(`${row},${col}`)) return [];
        if (rowStep !== 0 && colStep !== 0 &&
            (movementWalls.has(`${position.row + rowStep},${position.col}`) ||
                movementWalls.has(`${position.row},${position.col + colStep}`))) return [];
        return [{ row, col }];
    });
}

function movementHeuristic(position) {
    const rowDistance = Math.abs(movementGoal.row - position.row);
    const colDistance = Math.abs(movementGoal.col - position.col);
    const diagonal = Math.min(rowDistance, colDistance);
    return Math.max(rowDistance, colDistance) + (Math.SQRT2 - 1) * diagonal;
}

function parseSimulationPath(output) {
    let result;
    try {
        result = JSON.parse(output.trim());
    } catch {
        throw new Error("Mã cần in JSON chứa danh sách đường đi.");
    }

    const pathValues = Array.isArray(result) ? result : result?.path;
    const exploredValues = Array.isArray(result?.explored) ? result.explored : pathValues;
    if (!Array.isArray(pathValues) || pathValues.length < 2 || pathValues.length > movementSize ** 2) {
        throw new Error("Không tìm thấy đường đi hợp lệ trong đầu ra của mã.");
    }

    const parsePoint = (value) => {
        if (!Array.isArray(value) || value.length !== 2 ||
            !value.every(Number.isInteger) ||
            value[0] < 0 || value[0] >= movementSize ||
            value[1] < 0 || value[1] >= movementSize) {
            throw new Error("Tọa độ trong kết quả phải là [hàng, cột] trên lưới 9 × 9.");
        }
        return { row: value[0], col: value[1] };
    };

    const path = pathValues.map(parsePoint);
    if (movementKey(path[0]) !== movementKey(movementStart) ||
        movementKey(path[path.length - 1]) !== movementKey(movementGoal)) {
        throw new Error("Đường đi phải bắt đầu ở S và kết thúc ở G.");
    }
    path.forEach((point, index) => {
        if (movementWalls.has(movementKey(point))) {
            throw new Error("Đường đi không được đi xuyên qua vật cản.");
        }
        if (index === 0) return;
        const previous = path[index - 1];
        const rowStep = point.row - previous.row;
        const colStep = point.col - previous.col;
        if (Math.abs(rowStep) > 1 || Math.abs(colStep) > 1 || (!rowStep && !colStep)) {
            throw new Error("Mỗi bước chỉ được di chuyển sang một ô kề.");
        }
        if (rowStep && colStep &&
            (movementWalls.has(`${previous.row + rowStep},${previous.col}`) ||
                movementWalls.has(`${previous.row},${previous.col + colStep}`))) {
            throw new Error("Không thể đi chéo xuyên qua góc có vật cản.");
        }
    });

    const explored = new Set(path.map(movementKey));
    if (Array.isArray(exploredValues)) {
        exploredValues.map(parsePoint).forEach((point) => {
            if (movementWalls.has(movementKey(point))) {
                throw new Error("Danh sách ô đã khám phá không được chứa vật cản.");
            }
            explored.add(movementKey(point));
        });
    }
    return { path, explored };
}

function findMovementPath() {
    const startKey = movementKey(movementStart);
    const goalKey = movementKey(movementGoal);
    const parents = new Map();
    const explored = new Set();
    let found = false;

    if (movementAlgorithm === "bfs") {
        const queue = [{ ...movementStart }];
        const discovered = new Set([startKey]);
        let queueIndex = 0;
        while (queueIndex < queue.length) {
            const current = queue[queueIndex];
            const currentKey = movementKey(current);
            queueIndex += 1;
            explored.add(currentKey);
            if (currentKey === goalKey) {
                found = true;
                break;
            }
            getMovementNeighbors(current).forEach((neighbor) => {
                const neighborKey = movementKey(neighbor);
                if (discovered.has(neighborKey)) return;
                discovered.add(neighborKey);
                parents.set(neighborKey, currentKey);
                queue.push(neighbor);
            });
        }
    } else {
        const open = [{ ...movementStart }];
        const openKeys = new Set([startKey]);
        const closed = new Set();
        const distances = new Map([[startKey, 0]]);
        while (open.length > 0) {
            let bestIndex = 0;
            open.forEach((position, index) => {
                const positionKey = movementKey(position);
                const bestKey = movementKey(open[bestIndex]);
                const score = distances.get(positionKey) + movementHeuristic(position);
                const bestScore = distances.get(bestKey) + movementHeuristic(open[bestIndex]);
                if (score < bestScore) bestIndex = index;
            });
            const [current] = open.splice(bestIndex, 1);
            const currentKey = movementKey(current);
            openKeys.delete(currentKey);
            if (closed.has(currentKey)) continue;
            closed.add(currentKey);
            explored.add(currentKey);
            if (currentKey === goalKey) {
                found = true;
                break;
            }
            getMovementNeighbors(current).forEach((neighbor) => {
                const neighborKey = movementKey(neighbor);
                if (closed.has(neighborKey)) return;
                const diagonal = neighbor.row !== current.row && neighbor.col !== current.col;
                const tentativeDistance = distances.get(currentKey) + (diagonal ? Math.SQRT2 : 1);
                if (tentativeDistance >= (distances.get(neighborKey) ?? Infinity)) return;
                distances.set(neighborKey, tentativeDistance);
                parents.set(neighborKey, currentKey);
                if (!openKeys.has(neighborKey)) {
                    openKeys.add(neighborKey);
                    open.push(neighbor);
                }
            });
        }
    }

    movementState.explored = explored;
    movementState.path = [];
    movementState.index = 0;
    movementState.position = { ...movementStart };
    movementState.source = null;
    if (!found) {
        movementState.phase = "no-path";
        return;
    }
    let currentKey = goalKey;
    while (currentKey !== startKey) {
        const [row, col] = currentKey.split(",").map(Number);
        movementState.path.unshift({ row, col });
        currentKey = parents.get(currentKey);
    }
    movementState.path.unshift({ ...movementStart });
    movementState.phase = "moving";
}

function renderPathfinding() {
    let board = modelCanvas.querySelector(".path-grid");
    if (!board) {
        board = document.createElement("div");
        board.className = "path-grid";
        board.setAttribute("role", "grid");
        board.setAttribute("aria-label", `Lưới tìm đường ${movementSize} nhân ${movementSize}`);
        board.style.setProperty("--grid-size", String(movementSize));
        for (let row = 0; row < movementSize; row += 1) {
            for (let col = 0; col < movementSize; col += 1) {
                const cell = document.createElement("div");
                cell.className = "path-cell";
                cell.dataset.position = `${row},${col}`;
                cell.setAttribute("role", "gridcell");
                board.append(cell);
            }
        }
        const agent = document.createElement("div");
        agent.className = "path-agent";
        agent.setAttribute("aria-label", "Nhân vật");
        agent.textContent = "●";
        board.append(agent);

        const legend = document.createElement("div");
        legend.className = "path-legend";
        [
            ["legend-start", "Bắt đầu"],
            ["legend-visited", "Đã khám phá"],
            ["legend-route", "Đường đi"],
            ["legend-wall", "Vật cản"],
            ["legend-goal", "Đích"]
        ].forEach(([className, label]) => {
            const item = document.createElement("span");
            const marker = document.createElement("i");
            marker.className = className;
            item.append(marker, document.createTextNode(label));
            legend.append(item);
        });
        modelCanvas.replaceChildren(board, legend);
    }

    const pathKeys = new Set(movementState.path.map(movementKey));
    board.querySelectorAll(".path-cell").forEach((cell) => {
        const [row, col] = cell.dataset.position.split(",").map(Number);
        const key = cell.dataset.position;
        cell.className = "path-cell";
        if (movementWalls.has(key)) cell.classList.add("is-wall");
        else if (movementState.explored.has(key)) cell.classList.add("is-visited");
        if (pathKeys.has(key)) cell.classList.add("is-route");
        if (row === movementStart.row && col === movementStart.col) cell.classList.add("is-start");
        if (row === movementGoal.row && col === movementGoal.col) cell.classList.add("is-goal");
        if (movementState.position.row === row && movementState.position.col === col) cell.classList.add("is-current");
        const place = `hàng ${row + 1}, cột ${col + 1}`;
        const descriptions = [place];
        if (movementWalls.has(key)) descriptions.push("vật cản");
        if (row === movementStart.row && col === movementStart.col) descriptions.push("điểm bắt đầu");
        if (row === movementGoal.row && col === movementGoal.col) descriptions.push("đích");
        if (pathKeys.has(key)) descriptions.push("đường đi");
        if (movementState.explored.has(key)) descriptions.push("đã khám phá");
        cell.setAttribute("aria-label", descriptions.join(", "));
    });

    const agent = board.querySelector(".path-agent");
    agent.style.left = `${((movementState.position.col + 0.5) / movementSize) * 100}%`;
    agent.style.top = `${((movementState.position.row + 0.5) / movementSize) * 100}%`;
    const totalMoves = Math.max(0, movementState.path.length - 1);
    setStepLabel(movementState.phase === "idle" ? "0" : movementState.index, totalMoves || null);
    if (movementState.phase === "idle") {
        setStatus("Chọn BFS hoặc A*, rồi nhấn “Từng bước” để tìm đường. Bước chéo di chuyển đồng thời theo cả hai trục.");
    } else if (movementState.phase === "no-path") {
        setStatus(`${movementAlgorithm.toUpperCase()} không tìm thấy đường tới đích.`);
    } else if (movementState.phase === "moving" && movementState.index === 0) {
        const searchMethod = movementState.source ? `mã ${movementState.source} (BFS)` : movementAlgorithm.toUpperCase();
        setStatus(`Đã tìm thấy đường bằng ${searchMethod} (${movementState.explored.size} ô đã khám phá, ${totalMoves} bước). Nhấn tiếp để di chuyển nhân vật.`);
    } else if (movementState.phase === "done") {
        const source = movementState.source ? ` từ mã ${movementState.source}` : "";
        setStatus(`Đã tới đích sau ${totalMoves} bước${source}. Nhân vật đã di chuyển trên cả hai trục X và Y.`);
    } else {
        const previous = movementState.path[movementState.index - 1];
        const diagonal = previous.row !== movementState.position.row && previous.col !== movementState.position.col;
        setStatus(diagonal
            ? `Đang ở hàng ${movementState.position.row + 1}, cột ${movementState.position.col + 1}. Di chuyển chéo: X và Y cập nhật cùng lúc.`
            : `Đang ở hàng ${movementState.position.row + 1}, cột ${movementState.position.col + 1}.`);
    }
}

function cloneBstNode(node) {
    if (!node) return null;
    return {
        value: node.value,
        left: cloneBstNode(node.left),
        right: cloneBstNode(node.right)
    };
}

function captureModelStepState() {
    return {
        bubbleFrame,
        binarySearchState: { ...binarySearchState },
        mergeState: {
            ...mergeState,
            values: [...mergeState.values],
            history: mergeState.history.map((row) => ({ ...row, values: [...row.values] }))
        },
        graphMode,
        stackValues: [...stackValues],
        queueValues: [...queueValues],
        graphState: {
            ...graphState,
            frontier: [...graphState.frontier],
            visited: [...graphState.visited],
            seen: [...graphState.seen],
            pendingNeighbors: [...(graphState.pendingNeighbors || [])],
            distances: { ...graphState.distances }
        },
        kruskalState: { ...kruskalState, parent: [...kruskalState.parent], chosen: [...kruskalState.chosen], rejected: [...kruskalState.rejected] },
        unionFindState: { ...unionFindState, parent: [...unionFindState.parent], size: [...unionFindState.size], current: unionFindState.current ? { ...unionFindState.current } : null },
        movementState: {
            ...movementState,
            path: movementState.path.map((position) => ({ ...position })),
            explored: new Set(movementState.explored),
            position: { ...movementState.position }
        },
        hashBuckets: hashBuckets.map((bucket) => [...bucket]),
        lastHashAction,
        lastDataStructureAction,
        linkedValues: [...linkedValues],
        bstRoot: cloneBstNode(bstRoot),
        bstNext,
        dpValues: [...dpValues],
        dpNext,
        binarySize,
        binaryCount,
        windowStart,
        windowSum,
        windowBest,
        windowBestStart,
        windowLastAction,
        moduloState: { ...moduloState },
        pointerState: { ...pointerState },
        algorithmFrameIndex,
        modelIdea: modelIdea.textContent,
        modelStatus: modelStatus.textContent
    };
}

function restoreModelStepState(snapshot) {
    bubbleFrame = snapshot.bubbleFrame;
    binarySearchState = { ...snapshot.binarySearchState };
    mergeState = {
        ...snapshot.mergeState,
        values: [...snapshot.mergeState.values],
        history: snapshot.mergeState.history.map((row) => ({ ...row, values: [...row.values] }))
    };
    graphMode = snapshot.graphMode;
    stackValues = [...snapshot.stackValues];
    queueValues = [...snapshot.queueValues];
    graphState = {
        ...snapshot.graphState,
        frontier: [...snapshot.graphState.frontier],
        visited: [...snapshot.graphState.visited],
        seen: [...snapshot.graphState.seen],
        pendingNeighbors: [...(snapshot.graphState.pendingNeighbors || [])],
        distances: { ...snapshot.graphState.distances }
    };
    kruskalState = { ...snapshot.kruskalState, parent: [...snapshot.kruskalState.parent], chosen: [...snapshot.kruskalState.chosen], rejected: [...snapshot.kruskalState.rejected] };
    unionFindState = { ...snapshot.unionFindState, parent: [...snapshot.unionFindState.parent], size: [...snapshot.unionFindState.size], current: snapshot.unionFindState.current ? { ...snapshot.unionFindState.current } : null };
    movementState = {
        ...snapshot.movementState,
        path: snapshot.movementState.path.map((position) => ({ ...position })),
        explored: new Set(snapshot.movementState.explored),
        position: { ...snapshot.movementState.position }
    };
    hashBuckets = snapshot.hashBuckets.map((bucket) => [...bucket]);
    lastHashAction = snapshot.lastHashAction;
    lastDataStructureAction = snapshot.lastDataStructureAction;
    linkedValues = [...snapshot.linkedValues];
    bstRoot = cloneBstNode(snapshot.bstRoot);
    bstNext = snapshot.bstNext;
    dpValues = [...snapshot.dpValues];
    dpNext = snapshot.dpNext;
    binarySize = snapshot.binarySize;
    binaryCount = snapshot.binaryCount;
    windowStart = snapshot.windowStart;
    windowSum = snapshot.windowSum;
    windowBest = snapshot.windowBest;
    windowBestStart = snapshot.windowBestStart;
    windowLastAction = snapshot.windowLastAction;
    moduloState = { ...snapshot.moduloState };
    pointerState = { ...snapshot.pointerState };
    algorithmFrameIndex = snapshot.algorithmFrameIndex;
    modelIdea.textContent = snapshot.modelIdea;
    modelStatus.textContent = snapshot.modelStatus;
}

function updateModelControls() {
    const isComplete = isModelComplete();
    const isManualModel = ["linked-list", "stack", "queue", "hash-table"].includes(activeModel);
    autoButton.disabled = wasmRunInProgress || isManualModel || isComplete;
    stepButton.disabled = wasmRunInProgress || isManualModel || isComplete;
    previousButton.disabled = wasmRunInProgress || modelStepHistory.length === 0;
    autoButton.innerHTML = wasmRunInProgress
        ? "<span aria-hidden=\"true\">…</span> Đang chạy mã"
        : autoTimer !== null
            ? "<span aria-hidden=\"true\">Ⅱ</span> Tạm dừng"
            : isComplete
                ? "<span aria-hidden=\"true\">✓</span> Hoàn tất"
                : isManualModel
                    ? "<span aria-hidden=\"true\">↳</span> Thao tác bên dưới"
                    : "<span aria-hidden=\"true\">▶</span> Chạy tự động";
}

function isModelComplete() {
    if (isAdvancedModel()) return algorithmFrameIndex >= algorithmFrames.length - 1;
    if (activeModel === "bubble") return bubbleFrame >= bubbleFrames.length - 1;
    if (activeModel === "binary-search") return binarySearchState.result !== null;
    if (activeModel === "merge-sort") return mergeState.width >= mergeInput.length;
    if (activeModel === "graph") return graphState.mode === "dijkstra" ? graphState.visited.length === graphPoints.length && !(graphState.pendingNeighbors || []).length : graphState.frontier.length === 0;
    if (activeModel === "kruskal") return kruskalState.chosen.length === graphPoints.length - 1 || kruskalState.index >= kruskalEdges.length;
    if (activeModel === "union-find") return unionFindState.index >= unionFindOperations.length;
    if (activeModel === "bst") return bstNext >= bstInsertions.length;
    if (activeModel === "dp") return dpNext > 10;
    if (activeModel === "binary") return binaryCount >= 2 ** binarySize;
    if (activeModel === "window") return windowStart >= windowValues.length - windowSize;
    if (activeModel === "modulo") return moduloState.stage >= 2;
    if (activeModel === "pointers") return pointerState.result !== null;
    if (activeModel === "pathfinding") return movementState.phase === "done" || movementState.phase === "no-path";
    return false;
}

function renderModel() {
    syncSimulationCodeTemplate();
    modelCanvas.classList.toggle("is-2d", isAdvancedModel() || activeModel === "kruskal" || activeModel === "union-find");
    if (activeModel === "bubble") renderBubble();
    if (activeModel === "binary-search") renderBinarySearch();
    if (activeModel === "merge-sort") renderMergeSort();
    if (activeModel === "stack") renderStack();
    if (activeModel === "queue") renderQueue();
    if (activeModel === "graph") renderGraph();
    if (activeModel === "kruskal") renderKruskal();
    if (activeModel === "union-find") renderUnionFind();
    if (activeModel === "pathfinding") renderPathfinding();
    if (activeModel === "hash-table") renderHashTable();
    if (activeModel === "bst") renderBst();
    if (activeModel === "dp") renderDynamicProgramming();
    if (activeModel === "binary") renderBinaryGeneration();
    if (activeModel === "window") renderSlidingWindow();
    if (activeModel === "modulo") renderModulo();
    if (activeModel === "pointers") renderTwoPointers();
    if (activeModel === "linked-list") renderLinkedList();
    if (isAdvancedModel()) renderAlgorithmModel();
    updateModelControls();
    updateSimulationCodeHighlight(true);
}

function renderModelControls() {
    if (isAdvancedModel()) {
        if (activeModel === "brute-force") {
            modelControls.innerHTML = `<label for="brute-force-target">Tổng mục tiêu <input id="brute-force-target" type="number" value="${bruteForceTarget}" min="-999" max="999"></label><button class="control-button" type="button" data-action="apply-brute-force-target">Đặt mục tiêu</button><p class="model-hint">Dãy mẫu: [2, 7, 11, 15, 3]. Mô phỏng lần lượt mọi cặp chỉ số.</p>`;
        } else if (activeModel === "sentinel-search") {
            modelControls.innerHTML = `<label for="sentinel-target">Giá trị cần tìm <input id="sentinel-target" type="number" value="${sentinelTarget}" min="-999" max="999"></label><button class="control-button" type="button" data-action="apply-sentinel-target">Đặt mục tiêu</button><p class="model-hint">Dãy mẫu: [4, 8, 12, 17, 21]. Có thể thử cả giá trị không có trong dãy.</p>`;
        } else {
            modelControls.innerHTML = "<p class=\"model-hint\">Mô phỏng 2D: dùng “Từng bước”, “Lùi bước” hoặc “Chạy tự động”; mã Python/C++ tương ứng hiển thị bên dưới.</p>";
        }
    } else if (activeModel === "binary-search") {
        modelControls.innerHTML = "<label for=\"search-mode\">Hàm</label><select id=\"search-mode\"><option value=\"lower_bound\">lower_bound · vị trí đầu ≥ x</option><option value=\"upper_bound\">upper_bound · vị trí đầu &gt; x</option><option value=\"binary_search\">binary_search · có tồn tại?</option></select><label for=\"search-target\">Giá trị x <input id=\"search-target\" type=\"number\" value=\"22\" min=\"0\" max=\"99\"></label><button class=\"control-button\" type=\"button\" data-action=\"apply-binary-search\">Chạy hàm</button><p class=\"model-hint\">Dãy đã sắp xếp tăng dần. Đoạn tìm kiếm là [L, R).</p>";
    } else if (activeModel === "stack") {
        modelControls.innerHTML = "<label for=\"stack-value\">Giá trị <input id=\"stack-value\" type=\"number\" value=\"9\" min=\"-999\" max=\"999\"></label><button class=\"control-button\" type=\"button\" data-list-action=\"push\">Push · thêm đỉnh</button><button class=\"control-button\" type=\"button\" data-list-action=\"pop\">Pop · lấy đỉnh</button><p class=\"model-hint\">Phần tử trên cùng được lấy ra trước (LIFO).</p>";
    } else if (activeModel === "queue") {
        modelControls.innerHTML = "<label for=\"queue-value\">Giá trị <input id=\"queue-value\" type=\"number\" value=\"9\" min=\"-999\" max=\"999\"></label><button class=\"control-button\" type=\"button\" data-list-action=\"enqueue\">Enqueue · thêm cuối</button><button class=\"control-button\" type=\"button\" data-list-action=\"dequeue\">Dequeue · lấy đầu</button><p class=\"model-hint\">Phần tử ở đầu hàng sẽ được phục vụ trước (FIFO).</p>";
    } else if (activeModel === "graph") {
        modelControls.innerHTML = "<label for=\"graph-mode\">Cách duyệt</label><select id=\"graph-mode\"><option value=\"bfs\">BFS · hàng đợi</option><option value=\"dfs\">DFS · ngăn xếp</option><option value=\"dijkstra\">Dijkstra · trọng số</option></select><p class=\"model-hint\">Bắt đầu từ đỉnh A; nhấn từng bước để theo dõi.</p>";
        modelControls.querySelector("#graph-mode").value = graphMode;
    } else if (activeModel === "kruskal") {
        modelControls.innerHTML = "<p class=\"model-hint\">Đồ thị mẫu có 6 đỉnh và 7 cạnh có trọng số. Cạnh được xét theo thứ tự tăng dần; cạnh xanh thuộc cây khung, cạnh nét đứt bị loại do tạo chu trình.</p>";
    } else if (activeModel === "union-find") {
        modelControls.innerHTML = "<p class=\"model-hint\">Đọc nhãn “cha” để xem parent của mỗi đỉnh; nút có cha là chính nó chính là gốc đại diện. Mỗi lần bấm “Từng bước” chạy một lệnh mẫu: union gộp hai gốc khác nhau, find tìm gốc và rút ngắn đường cha, connected kiểm tra hai gốc có trùng nhau không. Các đỉnh cùng màu thuộc cùng một tập.</p>";
    } else if (activeModel === "pathfinding") {
        modelControls.innerHTML = "<label for=\"movement-algorithm\">Thuật toán</label><select id=\"movement-algorithm\"><option value=\"bfs\">BFS · tìm theo lớp</option><option value=\"astar\">A* · có heuristic</option></select><p class=\"model-hint\">Cho phép đi 8 hướng; vật cản không thể đi xuyên qua. Chạy tự động để xem nhân vật trượt trên lộ trình.</p>";
        modelControls.querySelector("#movement-algorithm").value = movementAlgorithm;
    } else if (activeModel === "hash-table") {
        modelControls.innerHTML = "<label for=\"hash-key\">Khóa <input id=\"hash-key\" type=\"number\" value=\"12\" min=\"0\" max=\"999\"></label><button class=\"control-button\" type=\"button\" data-action=\"insert-hash\">Thêm khóa</button><button class=\"control-button\" type=\"button\" data-action=\"find-hash\">Tìm khóa</button><p class=\"model-hint\">Hàm băm mẫu: key mod 5; va chạm được nối cùng bucket.</p>";
    } else if (activeModel === "binary") {
        modelControls.innerHTML = "<label for=\"binary-size\">Độ dài n</label><select class=\"binary-size\" id=\"binary-size\"><option value=\"2\">2 bit</option><option value=\"3\" selected>3 bit</option><option value=\"4\">4 bit</option><option value=\"5\">5 bit</option></select><p class=\"model-hint\">Tổng số kết quả: 2ⁿ.</p>";
    } else if (activeModel === "modulo") {
        modelControls.innerHTML = "<label>a <input id=\"mod-a\" type=\"number\" min=\"0\" max=\"999\" value=\"17\"></label><label>b <input id=\"mod-b\" type=\"number\" min=\"0\" max=\"999\" value=\"29\"></label><label>mod m <input id=\"mod-m\" type=\"number\" min=\"1\" max=\"16\" value=\"12\"></label><button class=\"control-button\" type=\"button\" data-action=\"apply-modulo\">Cập nhật phép tính</button>";
    } else if (activeModel === "pointers") {
        modelControls.innerHTML = "<label for=\"pointer-target\">Tổng mục tiêu <input id=\"pointer-target\" type=\"number\" value=\"13\" min=\"0\" max=\"99\"></label><button class=\"control-button\" type=\"button\" data-action=\"apply-target\">Đặt mục tiêu</button>";
    } else if (activeModel === "linked-list") {
        modelControls.innerHTML = "<label for=\"list-value\">Giá trị nút <input id=\"list-value\" type=\"number\" value=\"7\" min=\"-999\" max=\"999\"></label><button class=\"control-button\" type=\"button\" data-list-action=\"prepend\">Thêm đầu</button><button class=\"control-button\" type=\"button\" data-list-action=\"append\">Thêm cuối</button><button class=\"control-button\" type=\"button\" data-list-action=\"delete\">Xóa giá trị</button><button class=\"control-button\" type=\"button\" data-list-action=\"reverse\">Đảo danh sách</button><p class=\"model-hint\">Ví dụ: thêm 7 vào đầu/cuối hoặc xóa nút mang giá trị 7.</p>";
    } else {
        modelControls.replaceChildren();
    }
}

function cancelSimulationCodeRun() {
    if (!wasmRunInProgress) return;
    wasmRunId += 1;
    if (cancelWasmWorker) cancelWasmWorker();
    wasmRunInProgress = false;
    runSimulationCodeButton.disabled = false;
    simulationLanguage.disabled = false;
    simulationCodeInput.disabled = false;
    updateModelControls();
}

function resetModel() {
    cancelSimulationCodeRun();
    pauseModel();
    modelStepHistory = [];
    if (activeModel === "bubble") {
        bubbleFrames = createBubbleFrames([5, 2, 8, 1, 6, 3, 7]);
        bubbleFrame = 0;
    }
    if (activeModel === "binary-search") {
        binarySearchState = { low: 0, high: binarySearchValues.length, target: 22, mode: "lower_bound", checked: null, result: null, action: null, steps: 0 };
    }
    if (activeModel === "merge-sort") {
        mergeState = { values: [...mergeInput], width: 1, history: [{ values: [...mergeInput], width: 0 }], steps: 0 };
    }
    if (activeModel === "stack") stackValues = [12, 7, 4];
    if (activeModel === "queue") queueValues = [4, 8, 12];
    if (activeModel === "graph") graphState = { mode: graphMode, frontier: ["A"], visited: [], seen: ["A"], current: null, codeAction: null, steps: 0, distances: graphMode === "dijkstra" ? { A: 0 } : {}, pendingNeighbors: [], currentDistance: Infinity };
    if (activeModel === "kruskal") kruskalState = { index: 0, parent: ["A", "B", "C", "D", "E", "F"], chosen: [], rejected: [], current: null, total: 0, steps: 0 };
    if (activeModel === "union-find") unionFindState = { parent: [...unionFindVertices], size: unionFindVertices.map(() => 1), index: 0, current: null, result: null, components: unionFindVertices.length, steps: 0 };
    if (activeModel === "pathfinding") {
        movementState = {
            phase: "idle",
            path: [],
            explored: new Set(),
            index: 0,
            position: { ...movementStart },
            source: null
        };
        simulationCodeOutput.textContent = "Chạy mã để xem kết quả; dùng các nút điều khiển để mô phỏng từng bước.";
        simulationCodeOutput.classList.remove("is-error");
    }
    if (activeModel === "hash-table") {
        hashBuckets = Array.from({ length: 5 }, () => []);
        lastHashAction = null;
    }
    if (activeModel === "bst") {
        bstRoot = null;
        bstNext = 0;
    }
    if (activeModel === "dp") {
        dpValues = [0, 1];
        dpNext = 2;
    }
    if (activeModel === "binary") {
        binarySize = 3;
        binaryCount = 0;
    }
    if (activeModel === "window") {
        windowStart = 0;
        windowSum = windowValues.slice(0, windowSize).reduce((sum, value) => sum + value, 0);
        windowBest = windowSum;
        windowBestStart = 0;
        windowLastAction = null;
    }
    if (activeModel === "modulo") moduloState = { a: 17, b: 29, mod: 12, stage: 0 };
    if (activeModel === "pointers") pointerState = { left: 0, right: pointerValues.length - 1, target: 13, moves: 0, result: null, action: null };
    if (["stack", "queue", "linked-list"].includes(activeModel)) lastDataStructureAction = null;
    if (activeModel === "linked-list") linkedValues = [4, 8, 12];
    if (activeModel === "brute-force") bruteForceTarget = 18;
    if (activeModel === "sentinel-search") sentinelTarget = 17;
    if (isAdvancedModel()) {
        algorithmFrames = createAlgorithmFrames(activeModel);
        algorithmFrameIndex = 0;
    }

    const info = modelInfo[activeModel];
    modelTitle.innerHTML = info.title;
    modelDescription.textContent = info.description;
    modelIdea.textContent = info.idea;
    modelComplexity.textContent = info.complexity;
    modelResource.href = info.resource;
    modelProblemLabel.textContent = info.label;
    modelFormula.innerHTML = info.formula;
    modelDimensionLabel.textContent = isAdvancedModel() || activeModel === "kruskal" || activeModel === "union-find" ? "MÔ PHỎNG 2D TƯƠNG TÁC" : "MÔ HÌNH 3D TƯƠNG TÁC";
    renderModelControls();
    setStatus(activeModel === "linked-list" ? "Chọn một thao tác để thay đổi liên kết giữa các nút." : "Mô hình đã sẵn sàng. Bắt đầu hoặc đi từng bước.");
    renderModel();
}

function pauseModel() {
    if (autoTimer !== null) {
        window.clearInterval(autoTimer);
        autoTimer = null;
    }
}

function stepModel() {
    const isManualModel = ["linked-list", "stack", "queue", "hash-table"].includes(activeModel);
    if (isManualModel || isModelComplete()) return;
    modelStepHistory.push(captureModelStepState());
    if (isAdvancedModel()) {
        if (algorithmFrameIndex < algorithmFrames.length - 1) algorithmFrameIndex += 1;
        renderModel();
        return;
    }
    if (activeModel === "bubble" && bubbleFrame < bubbleFrames.length - 1) bubbleFrame += 1;
    if (activeModel === "binary-search" && binarySearchState.result === null) {
        if (binarySearchState.low >= binarySearchState.high) {
            const index = binarySearchState.low;
            binarySearchState.result = binarySearchState.mode === "binary_search"
                ? index < binarySearchValues.length && binarySearchValues[index] === binarySearchState.target
                : index;
            binarySearchState.action = "done";
            renderModel();
            return;
        }
        const middle = Math.floor((binarySearchState.low + binarySearchState.high) / 2);
        binarySearchState.checked = middle;
        binarySearchState.steps += 1;
        const moveRight = binarySearchState.mode === "upper_bound"
            ? binarySearchValues[middle] <= binarySearchState.target
            : binarySearchValues[middle] < binarySearchState.target;
        if (moveRight) {
            binarySearchState.low = middle + 1;
            binarySearchState.action = "move-low";
        } else {
            binarySearchState.high = middle;
            binarySearchState.action = "move-high";
        }
        renderModel();
        return;
    }
    if (activeModel === "merge-sort" && mergeState.width < mergeInput.length) {
        const width = mergeState.width;
        mergeState.values = mergeRuns(mergeState.values, width);
        mergeState.history.push({ values: [...mergeState.values], width });
        mergeState.width *= 2;
        mergeState.steps += 1;
    }
    if (activeModel === "graph" && graphState.mode === "dijkstra" && !isModelComplete()) {
        const edges = [{u:"A",v:"B",w:4},{u:"A",v:"C",w:2},{u:"C",v:"B",w:1},{u:"B",v:"D",w:5},{u:"D",v:"E",w:2},{u:"E",v:"F",w:1},{u:"C",v:"F",w:7}];
        if (graphState.pendingNeighbors.length) {
            const edge = graphState.pendingNeighbors.shift();
            const next = edge.u === graphState.current ? edge.v : edge.u;
            const candidate = graphState.currentDistance + edge.w;
            graphState.codeAction = !graphState.visited.includes(next) && candidate < (graphState.distances[next] ?? Infinity) ? "relax" : "edge";
            if (graphState.codeAction === "relax") graphState.distances[next] = candidate;
            graphState.steps++;
        } else {
            let current = null, best = Infinity;
            for (const point of graphPoints) if (!graphState.visited.includes(point.id) && (graphState.distances[point.id] ?? Infinity) < best) { current = point.id; best = graphState.distances[current]; }
            if (current !== null) {
                graphState.current = current; graphState.currentDistance = best; graphState.visited.push(current); graphState.steps++; graphState.codeAction = "select";
                graphState.pendingNeighbors = edges.filter((edge) => edge.u === current || edge.v === current);
            }
        }
    } else if (activeModel === "graph" && graphState.frontier.length) {
        const current = graphState.mode === "bfs" ? graphState.frontier.shift() : graphState.frontier.pop();
        graphState.current = current;
        graphState.visited.push(current);
        graphState.steps += 1;
        const neighbors = graphEdges
            .filter(([from, to]) => from === current || to === current)
            .map(([from, to]) => from === current ? to : from)
            .filter((neighbor) => !graphState.seen.includes(neighbor));
        graphState.codeAction = neighbors.length ? "enqueue" : "visit";
        if (graphState.mode === "dfs") neighbors.reverse();
        neighbors.forEach((neighbor) => {
            graphState.seen.push(neighbor);
            graphState.frontier.push(neighbor);
        });
    }
    if (activeModel === "kruskal" && !isModelComplete()) {
        const index = kruskalState.index++;
        const edge = kruskalEdges[index];
        const find = (vertex) => {
            let root = vertex;
            while (kruskalState.parent["ABCDEF".indexOf(root)] !== root) root = kruskalState.parent["ABCDEF".indexOf(root)];
            return root;
        };
        kruskalState.current = index;
        const rootU = find(edge.u), rootV = find(edge.v);
        if (rootU === rootV) kruskalState.rejected.push(index);
        else {
            kruskalState.parent["ABCDEF".indexOf(rootU)] = rootV;
            kruskalState.chosen.push(index);
            kruskalState.total += edge.w;
        }
        kruskalState.steps += 1;
    }
    if (activeModel === "union-find" && !isModelComplete()) {
        const operation = unionFindOperations[unionFindState.index++];
        unionFindState.current = { ...operation };
        const compressed = new Set();
        [operation.a, operation.b].filter(Boolean).forEach((start) => {
            let vertex = start;
            while (unionFindState.parent[unionFindVertices.indexOf(vertex)] !== vertex) {
                compressed.add(vertex);
                vertex = unionFindState.parent[unionFindVertices.indexOf(vertex)];
            }
        });
        unionFindState.current.compressed = [...compressed];
        if (operation.type === "find") {
            const root = unionFindRoot(operation.a);
            let vertex = operation.a;
            while (unionFindState.parent[unionFindVertices.indexOf(vertex)] !== vertex) {
                const next = unionFindState.parent[unionFindVertices.indexOf(vertex)];
                unionFindState.parent[unionFindVertices.indexOf(vertex)] = root;
                vertex = next;
            }
            unionFindState.result = root;
        } else if (operation.type === "union") {
            let rootA = unionFindRoot(operation.a), rootB = unionFindRoot(operation.b);
            unionFindState.result = rootA !== rootB;
            if (rootA !== rootB) {
                let indexA = unionFindVertices.indexOf(rootA), indexB = unionFindVertices.indexOf(rootB);
                if (unionFindState.size[indexA] < unionFindState.size[indexB]) {
                    [rootA, rootB] = [rootB, rootA];
                    [indexA, indexB] = [indexB, indexA];
                }
                unionFindState.current.roots = [rootA, rootB];
                unionFindState.parent[indexB] = rootA;
                unionFindState.size[indexA] += unionFindState.size[indexB];
                unionFindState.components -= 1;
            } else unionFindState.current.roots = [rootA, rootB];
        } else {
            unionFindState.result = unionFindRoot(operation.a) === unionFindRoot(operation.b);
        }
        unionFindState.steps += 1;
    }
    if (activeModel === "pathfinding") {
        if (movementState.phase === "idle") {
            findMovementPath();
        } else if (movementState.phase === "moving") {
            if (movementState.index < movementState.path.length - 1) {
                movementState.index += 1;
                movementState.position = { ...movementState.path[movementState.index] };
            }
            if (movementState.index === movementState.path.length - 1) movementState.phase = "done";
        }
    }
    if (activeModel === "bst" && bstNext < bstInsertions.length) {
        insertBst(bstInsertions[bstNext]);
        bstNext += 1;
    }
    if (activeModel === "dp" && dpNext <= 10) {
        dpValues[dpNext] = dpValues[dpNext - 1] + dpValues[dpNext - 2];
        dpNext += 1;
    }
    if (activeModel === "binary" && binaryCount < 2 ** binarySize) binaryCount += 1;
    if (activeModel === "window" && windowStart < windowValues.length - windowSize) {
        windowSum = windowSum - windowValues[windowStart] + windowValues[windowStart + windowSize];
        windowStart += 1;
        windowLastAction = "slide";
        if (windowSum > windowBest) {
            windowBest = windowSum;
            windowBestStart = windowStart;
            windowLastAction = "best";
        }
        if (windowStart === windowBestStart) {
            modelIdea.textContent = `Tổng lớn nhất ${windowBest} nằm tại cửa sổ bắt đầu ở vị trí ${windowBestStart}.`;
        }
    }
    if (activeModel === "modulo" && moduloState.stage < 2) moduloState.stage += 1;
    if (activeModel === "pointers" && pointerState.result === null) {
        const sum = pointerValues[pointerState.left] + pointerValues[pointerState.right];
        if (sum === pointerState.target) {
            pointerState.result = "found";
            pointerState.action = "found";
        } else if (sum < pointerState.target) {
            pointerState.left += 1;
            pointerState.action = "move-left";
        } else {
            pointerState.right -= 1;
            pointerState.action = "move-right";
        }
        pointerState.moves += 1;
        if (pointerState.result === null && pointerState.left >= pointerState.right) pointerState.result = "missing";
    }
    renderModel();
}

function rewindModel() {
    pauseModel();
    const previousState = modelStepHistory.pop();
    if (!previousState) {
        updateModelControls();
        return;
    }
    restoreModelStepState(previousState);
    renderModel();
}

function startUnionFindPlayback() {
    if (activeModel !== "union-find" || isModelComplete()) return;
    stepModel();
    if (!isModelComplete()) autoButton.click();
}

modelSelect.addEventListener("change", () => {
    cancelSimulationCodeRun();
    activeModel = modelSelect.value;
    if (activeModel === "graph") graphMode = modelSelect.selectedOptions[0]?.dataset.traversal || "bfs";
    resetModel();
    if (activeModel === "union-find") {
        modelCanvas.classList.add("is-2d");
        modelCanvas.scrollIntoView({ behavior: "smooth", block: "center" });
        startUnionFindPlayback();
    }
});

document.querySelectorAll(".open-model").forEach((button) => {
    button.addEventListener("click", () => {
        cancelSimulationCodeRun();
        activeModel = button.dataset.model;
        if (activeModel === "graph") graphMode = button.dataset.traversal || "bfs";
        modelSelect.value = activeModel;
        resetModel();
        const simulationSection = document.querySelector("#mo-phong");
        if (simulationSection) {
            simulationSection.scrollIntoView({ behavior: "smooth", block: "start" });
            history.replaceState(null, "", "#mo-phong");
        }
        if (activeModel === "union-find") startUnionFindPlayback();
    });
});

modelControls.addEventListener("change", (event) => {
    if (event.target.id === "binary-size") {
        modelStepHistory = [];
        binarySize = Number(event.target.value);
        binaryCount = 0;
        renderModel();
    }
    if (event.target.id === "graph-mode") {
        graphMode = event.target.value;
        resetModel();
    }
    if (event.target.id === "movement-algorithm") {
        cancelSimulationCodeRun();
        movementAlgorithm = event.target.value;
        resetModel();
    }
});

modelControls.addEventListener("click", (event) => {
    const listButton = event.target.closest("[data-list-action]");
    if (listButton) {
        const action = listButton.dataset.listAction;
        const inputSelector = activeModel === "stack" ? "#stack-value"
            : activeModel === "queue" ? "#queue-value" : "#list-value";
        const valueInput = modelControls.querySelector(inputSelector);
        const needsValue = ["prepend", "append", "delete", "push", "enqueue"].includes(action);
        const value = needsValue ? Number(valueInput.value) : null;
        if (needsValue && (!valueInput.value.trim() || !Number.isInteger(value) || value < -999 || value > 999)) {
            setStatus("Nhập một số nguyên từ -999 đến 999.");
            return;
        }

        if (activeModel === "linked-list" && action === "delete" && !linkedValues.includes(value)) {
            setStatus(`Không tìm thấy nút có giá trị ${value}.`);
            return;
        }
        if (activeModel === "stack" && action === "pop" && !stackValues.length) {
            setStatus("Ngăn xếp rỗng, không thể Pop.");
            return;
        }
        if (activeModel === "queue" && action === "dequeue" && !queueValues.length) {
            setStatus("Hàng đợi rỗng, không thể Dequeue.");
            return;
        }

        modelStepHistory.push(captureModelStepState());
        if (activeModel === "linked-list") {
            if (action === "prepend") linkedValues.unshift(value);
            if (action === "append") linkedValues.push(value);
            if (action === "delete") linkedValues.splice(linkedValues.indexOf(value), 1);
            if (action === "reverse") linkedValues.reverse();
        } else if (activeModel === "stack") {
            if (action === "push") stackValues.push(value);
            if (action === "pop") stackValues.pop();
        } else if (activeModel === "queue") {
            if (action === "enqueue") queueValues.push(value);
            if (action === "dequeue") queueValues.shift();
        }

        lastDataStructureAction = action;
        const messages = {
            prepend: `Đã thêm ${value} vào đầu danh sách.`,
            append: `Đã thêm ${value} vào cuối danh sách.`,
            delete: `Đã xóa nút đầu tiên có giá trị ${value}.`,
            reverse: "Đã đảo chiều các liên kết trong danh sách.",
            push: `Đã Push ${value} lên đỉnh ngăn xếp.`,
            pop: "Đã Pop phần tử trên đỉnh ngăn xếp.",
            enqueue: `Đã thêm ${value} vào cuối hàng đợi.`,
            dequeue: "Đã lấy phần tử đầu hàng đợi."
        };
        renderModel();
        setStatus(messages[action]);
        return;
    }

    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    if (actionButton.dataset.action === "apply-brute-force-target" || actionButton.dataset.action === "apply-sentinel-target") {
        const isBruteForce = actionButton.dataset.action === "apply-brute-force-target";
        const input = modelControls.querySelector(isBruteForce ? "#brute-force-target" : "#sentinel-target");
        const target = Number(input.value);
        if (!input.value.trim() || !Number.isInteger(target) || target < -999 || target > 999) {
            setStatus("Nhập mục tiêu là số nguyên từ -999 đến 999.");
            return;
        }
        if (isBruteForce) bruteForceTarget = target;
        else sentinelTarget = target;
        modelStepHistory = [];
        algorithmFrames = createAlgorithmFrames(activeModel);
        algorithmFrameIndex = 0;
        renderModel();
        return;
    }
    if (actionButton.dataset.action === "apply-binary-search") {
        const targetInput = modelControls.querySelector("#search-target");
        const mode = modelControls.querySelector("#search-mode").value;
        const target = Number(targetInput.value);
        if (!targetInput.value.trim() || !Number.isInteger(target) || target < 0 || target > 99) {
            setStatus("Nhập một số nguyên từ 0 đến 99.");
            return;
        }
        modelStepHistory = [];
        binarySearchState = { low: 0, high: binarySearchValues.length, target, mode, checked: null, result: null, action: null, steps: 0 };
        renderModel();
    }
    if (actionButton.dataset.action === "insert-hash" || actionButton.dataset.action === "find-hash") {
        const input = modelControls.querySelector("#hash-key");
        const key = Number(input.value);
        if (!input.value.trim() || !Number.isInteger(key) || key < 0 || key > 999) {
            setStatus("Nhập một khóa là số nguyên từ 0 đến 999.");
            return;
        }
        const bucket = hashBuckets[key % hashBuckets.length];
        if (actionButton.dataset.action === "insert-hash") {
            if (bucket.includes(key)) {
                lastHashAction = "insert";
                updateSimulationCodeHighlight(true);
                setStatus(`Khóa ${key} đã có trong bucket ${key % hashBuckets.length}.`);
                return;
            }
            modelStepHistory.push(captureModelStepState());
            lastHashAction = "insert";
            bucket.push(key);
            renderModel();
            setStatus(`Đã thêm khóa ${key} vào bucket ${key % hashBuckets.length}.`);
        } else {
            modelStepHistory.push(captureModelStepState());
            lastHashAction = "find";
            updateModelControls();
            updateSimulationCodeHighlight(true);
            setStatus(bucket.includes(key)
                ? `Tìm thấy ${key} trong bucket ${key % hashBuckets.length}.`
                : `Không tìm thấy ${key} trong bucket ${key % hashBuckets.length}.`);
        }
        return;
    }
    if (actionButton.dataset.action === "apply-modulo") {
        const a = Number(modelControls.querySelector("#mod-a").value);
        const b = Number(modelControls.querySelector("#mod-b").value);
        const mod = Number(modelControls.querySelector("#mod-m").value);
        if (![a, b, mod].every(Number.isInteger) || a < 0 || b < 0 || a > 999 || b > 999 || mod < 1 || mod > 16) {
            setStatus("Nhập a, b là số nguyên từ 0 đến 999 và m từ 1 đến 16.");
            return;
        }
        modelStepHistory = [];
        moduloState = { a, b, mod, stage: 0 };
        renderModel();
    }
    if (actionButton.dataset.action === "apply-target") {
        const target = Number(modelControls.querySelector("#pointer-target").value);
        if (!Number.isInteger(target) || target < 0 || target > 99) {
            setStatus("Tổng mục tiêu phải là số nguyên từ 0 đến 99.");
            return;
        }
        modelStepHistory = [];
        pointerState = { left: 0, right: pointerValues.length - 1, target, moves: 0, result: null, action: null };
        renderModel();
    }
});

simulationLanguage.addEventListener("change", () => {
    syncSimulationCodeTemplate();
});

async function runSimulationCode() {
    if (wasmRunInProgress) return;
    const language = simulationLanguage.value;
    const code = simulationCodeInput.value;
    if (!isRunnableSimulationLanguage(language)) {
        simulationCodeOutput.textContent = `Chưa thể chạy mã ${language.toUpperCase()} trong trình duyệt. Bạn vẫn có thể xem mã và điều khiển mô phỏng từng bước.`;
        simulationCodeOutput.classList.add("is-error");
        return;
    }
    if (!code.trim()) {
        simulationCodeOutput.textContent = "Hãy nhập mã trước khi chạy.";
        simulationCodeOutput.classList.add("is-error");
        return;
    }
    if (code.length > 20000) {
        simulationCodeOutput.textContent = "Mã vượt quá giới hạn 20 KB.";
        simulationCodeOutput.classList.add("is-error");
        return;
    }

    pauseModel();
    const runId = ++wasmRunId;
    wasmRunInProgress = true;
    runSimulationCodeButton.disabled = true;
    simulationLanguage.disabled = true;
    simulationCodeInput.disabled = true;
    simulationCodeOutput.textContent = "Đang khởi tạo runtime WebAssembly...";
    simulationCodeOutput.classList.remove("is-error");
    setStatus(`Đang chuẩn bị chạy mã ${language.toUpperCase()} trong trình duyệt...`);
    updateModelControls();

    try {
        const result = await runWasmCode(language, code, setStatus);
        if (runId !== wasmRunId) return;
        const diagnostics = result.diagnostics ? `\n\nThông báo biên dịch:\n${result.diagnostics.trim()}` : "";
        simulationCodeOutput.textContent = `Đầu ra của ${language.toUpperCase()}:\n${result.output.trim()}${diagnostics}`;
        if (activeModel === "pathfinding") {
            const { path, explored } = parseSimulationPath(result.output);
            modelStepHistory = [];
            movementState = {
                phase: "moving",
                path,
                explored,
                index: 0,
                position: { ...movementStart },
                source: language.toUpperCase()
            };
            wasmRunInProgress = false;
            renderModel();
            autoButton.click();
        } else {
            setStatus(`Đã chạy mã ${language.toUpperCase()}. Dùng các nút điều khiển để mô phỏng thuật toán.`);
        }
    } catch (error) {
        if (runId !== wasmRunId) return;
        simulationCodeOutput.textContent = `Không thể chạy mã: ${error.message}`;
        simulationCodeOutput.classList.add("is-error");
        setStatus(`Lỗi ${language.toUpperCase()}: ${error.message}`);
    } finally {
        if (runId === wasmRunId) {
            wasmRunInProgress = false;
            runSimulationCodeButton.disabled = !isRunnableSimulationLanguage(simulationLanguage.value);
            simulationLanguage.disabled = false;
            simulationCodeInput.disabled = false;
            updateModelControls();
        }
    }
}

runSimulationCodeButton.addEventListener("click", runSimulationCode);

stepButton.addEventListener("click", () => {
    pauseModel();
    stepModel();
});

previousButton.addEventListener("click", rewindModel);

resetButton.addEventListener("click", resetModel);

autoButton.addEventListener("click", () => {
    if (autoTimer !== null) {
        pauseModel();
        updateModelControls();
        return;
    }
    if (activeModel === "linked-list" || isModelComplete()) return;
    const stepDelay = activeModel === "union-find" ? 850 : 650;
    autoTimer = window.setInterval(() => {
        stepModel();
        if (isModelComplete()) {
            pauseModel();
            updateModelControls();
        }
    }, stepDelay);
    updateModelControls();
});

const QUIZ_BANK_SIZE = 7000;
const QUIZ_QUESTIONS_PER_TEST = 10;
const quizTopicIds = [
    "bubble", "binary-search", "merge-sort", "stack", "queue", "graph", "pathfinding",
    "hash-table", "bst", "dp", "binary", "window", "modulo", "pointers", "linked-list",
    "recursion", "backtracking", "quick-sort", "counting-sort", "heap", "max-heap",
    "min-heap", "priority-max", "priority-min", "top-k", "segment-tree",
    "brute-force", "sentinel-search", "union-find", "divide-conquer", "dijkstra"
];

function shuffleQuizItems(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
}

function createQuizRandom(seed) {
    let state = (seed + 0x9e3779b9) >>> 0;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

function createQuizArray(random, length, maximum = 30) {
    const values = [];
    while (values.length < length) {
        const value = 1 + Math.floor(random() * maximum);
        if (!values.includes(value)) values.push(value);
    }
    return values;
}

function formatQuizArray(values) {
    return `[${values.join(", ")}]`;
}

function quizFactorial(value) {
    let result = 1;
    for (let factor = 2; factor <= value; factor += 1) result *= factor;
    return result;
}

function makeQuizQuestion(topic, question, correct, alternatives, explanation) {
    const correctOption = String(correct);
    const options = [correctOption];
    alternatives.forEach((alternative) => {
        const option = String(alternative);
        if (!options.includes(option) && options.length < 4) options.push(option);
    });
    let fallbackIndex = 1;
    while (options.length < 4) {
        const fallback = `Phương án khác ${fallbackIndex}`;
        fallbackIndex += 1;
        if (!options.includes(fallback)) options.push(fallback);
    }
    const shuffledOptions = shuffleQuizItems(options);
    return {
        topic,
        question,
        options: shuffledOptions,
        answer: shuffledOptions.indexOf(correctOption),
        explanation
    };
}

function createQuizQuestion(index) {
    const topic = quizTopicIds[index % quizTopicIds.length];
    const variant = Math.floor(index / quizTopicIds.length);
    const random = createQuizRandom(index + 1);

    if (topic === "divide-conquer") {
        const values = Array.from({ length: 5 + Math.floor(random() * 4) }, () => Math.floor(random() * 19) - 9);
        const bestEnding = [values[0]];
        for (let i = 1; i < values.length; i += 1) bestEnding[i] = Math.max(values[i], bestEnding[i - 1] + values[i]);
        const answer = Math.max(...bestEnding);
        const midpoint = Math.floor((values.length - 1) / 2);
        const leftMax = Math.max(...bestEnding.slice(0, midpoint + 1));
        return makeQuizQuestion(
            topic,
            `Dùng chia để trị tìm tổng lớn nhất của đoạn con liên tiếp không rỗng trong ${formatQuizArray(values)}. Đáp án là gì?`,
            answer,
            [leftMax, answer + Math.abs(values[midpoint]), Math.max(...values), answer - 1],
            `So sánh đoạn tốt nhất ở nửa trái, nửa phải và đoạn băng qua điểm chia; tổng lớn nhất là ${answer}.`
        );
    }

    if (topic === "bubble") {
        const values = createQuizArray(random, 6, 30);
        const afterPass = [...values];
        for (let position = 0; position < afterPass.length - 1; position += 1) {
            if (afterPass[position] > afterPass[position + 1]) {
                [afterPass[position], afterPass[position + 1]] = [afterPass[position + 1], afterPass[position]];
            }
        }
        const rightToLeft = [...values];
        for (let position = rightToLeft.length - 1; position > 0; position -= 1) {
            if (rightToLeft[position] < rightToLeft[position - 1]) {
                [rightToLeft[position], rightToLeft[position - 1]] = [rightToLeft[position - 1], rightToLeft[position]];
            }
        }
        return makeQuizQuestion(
            topic,
            `Sau một lượt Bubble Sort tăng dần từ trái sang phải với dãy ${formatQuizArray(values)}, ta được dãy nào?`,
            formatQuizArray(afterPass),
            [formatQuizArray([...values].sort((a, b) => a - b)), formatQuizArray([...afterPass].reverse()), formatQuizArray(rightToLeft)],
            "Một lượt từ trái sang phải so sánh từng cặp liền kề và đẩy phần tử lớn nhất còn lại về cuối."
        );
    }

    if (topic === "binary-search") {
        const values = createQuizArray(random, 9, 80).sort((a, b) => a - b);
        const targetIndex = Math.floor(random() * values.length);
        const target = values[targetIndex];
        const middle = Math.floor((values.length - 1) / 2);
        return makeQuizQuestion(
            topic,
            `Dùng tìm kiếm nhị phân trên dãy ${formatQuizArray(values)} (chỉ số bắt đầu từ 0). Tìm ${target} thì vị trí tìm được là bao nhiêu?`,
            targetIndex,
            [middle, targetIndex - 1, targetIndex + 1, values.length - 1 - targetIndex],
            `Dãy đã sắp xếp; giá trị ${target} nằm ở chỉ số ${targetIndex}.`
        );
    }

    if (topic === "brute-force") {
        const values = createQuizArray(random, 6, 25);
        const target = variant % 2 === 0
            ? values[Math.floor(random() * values.length)] + values[Math.floor(random() * values.length)]
            : values.reduce((sum, value) => sum + value, 0) + 1;
        let pair = null;
        for (let left = 0; left < values.length && pair === null; left += 1) {
            for (let right = left + 1; right < values.length; right += 1) {
                if (values[left] + values[right] === target) {
                    pair = [left, right];
                    break;
                }
            }
        }
        const answer = pair ? `(${pair.join(", ")})` : "NOT FOUND";
        const alternatives = [
            "NOT FOUND",
            "(0, 1)",
            `(${values.length - 2}, ${values.length - 1})`,
            pair ? `(${pair[1]}, ${pair[0]})` : "(1, 2)"
        ];
        return makeQuizQuestion(
            topic,
            `Dãy ${formatQuizArray(values)} có cặp chỉ số i < j nào đầu tiên (duyệt theo thứ tự) có tổng bằng ${target}?`,
            answer,
            alternatives,
            pair
                ? `Vét cạn kiểm tra các cặp theo thứ tự; cặp đầu tiên có tổng ${target} là (${pair.join(", ")}).`
                : `Sau khi kiểm tra toàn bộ cặp chỉ số i < j, không có cặp nào có tổng ${target}.`
        );
    }

    if (topic === "sentinel-search") {
        const values = createQuizArray(random, 6, 50);
        const target = variant % 2 === 0
            ? values[Math.floor(random() * values.length)]
            : 51 + Math.floor(random() * 30);
        const foundIndex = values.indexOf(target);
        return makeQuizQuestion(
            topic,
            `Tìm ${target} trong dãy ${formatQuizArray(values)} bằng tìm kiếm lính canh. Chỉ số 0-based trả về là gì?`,
            foundIndex,
            [foundIndex === -1 ? 0 : -1, 1, values.length],
            foundIndex === -1
                ? `Vòng lặp dừng ở lính canh tại chỉ số ${values.length}; vì chỉ số không nhỏ hơn độ dài ban đầu nên trả về -1.`
                : `Giá trị ${target} nằm tại chỉ số ${foundIndex}, nhỏ hơn độ dài ban đầu ${values.length}.`
        );
    }

    if (topic === "union-find") {
        const vertices = ["A", "B", "C", "D", "E", "F"];
        const parent = Object.fromEntries(vertices.map((vertex) => [vertex, vertex]));
        const size = Object.fromEntries(vertices.map((vertex) => [vertex, 1]));
        const find = (vertex) => {
            if (parent[vertex] !== vertex) parent[vertex] = find(parent[vertex]);
            return parent[vertex];
        };
        const edges = [];
        for (let left = 0; left < vertices.length; left += 1) {
            for (let right = left + 1; right < vertices.length; right += 1) {
                if (random() < 0.32) edges.push([vertices[left], vertices[right]]);
            }
        }
        if (!edges.length) edges.push(["A", "B"]);
        edges.forEach(([a, b]) => {
            let rootA = find(a), rootB = find(b);
            if (rootA === rootB) return;
            if (size[rootA] < size[rootB]) [rootA, rootB] = [rootB, rootA];
            parent[rootB] = rootA;
            size[rootA] += size[rootB];
        });
        const components = new Set(vertices.map(find)).size;
        const edgeText = edges.map(([a, b]) => `${a}-${b}`).join(", ");
        if (variant % 2 === 0) {
            return makeQuizQuestion(
                topic,
                `Ban đầu có 6 tập riêng. Dùng Union-Find xử lý lần lượt union cho các cạnh ${edgeText}. Còn bao nhiêu thành phần liên thông?`,
                components,
                [components - 1, components + 1, 6],
                `Mỗi union chỉ giảm số tập khi hai gốc đại diện khác nhau. Sau các cạnh đã cho còn ${components} thành phần.`
            );
        }
        const a = vertices[Math.floor(random() * vertices.length)];
        const b = vertices[Math.floor(random() * vertices.length)];
        const connected = find(a) === find(b);
        return makeQuizQuestion(
            topic,
            `Sau khi union các cạnh ${edgeText}, kết quả connected(${a}, ${b}) là gì?`,
            String(connected),
            [String(!connected), "không xác định", "cần sắp xếp cạnh"],
            connected
                ? `find(${a}) và find(${b}) trả về cùng gốc, nên hai đỉnh thuộc cùng thành phần.`
                : `find(${a}) và find(${b}) trả về hai gốc khác nhau, nên hai đỉnh chưa được nối.`
        );
    }

    if (topic === "merge-sort") {
        const values = createQuizArray(random, 8, 40);
        const afterPass = [];
        for (let position = 0; position < values.length; position += 2) {
            afterPass.push(...values.slice(position, position + 2).sort((a, b) => a - b));
        }
        const reversedPairs = [];
        for (let position = 0; position < values.length; position += 2) {
            reversedPairs.push(...values.slice(position, position + 2).sort((a, b) => b - a));
        }
        return makeQuizQuestion(
            topic,
            `Sau vòng trộn đầu tiên của Merge Sort, khi mỗi cặp phần tử kề nhau được sắp xếp, dãy ${formatQuizArray(values)} thành dãy nào?`,
            formatQuizArray(afterPass),
            [formatQuizArray([...values].sort((a, b) => a - b)), formatQuizArray([...values].reverse()), formatQuizArray(reversedPairs)],
            "Vòng đầu tiên chỉ trộn các đoạn dài 1 thành những đoạn dài tối đa 2; chưa sắp xếp toàn bộ dãy."
        );
    }

    if (topic === "stack") {
        const values = createQuizArray(random, 3, 25);
        const pushed = 31 + Math.floor(random() * 20);
        const secondPush = 51 + Math.floor(random() * 20);
        return makeQuizQuestion(
            topic,
            `Ngăn xếp ban đầu (đáy → đỉnh) là ${formatQuizArray(values)}. Thực hiện push(${pushed}), push(${secondPush}), pop(). Giá trị nào được lấy ra?`,
            secondPush,
            [values[0], values[values.length - 1], pushed],
            "Stack hoạt động theo LIFO: phần tử được push sau cùng sẽ được pop trước."
        );
    }

    if (topic === "queue") {
        const values = createQuizArray(random, 3, 25);
        const added = 31 + Math.floor(random() * 20);
        return makeQuizQuestion(
            topic,
            `Hàng đợi ban đầu (đầu → cuối) là ${formatQuizArray(values)}. Sau enqueue(${added}) rồi dequeue(), phần tử nào được lấy ra?`,
            values[0],
            [values[1], values[2], added],
            "Queue hoạt động theo FIFO nên phần tử ở đầu hàng, được thêm sớm nhất, rời hàng trước."
        );
    }

    if (topic === "graph") {
        const vertices = ["A", "B", "C", "D", "E", "F", "G"];
        const adjacency = Object.fromEntries(vertices.map((vertex) => [vertex, new Set()]));
        const edges = [];
        const addEdge = (first, second) => {
            if (adjacency[first].has(second)) return;
            adjacency[first].add(second);
            adjacency[second].add(first);
            edges.push(`${first}-${second}`);
        };
        for (let vertex = 0; vertex < vertices.length - 1; vertex += 1) {
            addEdge(vertices[vertex], vertices[vertex + 1]);
        }
        for (let first = 0; first < vertices.length; first += 1) {
            for (let second = first + 2; second < vertices.length; second += 1) {
                if (random() < 0.24) addEdge(vertices[first], vertices[second]);
            }
        }
        const start = vertices[Math.floor(random() * vertices.length)];
        const mode = variant % 2 === 0 ? "BFS" : "DFS";
        const traverse = (kind) => {
            if (kind === "DFS") {
                const seen = new Set();
                const order = [];
                const visit = (current) => {
                    seen.add(current);
                    order.push(current);
                    [...adjacency[current]].sort().forEach((neighbor) => {
                        if (!seen.has(neighbor)) visit(neighbor);
                    });
                };
                visit(start);
                return order.join(" → ");
            }

            const frontier = [start];
            const seen = new Set([start]);
            const order = [];
            while (frontier.length) {
                const current = frontier.shift();
                order.push(current);
                const neighbors = [...adjacency[current]].sort();
                neighbors.forEach((neighbor) => {
                    if (seen.has(neighbor)) return;
                    seen.add(neighbor);
                    frontier.push(neighbor);
                });
            }
            return order.join(" → ");
        };
        const order = traverse(mode);
        return makeQuizQuestion(
            topic,
            `Trên đồ thị vô hướng có cạnh ${edges.join(", ")}, duyệt ${mode} từ ${start} (xét láng giềng theo thứ tự chữ cái). Thứ tự thăm là gì?`,
            order,
            [traverse(mode === "BFS" ? "DFS" : "BFS"), order.split(" → ").reverse().join(" → "), [...vertices].sort().join(" → ")],
            `${mode} bắt đầu tại ${start}; các đỉnh đã được đánh dấu để không thăm lặp.`
        );
    }

    if (topic === "pathfinding") {
        const row = 1 + Math.floor(random() * 99);
        const column = 1 + Math.floor(random() * 99);
        const diagonal = variant % 2 === 0;
        const moves = diagonal ? Math.max(row, column) : row + column;
        return makeQuizQuestion(
            topic,
            `Trên lưới trống, đi từ (0, 0) đến (${row}, ${column}) ${diagonal ? "được phép đi 8 hướng" : "chỉ được đi lên, xuống, trái, phải"}. Số bước ít nhất là bao nhiêu?`,
            moves,
            [row + column, Math.max(row, column), moves + 1, Math.max(1, moves - 1)],
            diagonal
                ? "Khi đi chéo, mỗi bước có thể giảm đồng thời khoảng cách hàng và cột; số bước tối thiểu là khoảng cách Chebyshev."
                : "Chỉ đi ngang/dọc nên cần tổng số bước theo hàng và cột: khoảng cách Manhattan."
        );
    }

    if (topic === "hash-table") {
        const modulus = 3 + Math.floor(random() * 11);
        const key = 20 + Math.floor(random() * 480);
        const bucket = key % modulus;
        return makeQuizQuestion(
            topic,
            `Bảng băm dùng hàm h(k) = k mod ${modulus}. Khóa ${key} được đưa vào bucket số mấy?`,
            bucket,
            [(bucket + 1) % modulus, (bucket + modulus - 1) % modulus, key % (modulus + 1), bucket + 2],
            `Chia ${key} cho ${modulus}; phần dư ${bucket} là chỉ số bucket.`
        );
    }

    if (topic === "bst") {
        const values = createQuizArray(random, 7, 60);
        const inorder = [...values].sort((a, b) => a - b);
        return makeQuizQuestion(
            topic,
            `Chèn lần lượt ${formatQuizArray(values)} vào cây tìm kiếm nhị phân. Kết quả duyệt trung thứ tự (trái - gốc - phải) là gì?`,
            formatQuizArray(inorder),
            [formatQuizArray(values), formatQuizArray([...inorder].reverse()), formatQuizArray([inorder[0], ...inorder.slice(2), inorder[1]])],
            "Duyệt trung thứ tự trên BST cho các khóa theo thứ tự tăng dần."
        );
    }

    if (topic === "dp") {
        const first = Math.floor(random() * 51);
        const second = 1 + Math.floor(random() * 1000);
        const target = 4 + Math.floor(random() * 12);
        const values = [first, second];
        for (let position = 2; position <= target; position += 1) {
            values[position] = values[position - 1] + values[position - 2];
        }
        const answer = values[target];
        return makeQuizQuestion(
            topic,
            `Quy hoạch động với dp[0] = ${first}, dp[1] = ${second}, dp[i] = dp[i-1] + dp[i-2]. Giá trị dp[${target}] là bao nhiêu?`,
            answer,
            [values[target - 1], answer + values[target - 2], answer + 1, Math.max(0, answer - 1)],
            `Tính tuần tự và lưu các kết quả con: dp[${target}] = ${answer}.`
        );
    }

    if (topic === "binary") {
        if (variant % 2 === 0) {
            const prefixCode = variant / 2;
            const prefixLength = Math.floor(Math.log2(prefixCode + 2));
            const prefixValue = prefixCode - (2 ** prefixLength - 2);
            const length = prefixLength + 1 + Math.floor(random() * (20 - prefixLength));
            const prefix = prefixValue.toString(2).padStart(prefixLength, "0");
            const count = 2 ** (length - prefixLength);
            return makeQuizQuestion(
                topic,
                `Khi sinh xâu nhị phân độ dài ${length}, có bao nhiêu xâu bắt đầu bằng tiền tố "${prefix}"?`,
                count,
                [2 ** length, 2 ** (length - 1), count * 2, count - 1],
                `Đã cố định ${prefixLength} bit; còn ${length - prefixLength} bit tự do nên có 2^${length - prefixLength} = ${count} xâu.`
            );
        }
        const length = 20;
        const value = Math.floor(random() * 1000) * 256 + Math.floor(variant / 2);
        const current = value.toString(2).padStart(length, "0");
        const next = (value + 1).toString(2).padStart(length, "0");
        const previous = Math.max(0, value - 1).toString(2).padStart(length, "0");
        return makeQuizQuestion(
            topic,
            `Sinh nhị phân theo thứ tự tăng dần từ 0. Xâu ngay sau "${current}" (độ dài ${length}) là xâu nào?`,
            next,
            [previous, value.toString(2).padStart(length, "0"), next.split("").reverse().join("")],
            `Xâu nhị phân kế tiếp biểu diễn số ${value + 1}, tức "${next}".`
        );
    }

    if (topic === "window") {
        const values = createQuizArray(random, 8, 25);
        const width = 2 + Math.floor(random() * 4);
        const sums = values.slice(0, values.length - width + 1)
            .map((_, start) => values.slice(start, start + width).reduce((sum, value) => sum + value, 0));
        const best = Math.max(...sums);
        return makeQuizQuestion(
            topic,
            `Với dãy ${formatQuizArray(values)}, tổng lớn nhất của cửa sổ liên tiếp có ${width} phần tử là bao nhiêu?`,
            best,
            [Math.min(...sums), sums[0], best + 1, Math.max(0, best - 1)],
            `Tính tổng từng đoạn ${width} phần tử; giá trị lớn nhất trong các tổng là ${best}.`
        );
    }

    if (topic === "modulo") {
        const first = Math.floor(random() * 500);
        const second = Math.floor(random() * 500);
        const modulus = 3 + Math.floor(random() * 17);
        const result = ((first % modulus) + (second % modulus)) % modulus;
        return makeQuizQuestion(
            topic,
            `Tính (${first} + ${second}) mod ${modulus}.`,
            result,
            [(first + second) % (modulus + 1), (result + 1) % modulus, (result + modulus - 1) % modulus, result + modulus],
            `Lấy phần dư của từng số rồi cộng theo modulo: (${first} mod ${modulus} + ${second} mod ${modulus}) mod ${modulus} = ${result}.`
        );
    }

    if (topic === "pointers") {
        const scale = 1 + Math.floor(random() * 50);
        const offset = Math.floor(random() * 1000);
        const values = [1, 2, 4, 8, 16, 32, 64].map((value) => value * scale + offset);
        const leftIndex = Math.floor(random() * (values.length - 1));
        const rightIndex = leftIndex + 1 + Math.floor(random() * (values.length - leftIndex - 1));
        const target = values[leftIndex] + values[rightIndex];
        let left = 0;
        let right = values.length - 1;
        while (left < right) {
            const sum = values[left] + values[right];
            if (sum === target) break;
            if (sum < target) left += 1;
            else right -= 1;
        }
        const pair = `${values[left]} và ${values[right]}`;
        return makeQuizQuestion(
            topic,
            `Mảng tăng dần ${formatQuizArray(values)}. Hai con trỏ tìm cặp có tổng ${target}; cặp nào được tìm thấy?`,
            pair,
            [`${values[0]} và ${values[1]}`, `${values[2]} và ${values[3]}`, `${values[values.length - 2]} và ${values[values.length - 1]}`],
            `Tổng nhỏ hơn mục tiêu thì tăng con trỏ trái; lớn hơn thì giảm con trỏ phải. Cặp tìm được là ${pair}.`
        );
    }

    if (topic === "recursion") {
        const kind = variant % 4;
        if (kind === 0) {
            const n = 3 + Math.floor(random() * 16);
            const modulus = 101 + Math.floor(random() * 900);
            const answer = quizFactorial(n) % modulus;
            return makeQuizQuestion(
                topic,
                `Hàm đệ quy factorial có factorial(0) = 1 và factorial(n) = n × factorial(n - 1). factorial(${n}) mod ${modulus} bằng bao nhiêu?`,
                answer,
                [quizFactorial(n - 1) % modulus, (n * n) % modulus, (answer + 1) % modulus],
                `Tính ${n}! theo công thức đệ quy rồi lấy phần dư cho ${modulus}: ${answer}.`
            );
        }
        if (kind === 1) {
            const n = 10 + Math.floor(random() * 991);
            const answer = n * (n + 1) / 2;
            return makeQuizQuestion(
                topic,
                `Hàm đệ quy sum(n) có sum(0) = 0 và sum(n) = n + sum(n - 1). sum(${n}) bằng bao nhiêu?`,
                answer,
                [n * (n - 1) / 2, n * n, answer + n],
                `Tổng từ 1 đến ${n} là ${n} × (${n} + 1) / 2 = ${answer}.`
            );
        }
        if (kind === 2) {
            const first = Math.floor(random() * 101);
            const second = Math.floor(random() * 101);
            const n = 3 + Math.floor(random() * 28);
            const values = [first, second];
            for (let position = 2; position <= n; position += 1) {
                values[position] = values[position - 1] + values[position - 2];
            }
            const answer = values[n];
            return makeQuizQuestion(
                topic,
                `Dãy đệ quy có F(0) = ${first}, F(1) = ${second}, F(n) = F(n - 1) + F(n - 2). F(${n}) bằng bao nhiêu?`,
                answer,
                [values[n - 1], values[n - 2], answer + 1],
                `Áp dụng công thức truy hồi đến F(${n}), ta được ${answer}.`
            );
        }
        const base = 2 + Math.floor(random() * 19);
        const exponent = 2 + Math.floor(random() * 11);
        const answer = base ** exponent;
        return makeQuizQuestion(
            topic,
            `Hàm đệ quy power(a, n) có power(a, 0) = 1 và power(a, n) = a × power(a, n - 1). power(${base}, ${exponent}) bằng bao nhiêu?`,
            answer,
            [base ** (exponent - 1), (base + 1) ** exponent, answer + base],
            `Nhân ${base} với power(${base}, ${exponent - 1}) cho kết quả ${answer}.`
        );
    }

    if (topic === "backtracking") {
        const kind = variant % 4;
        if (kind === 0) {
            const count = 4 + Math.floor(random() * 7);
            const modulus = 7 + Math.floor(random() * 994);
            const answer = quizFactorial(count) % modulus;
            return makeQuizQuestion(
                topic,
                `Dùng quay lui liệt kê mọi hoán vị của ${count} phần tử phân biệt. Số lời giải hoàn chỉnh modulo ${modulus} là bao nhiêu?`,
                answer,
                [2 ** count % modulus, count ** count % modulus, (answer + 1) % modulus],
                `Có ${count}! hoán vị; lấy phần dư cho ${modulus} được ${answer}.`
            );
        }
        if (kind === 1) {
            const count = 6 + Math.floor(random() * 15);
            const selected = 1 + Math.floor(random() * (count - 1));
            let answer = 1;
            for (let factor = 1; factor <= selected; factor += 1) {
                answer = Math.round(answer * (count - selected + factor) / factor);
            }
            return makeQuizQuestion(
                topic,
                `Quay lui chọn ${selected} phần tử từ ${count} phần tử phân biệt, không xét thứ tự. Có bao nhiêu tập con được tạo?`,
                answer,
                [count ** selected, quizFactorial(count) / quizFactorial(count - selected), answer + 1],
                `Số cách chọn là tổ hợp C(${count}, ${selected}) = ${answer}.`
            );
        }
        if (kind === 2) {
            const rows = 1 + Math.floor(random() * 100);
            const columns = 1 + Math.floor(random() * 100);
            const modulus = 1000000007;
            const paths = Array(rows + 1).fill(0);
            paths[0] = 1;
            for (let step = 0; step < rows + columns; step += 1) {
                for (let row = Math.min(rows, step + 1); row > 0; row -= 1) {
                    paths[row] = (paths[row] + paths[row - 1]) % modulus;
                }
            }
            const answer = paths[rows];
            return makeQuizQuestion(
                topic,
                `Dùng quay lui đếm đường đi trên lưới ${rows} × ${columns}, chỉ được đi sang phải hoặc đi xuống. Số đường đi modulo ${modulus} là bao nhiêu?`,
                answer,
                [(answer + 1) % modulus, (answer + modulus - 1) % modulus, rows * columns],
                `Mỗi đường đi gồm ${rows} bước xuống và ${columns} bước sang phải; quy hoạch nhánh cho kết quả ${answer} modulo ${modulus}.`
            );
        }
        const values = createQuizArray(random, 7, 40);
        const target = 20 + Math.floor(random() * 111);
        let answer = 0;
        for (let mask = 0; mask < 2 ** values.length; mask += 1) {
            const sum = values.reduce((total, value, index) => total + ((mask >> index) & 1) * value, 0);
            if (sum === target) answer += 1;
        }
        return makeQuizQuestion(
            topic,
            `Dùng quay lui đếm các tập con có tổng bằng ${target} trong dãy ${formatQuizArray(values)}. Có bao nhiêu tập con thỏa mãn?`,
            answer,
            [answer + 1, answer + 2, 2 ** values.length],
            `Thử chọn hoặc không chọn từng phần tử; có ${answer} tập con đạt tổng ${target}.`
        );
    }

    if (topic === "quick-sort") {
        const values = createQuizArray(random, 7, 40);
        const sorted = [...values].sort((a, b) => a - b);
        return makeQuizQuestion(
            topic,
            `Sắp xếp tăng dần dãy ${formatQuizArray(values)} bằng Quick Sort. Kết quả cuối cùng là gì?`,
            formatQuizArray(sorted),
            [formatQuizArray(values), formatQuizArray([...values].reverse()), formatQuizArray([...sorted].reverse())],
            "Quick Sort phân hoạch quanh pivot rồi tiếp tục sắp xếp hai vùng; kết quả cuối cùng là dãy tăng dần."
        );
    }

    if (topic === "counting-sort") {
        const values = Array.from({ length: 8 }, () => Math.floor(random() * 10));
        const sorted = [...values].sort((a, b) => a - b);
        return makeQuizQuestion(
            topic,
            `Dùng Counting Sort sắp xếp dãy số nguyên không âm ${formatQuizArray(values)}. Kết quả là gì?`,
            formatQuizArray(sorted),
            [formatQuizArray(values), formatQuizArray([...sorted].reverse()), formatQuizArray([...new Set(sorted)])],
            "Counting Sort đếm số lần xuất hiện của từng giá trị rồi ghi các giá trị theo thứ tự tăng dần."
        );
    }

    if (topic === "heap") {
        const childIndex = 2 + Math.floor(random() * 999);
        const parentIndex = Math.floor((childIndex - 1) / 2);
        return makeQuizQuestion(
            topic,
            `Heap lưu trong mảng đánh chỉ số từ 0. Nút ở chỉ số ${childIndex} có chỉ số cha là bao nhiêu?`,
            parentIndex,
            [childIndex, childIndex + 1, Math.ceil(childIndex / 2)],
            `Với chỉ số bắt đầu từ 0, cha của nút i là floor((i - 1) / 2) = ${parentIndex}.`
        );
    }

    if (topic === "max-heap") {
        const values = createQuizArray(random, 7, 60);
        const ordered = [...values].sort((a, b) => a - b);
        const answer = ordered[ordered.length - 1];
        return makeQuizQuestion(
            topic,
            `Đưa các giá trị ${formatQuizArray(values)} vào Max Heap. Giá trị nào nằm ở gốc?`,
            answer,
            [ordered[0], ordered[1], answer + 1],
            "Max Heap luôn đặt giá trị lớn nhất ở gốc; thứ tự giữa các nhánh còn lại không nhất thiết được sắp xếp."
        );
    }

    if (topic === "min-heap") {
        const values = createQuizArray(random, 7, 60);
        const ordered = [...values].sort((a, b) => a - b);
        const answer = ordered[0];
        return makeQuizQuestion(
            topic,
            `Đưa các giá trị ${formatQuizArray(values)} vào Min Heap. Giá trị nào nằm ở gốc?`,
            answer,
            [ordered[ordered.length - 1], ordered[1], answer - 1],
            "Min Heap luôn đặt giá trị nhỏ nhất ở gốc; thứ tự giữa các nhánh còn lại không nhất thiết được sắp xếp."
        );
    }

    if (topic === "priority-max" || topic === "priority-min") {
        const values = createQuizArray(random, 6, 40);
        const isMax = topic === "priority-max";
        const ordered = [...values].sort((first, second) => isMax ? second - first : first - second);
        const answer = ordered.slice(0, 3).join(", ");
        const alternatives = [
            [...ordered].reverse().slice(0, 3).join(", "),
            [...ordered].slice(1, 4).join(", "),
            [...ordered].slice(0, 2).join(", ")
        ];
        return makeQuizQuestion(
            topic,
            `${isMax ? "Priority Queue Max" : "Priority Queue Min"} nhận các giá trị ${formatQuizArray(values)}. Ba giá trị đầu tiên được lấy ra theo thứ tự nào?`,
            answer,
            alternatives,
            `Hàng đợi ưu tiên ${isMax ? "Max lấy giá trị lớn nhất" : "Min lấy giá trị nhỏ nhất"} trước mỗi lần pop.`
        );
    }

    if (topic === "top-k") {
        const values = createQuizArray(random, 9, 60);
        const count = 2 + Math.floor(random() * 4);
        const ordered = [...values].sort((first, second) => second - first);
        const answer = ordered.slice(0, count);
        return makeQuizQuestion(
            topic,
            `Tìm Top ${count} phần tử lớn nhất của ${formatQuizArray(values)} và in theo thứ tự giảm dần.`,
            formatQuizArray(answer),
            [
                formatQuizArray([...answer].reverse()),
                formatQuizArray(ordered.slice(1, count + 1)),
                formatQuizArray(ordered.slice(0, count - 1))
            ],
            `Giữ lại ${count} giá trị lớn nhất rồi sắp xếp giảm dần: ${formatQuizArray(answer)}.`
        );
    }

    if (topic === "segment-tree") {
        const values = createQuizArray(random, 8, 30);
        const left = Math.floor(random() * 5);
        const right = left + 1 + Math.floor(random() * (values.length - left - 1));
        const answer = values.slice(left, right + 1).reduce((sum, value) => sum + value, 0);
        return makeQuizQuestion(
            topic,
            `Segment Tree lưu tổng cho dãy ${formatQuizArray(values)}. Truy vấn đoạn đóng [${left}, ${right}] trả về bao nhiêu?`,
            answer,
            [
                values.slice(left, right).reduce((sum, value) => sum + value, 0),
                values.reduce((sum, value) => sum + value, 0),
                answer + values[left]
            ],
            `Cộng các phần tử từ chỉ số ${left} đến ${right}, gồm cả hai đầu mút: ${answer}.`
        );
    }

    const values = createQuizArray(random, 5, 50);
    const operation = variant % 3;
    const added = 51 + Math.floor(random() * 30);
    const result = operation === 0
        ? [added, ...values]
        : operation === 1
            ? [...values, added]
            : [...values].reverse();
    const operationName = operation === 0 ? `thêm ${added} vào đầu` : operation === 1 ? `thêm ${added} vào cuối` : "đảo ngược";
    return makeQuizQuestion(
        topic,
        `Danh sách liên kết đơn ban đầu là ${formatQuizArray(values)}. Sau khi ${operationName}, thứ tự các giá trị là gì?`,
        formatQuizArray(result),
        [formatQuizArray(values), formatQuizArray([...values].reverse()), formatQuizArray([...values, added])],
        operation === 0
            ? "Nút mới trỏ tới head cũ, sau đó head được cập nhật thành nút mới."
            : operation === 1
                ? "Nối nút mới sau nút cuối hiện tại."
                : "Đảo liên kết next làm thứ tự duyệt danh sách đổi ngược."
    );
}

const quizQuestionBank = Array.from({ length: QUIZ_BANK_SIZE }, (_, index) => createQuizQuestion(index));
const quizQuestionsByTopic = new Map();
quizQuestionBank.forEach((question) => {
    if (!quizQuestionsByTopic.has(question.topic)) quizQuestionsByTopic.set(question.topic, []);
    quizQuestionsByTopic.get(question.topic).push(question);
});
let quizQuestions = [];

function createQuizSession() {
    const topics = shuffleQuizItems([...quizQuestionsByTopic.keys()]).slice(0, QUIZ_QUESTIONS_PER_TEST);
    const questions = topics.map((topic) => {
        const topicQuestions = quizQuestionsByTopic.get(topic);
        return topicQuestions[Math.floor(Math.random() * topicQuestions.length)];
    });
    return shuffleQuizItems(questions).map((question) => {
        const options = shuffleQuizItems(question.options);
        return {
            ...question,
            options,
            answer: options.indexOf(question.options[question.answer])
        };
    });
}

const quizStart = document.querySelector("#quiz-start");
const quizPlayer = document.querySelector(".quiz-player");
const quizContent = document.querySelector("#quiz-content");
const quizResult = document.querySelector("#quiz-result");
const quizQuestion = document.querySelector("#quiz-question");
const quizOptions = document.querySelector("#quiz-options");
const quizFeedback = document.querySelector("#quiz-feedback");
const quizSubmit = document.querySelector("#quiz-submit");
const quizNext = document.querySelector("#quiz-next");
const quizProgressLabel = document.querySelector("#quiz-progress-label");
const quizProgressBar = document.querySelector("#quiz-progress-bar");
const quizScoreLive = document.querySelector("#quiz-score-live");
const quizStorageStatus = document.querySelector("#quiz-storage-status");
const leaderboardList = document.querySelector("#leaderboard-list");
const leaderboardEmpty = document.querySelector("#leaderboard-empty");
let quizIndex = 0;
let correctAnswers = 0;
let selectedAnswer = null;
let answerLocked = false;
let completedQuizResult = null;
let quizResultSaved = false;
const SHARED_API_URL = String(window.AMORY_API_URL || "").replace(/\/$/, "");

async function sharedApi(path, options = {}) {
    if (!SHARED_API_URL) throw new Error("Chưa cấu hình địa chỉ API dùng chung.");
    const response = await fetch(`${SHARED_API_URL}${path}`, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Không kết nối được API.");
    return data;
}

function loadLeaderboard() {
    try {
        const stored = window.localStorage.getItem("amory-dsa-leaderboard-v1");
        if (!stored) return [];
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new Error("Bảng điểm đã lưu không đúng định dạng.");
        return parsed.filter((entry) =>
            entry &&
            typeof entry.name === "string" &&
            Number.isInteger(entry.score) &&
            entry.score >= 0 &&
            entry.score <= 100 &&
            Number.isFinite(entry.completedAt)
        );
    } catch (error) {
        quizStorageStatus.textContent = "Không đọc được bảng điểm đã lưu. Có thể bộ nhớ trình duyệt đang bị chặn.";
        quizStorageStatus.classList.add("is-warning");
        return [];
    }
}

function renderLeaderboard(source = loadLeaderboard()) {
    const entries = source
        .sort((first, second) => second.score - first.score || second.completedAt - first.completedAt)
        .slice(0, 10);
    leaderboardList.replaceChildren();
    leaderboardEmpty.hidden = entries.length > 0;

    entries.forEach((entry, index) => {
        const row = document.createElement("li");
        row.className = "leaderboard-entry";
        const rank = document.createElement("span");
        rank.className = "leaderboard-rank";
        rank.textContent = String(index + 1);
        const name = document.createElement("span");
        name.className = "leaderboard-name";
        name.textContent = typeof entry.name === "string" && entry.name.trim()
            ? entry.name.trim()
            : "Người dùng ẩn danh";
        const score = document.createElement("strong");
        score.className = "leaderboard-score";
        score.textContent = `${entry.score}%`;
        row.append(rank, name, score);
        leaderboardList.append(row);
    });
}

async function saveQuizScore() {
    if (!completedQuizResult || quizResultSaved) return;
    try {
        if (SHARED_API_URL) {
            await sharedApi("/api/leaderboard", { method: "POST", body: JSON.stringify(completedQuizResult) });
            renderLeaderboard(await sharedApi("/api/leaderboard"));
        } else {
            const entries = loadLeaderboard();
            entries.push(completedQuizResult);
            entries.sort((first, second) => second.score - first.score || second.completedAt - first.completedAt);
            window.localStorage.setItem("amory-dsa-leaderboard-v1", JSON.stringify(entries.slice(0, 10)));
            renderLeaderboard();
        }
        quizResultSaved = true;
        quizStorageStatus.textContent = SHARED_API_URL ? "Kết quả đã được lưu vào bảng xếp hạng chung." : "Kết quả đã lưu trên thiết bị này; chưa cấu hình API chung.";
        quizStorageStatus.classList.remove("is-warning");
        const saveButton = quizResult.querySelector("#quiz-save-score");
        saveButton.textContent = "Đã lưu kết quả";
        saveButton.disabled = true;
    } catch (error) {
        quizStorageStatus.textContent = error.message || "Không thể lưu kết quả.";
        quizStorageStatus.classList.add("is-warning");
    }
}

function clearSavedQuizScores() {
    if (!window.confirm("Xóa toàn bộ điểm đã lưu trên thiết bị này?")) return;
    try {
        window.localStorage.removeItem("amory-dsa-leaderboard-v1");
        quizResultSaved = false;
        quizStorageStatus.textContent = "Đã xóa toàn bộ bảng điểm đã lưu trên thiết bị này.";
        quizStorageStatus.classList.remove("is-warning");
        const saveButton = quizResult.querySelector("#quiz-save-score");
        saveButton.textContent = "Lưu kết quả";
        saveButton.disabled = false;
        renderLeaderboard();
    } catch (error) {
        quizStorageStatus.textContent = "Không thể xóa bảng điểm. Hãy kiểm tra quyền lưu trữ của trình duyệt.";
        quizStorageStatus.classList.add("is-warning");
    }
}

function renderQuizQuestion() {
    const item = quizQuestions[quizIndex];
    selectedAnswer = null;
    answerLocked = false;
    quizProgressLabel.textContent = `CÂU ${quizIndex + 1} / ${quizQuestions.length}`;
    quizProgressBar.style.width = `${(quizIndex / quizQuestions.length) * 100}%`;
    quizScoreLive.textContent = `ĐÚNG ${correctAnswers}`;
    quizQuestion.textContent = item.question;
    quizFeedback.textContent = "";
    quizFeedback.className = "quiz-feedback";
    quizOptions.replaceChildren();

    item.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.className = "quiz-option";
        button.type = "button";
        button.dataset.answer = String(index);
        const marker = document.createElement("span");
        marker.className = "option-marker";
        marker.textContent = String.fromCharCode(65 + index);
        const text = document.createElement("span");
        text.textContent = option;
        button.append(marker, text);
        quizOptions.append(button);
    });
    quizSubmit.hidden = false;
    quizSubmit.disabled = true;
    quizNext.hidden = true;
}

quizStart.addEventListener("click", () => {
    quizQuestions = createQuizSession();
    quizIndex = 0;
    correctAnswers = 0;
    completedQuizResult = null;
    quizResultSaved = false;
    quizPlayer.hidden = true;
    quizResult.hidden = true;
    quizContent.hidden = false;
    renderQuizQuestion();
});

quizOptions.addEventListener("click", (event) => {
    if (answerLocked) return;
    const option = event.target.closest(".quiz-option");
    if (!option) return;
    selectedAnswer = Number(option.dataset.answer);
    quizOptions.querySelectorAll(".quiz-option").forEach((button) => {
        button.classList.toggle("is-selected", button === option);
    });
    quizSubmit.disabled = false;
});

quizSubmit.addEventListener("click", () => {
    if (selectedAnswer === null || answerLocked) return;
    answerLocked = true;
    const item = quizQuestions[quizIndex];
    const isCorrect = selectedAnswer === item.answer;
    if (isCorrect) correctAnswers += 1;
    quizScoreLive.textContent = `ĐÚNG ${correctAnswers}`;
    quizProgressBar.style.width = `${((quizIndex + 1) / quizQuestions.length) * 100}%`;
    quizOptions.querySelectorAll(".quiz-option").forEach((button) => {
        const answer = Number(button.dataset.answer);
        button.disabled = true;
        if (answer === item.answer) button.classList.add("is-correct");
        if (answer === selectedAnswer && !isCorrect) button.classList.add("is-wrong");
    });
    quizFeedback.textContent = `${isCorrect ? "Chính xác! " : "Chưa đúng. "}${item.explanation}`;
    quizFeedback.classList.add(isCorrect ? "is-correct" : "is-wrong");
    quizSubmit.hidden = true;
    quizNext.hidden = false;
    quizNext.textContent = quizIndex === quizQuestions.length - 1 ? "Xem kết quả" : "Câu tiếp theo →";
});

quizNext.addEventListener("click", () => {
    if (quizIndex < quizQuestions.length - 1) {
        quizIndex += 1;
        renderQuizQuestion();
        return;
    }

    const nameInput = document.querySelector("#player-name");
    if (usageSession) {
        usageSession.name = nameInput.value.trim().slice(0, 24);
        const currentUsageSession = usageStats?.sessions.find((session) => session.id === usageSession.id);
        if (currentUsageSession) {
            currentUsageSession.name = usageSession.name;
            try {
                window.sessionStorage.setItem(USAGE_SESSION_KEY, JSON.stringify(usageSession));
                saveUsageStats();
            } catch (error) {
                setUsageStorageError();
            }
        }
    }
    completedQuizResult = {
        name: nameInput.value.trim().slice(0, 24) || "Người dùng ẩn danh",
        score: Math.round((correctAnswers / quizQuestions.length) * 100),
        completedAt: Date.now()
    };
    quizResultSaved = false;
    quizContent.hidden = true;
    quizResult.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = `Bạn đạt ${completedQuizResult.score}%`;
    const summary = document.createElement("p");
    summary.textContent = `${completedQuizResult.name}, bạn trả lời đúng ${correctAnswers}/${quizQuestions.length} câu. Chọn lưu kết quả để thêm điểm vào bảng xếp hạng.`;
    const actions = document.createElement("div");
    actions.className = "quiz-result-actions";
    const save = document.createElement("button");
    save.className = "button button-primary";
    save.id = "quiz-save-score";
    save.type = "button";
    save.textContent = "Lưu kết quả";
    save.addEventListener("click", saveQuizScore);
    const clear = document.createElement("button");
    clear.className = "button button-secondary";
    clear.type = "button";
    clear.textContent = "Xóa bảng điểm";
    clear.addEventListener("click", clearSavedQuizScores);
    const restart = document.createElement("button");
    restart.className = "button button-primary";
    restart.type = "button";
    restart.textContent = "Làm lại bài test";
    restart.addEventListener("click", () => {
        quizPlayer.hidden = false;
        quizResult.hidden = true;
    });
    actions.append(save, clear, restart);
    quizResult.append(heading, summary, actions);
    quizResult.hidden = false;
});

const reviewForm = document.querySelector("#review-form");
const reviewStatus = document.querySelector("#review-status");
const reviewList = document.querySelector("#review-list");
const reviewEmpty = document.querySelector("#review-empty");
const reviewAverage = document.querySelector("#review-average");
const reviewSummaryStars = document.querySelector("#review-summary-stars");
const reviewCount = document.querySelector("#review-count");
const REVIEW_STORAGE_KEY = "amory-dsa-reviews-v1";
const MAX_SAVED_REVIEWS = 50;
const REVIEW_EMOTIONS = { love: "😍", happy: "😊", neutral: "😐", sad: "😕", angry: "😞" };
const REVIEW_EMOTION_LABELS = { love: "Rất thích", happy: "Hài lòng", neutral: "Bình thường", sad: "Chưa hài lòng", angry: "Không hài lòng" };

function loadReviews() {
    try {
        const stored = window.localStorage.getItem(REVIEW_STORAGE_KEY);
        if (!stored) return [];
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new Error("Danh sách đánh giá đã lưu không đúng định dạng.");
        return parsed.filter((entry) =>
            entry &&
            typeof entry.name === "string" &&
            Number.isInteger(entry.rating) &&
            entry.rating >= 1 &&
            entry.rating <= 5 &&
            typeof entry.comment === "string" &&
            (entry.emotion == null || Object.hasOwn(REVIEW_EMOTIONS, entry.emotion)) &&
            entry.comment.trim().length > 0 &&
            entry.comment.length <= 500 &&
            entry.name.length <= 24 &&
            typeof entry.createdAt === "number" &&
            Number.isFinite(entry.createdAt) &&
            Number.isFinite(new Date(entry.createdAt).getTime())
        ).sort((first, second) => second.createdAt - first.createdAt).slice(0, MAX_SAVED_REVIEWS);
    } catch (error) {
        reviewStatus.textContent = "Không đọc được đánh giá đã lưu. Có thể bộ nhớ trình duyệt đang bị chặn.";
        reviewStatus.classList.add("is-warning");
        return [];
    }
}

function renderReviews(entries) {
    reviewList.replaceChildren();
    reviewEmpty.hidden = entries.length > 0;

    const average = entries.length
        ? entries.reduce((total, entry) => total + entry.rating, 0) / entries.length
        : 0;
    reviewAverage.textContent = entries.length
        ? average.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
        : "—";
    reviewSummaryStars.textContent = entries.length
        ? "★".repeat(Math.round(average)) + "☆".repeat(5 - Math.round(average))
        : "☆☆☆☆☆";
    reviewCount.textContent = entries.length === 1 ? "1 lượt đánh giá" : `${entries.length} lượt đánh giá`;

    entries.forEach((entry) => {
        const item = document.createElement("li");
        item.className = "review-entry";
        const header = document.createElement("div");
        header.className = "review-entry-head";
        const author = document.createElement("div");
        const name = document.createElement("strong");
        name.className = "review-entry-name";
        name.textContent = entry.name;
        if (entry.emotion && REVIEW_EMOTIONS[entry.emotion]) {
            const emotion = document.createElement("span");
            emotion.className = "review-entry-emotion";
            emotion.textContent = REVIEW_EMOTIONS[entry.emotion];
            emotion.setAttribute("role", "img");
            emotion.setAttribute("aria-label", `Cảm xúc: ${REVIEW_EMOTION_LABELS[entry.emotion]}`);
            name.append(emotion);
        }
        const stars = document.createElement("div");
        stars.className = "review-entry-stars";
        stars.setAttribute("aria-label", `${entry.rating} trên 5 sao`);
        stars.textContent = "★".repeat(entry.rating) + "☆".repeat(5 - entry.rating);
        author.append(name, stars);
        const date = document.createElement("time");
        date.dateTime = new Date(entry.createdAt).toISOString();
        date.textContent = new Intl.DateTimeFormat("vi-VN", {
            year: "numeric",
            month: "short",
            day: "numeric"
        }).format(entry.createdAt);
        header.append(author, date);
        const comment = document.createElement("p");
        comment.className = "review-comment";
        comment.textContent = entry.comment;
        const removeButton = document.createElement("button");
        removeButton.className = "review-delete-button";
        removeButton.type = "button";
        removeButton.textContent = "Xóa bình luận";
        removeButton.setAttribute("aria-label", `Xóa bình luận của ${entry.name}`);
        removeButton.addEventListener("click", async () => {
            if (!window.confirm(`Bạn có chắc muốn xóa bình luận của ${entry.name}?`)) return;
            try {
                if (SHARED_API_URL && entry.id) {
                    const adminToken = window.prompt("Nhập mã quản trị để xóa bình luận:");
                    if (!adminToken) return;
                    await sharedApi(`/api/reviews/${encodeURIComponent(entry.id)}`, {
                        method: "DELETE",
                        headers: { "X-Admin-Token": adminToken }
                    });
                    renderReviews(await sharedApi("/api/reviews"));
                    reviewStatus.textContent = "Bình luận đã được xóa khỏi danh sách chung.";
                    return;
                }
                const savedEntries = loadReviews();
                const entryIndex = savedEntries.findIndex((savedEntry) =>
                    savedEntry.createdAt === entry.createdAt &&
                    savedEntry.name === entry.name &&
                    savedEntry.rating === entry.rating &&
                    savedEntry.comment === entry.comment
                );
                if (entryIndex === -1) return;
                savedEntries.splice(entryIndex, 1);
                window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(savedEntries));
                reviewStatus.textContent = "Bình luận đã được xóa khỏi thiết bị này.";
                reviewStatus.classList.remove("is-warning");
                renderReviews(savedEntries);
            } catch (error) {
                reviewStatus.textContent = "Không thể xóa bình luận. Hãy kiểm tra quyền lưu trữ cục bộ của trình duyệt.";
                reviewStatus.classList.add("is-warning");
            }
        });
        item.append(header, comment, removeButton);
        reviewList.append(item);
    });
}

function syncReviewStars() {
    const selected = reviewForm.querySelector('input[name="rating"]:checked');
    const rating = selected ? Number(selected.value) : 0;
    reviewForm.querySelectorAll(".review-star-option").forEach((option) => {
        const input = option.querySelector('input[name="rating"]');
        option.classList.toggle("is-selected", Number(input.value) <= rating);
    });
}

reviewForm.addEventListener("change", (event) => {
    if (event.target.name === "rating") syncReviewStars();
});

reviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(reviewForm);
    const rating = Number(formData.get("rating"));
    const comment = String(formData.get("comment") || "").trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) {
        reviewStatus.textContent = "Hãy chọn số sao và nhập bình luận trước khi gửi.";
        reviewStatus.classList.add("is-warning");
        return;
    }

    const newEntry = {
        name: String(formData.get("name") || "").trim().slice(0, 24) || "Người dùng ẩn danh",
        rating,
        emotion: Object.hasOwn(REVIEW_EMOTIONS, formData.get("emotion")) ? formData.get("emotion") : null,
        comment: comment.slice(0, 500),
        createdAt: Date.now()
    };
    if (SHARED_API_URL) {
        try {
            await sharedApi("/api/reviews", { method: "POST", body: JSON.stringify(newEntry) });
            reviewStatus.textContent = "Cảm ơn bạn! Bình luận đã được chia sẻ với mọi người.";
            reviewStatus.classList.remove("is-warning");
            reviewForm.reset();
            syncReviewStars();
            renderReviews(await sharedApi("/api/reviews"));
        } catch (error) {
            reviewStatus.textContent = error.message || "Không thể gửi bình luận.";
            reviewStatus.classList.add("is-warning");
        }
        return;
    }
    const entries = loadReviews();
    entries.unshift(newEntry);
    const savedEntries = entries.slice(0, MAX_SAVED_REVIEWS);
    try {
        window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(savedEntries));
        reviewStatus.textContent = "Cảm ơn bạn! Đánh giá đã lưu trên thiết bị này; chưa cấu hình API chung.";
        reviewStatus.classList.remove("is-warning");
        reviewForm.reset();
        syncReviewStars();
        renderReviews(savedEntries);
    } catch (error) {
        reviewStatus.textContent = "Không thể lưu đánh giá. Hãy cho phép lưu trữ cục bộ trong trình duyệt rồi thử lại.";
        reviewStatus.classList.add("is-warning");
    }
});

const USAGE_STATS_KEY = "amory-dsa-usage-v1";
const USAGE_SESSION_KEY = "amory-dsa-usage-session-v1";
const USAGE_SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const USAGE_SESSION_HISTORY_LIMIT = 5000;
const usageVisitCount = document.querySelector("#usage-visit-count");
const usageActiveTime = document.querySelector("#usage-active-time");
const usageReportStatus = document.querySelector("#usage-report-status");
const usageExportButton = document.querySelector("#usage-export-csv");
let usageStats = null;
let usageSession = null;
let usageActiveSince = null;
let usageLastFlushAt = 0;

function createEmptyUsageStats() {
    return { version: 1, totalVisits: 0, totalActiveMs: 0, sessions: [], historyTruncated: false };
}

function loadUsageStats() {
    const stored = window.localStorage.getItem(USAGE_STATS_KEY);
    if (!stored) return createEmptyUsageStats();

    const parsed = JSON.parse(stored);
    if (
        !parsed ||
        parsed.version !== 1 ||
        !Number.isSafeInteger(parsed.totalVisits) ||
        parsed.totalVisits < 0 ||
        !Number.isFinite(parsed.totalActiveMs) ||
        parsed.totalActiveMs < 0 ||
        !Array.isArray(parsed.sessions) ||
        parsed.totalVisits < parsed.sessions.length ||
        typeof parsed.historyTruncated !== "boolean"
    ) {
        throw new Error("Dữ liệu thống kê sử dụng không đúng định dạng.");
    }
    const sessionsAreValid = parsed.sessions.every((session) =>
        session &&
        typeof session.id === "string" &&
        Number.isSafeInteger(session.startedAt) &&
        Number.isSafeInteger(session.lastActiveAt) &&
        Number.isFinite(session.durationMs) &&
        session.durationMs >= 0 &&
        (session.isVisible === undefined || typeof session.isVisible === "boolean")
    );
    if (!sessionsAreValid) throw new Error("Lịch sử phiên thống kê không đúng định dạng.");
    parsed.sessions.forEach((session) => {
        if (session.isVisible === undefined) session.isVisible = false;
    });
    return parsed;
}

function saveUsageStats() {
    window.localStorage.setItem(USAGE_STATS_KEY, JSON.stringify(usageStats));
}

async function syncUsageSession() {
    const apiUrl = String(window.AMORY_API_URL || "").replace(/\/$/, "");
    if (!apiUrl || !usageSession || !usageStats) return;
    const current = usageStats.sessions.find((session) => session.id === usageSession.id);
    if (!current) return;
    try {
        const response = await fetch(`${apiUrl}/api/usage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: current.id,
                name: current.name || document.querySelector("#player-name")?.value.trim().slice(0, 24) || "",
                startedAt: current.startedAt,
                lastActiveAt: current.lastActiveAt,
                durationMs: current.durationMs,
                isVisible: current.isVisible === true
            }),
            keepalive: true
        });
        if (!response.ok) throw new Error("API rejected usage heartbeat");
    } catch (error) {
        // Local tracking continues when the shared API is temporarily unavailable.
    }
}

function formatUsageDuration(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours) return `${hours} giờ ${minutes} phút`;
    if (minutes) return `${minutes} phút ${seconds} giây`;
    return `${seconds} giây`;
}

function renderUsageStats() {
    if (!usageStats || !usageVisitCount || !usageActiveTime) return;
    const activeElapsed = usageActiveSince === null ? 0 : performance.now() - usageActiveSince;
    usageVisitCount.textContent = usageStats.totalVisits.toLocaleString("vi-VN");
    usageActiveTime.textContent = formatUsageDuration(usageStats.totalActiveMs + activeElapsed);
}

function setUsageStorageError() {
    usageActiveSince = null;
    if (usageReportStatus) {
        usageReportStatus.textContent = "Không thể lưu số liệu trong trình duyệt này. Hãy kiểm tra quyền lưu trữ.";
        usageReportStatus.classList.add("is-warning");
    }
    if (usageExportButton) usageExportButton.disabled = true;
}

function createUsageSession(now) {
    usageStats = loadUsageStats();
    usageSession = {
        id: `${now}-${Math.random().toString(36).slice(2)}`,
        name: document.querySelector("#player-name")?.value.trim().slice(0, 24) || "",
        startedAt: now,
        lastActiveAt: now,
        durationMs: 0,
        isVisible: document.visibilityState === "visible"
    };
    usageStats.totalVisits += 1;
    usageStats.sessions.push(usageSession);
    if (usageStats.sessions.length > USAGE_SESSION_HISTORY_LIMIT) {
        usageStats.sessions.shift();
        usageStats.historyTruncated = true;
    }
    window.sessionStorage.setItem(USAGE_SESSION_KEY, JSON.stringify(usageSession));
    saveUsageStats();
    syncUsageSession();
}

function updateUsageSessionVisibility(isVisible) {
    usageStats = loadUsageStats();
    const currentSession = usageStats.sessions.find((session) => session.id === usageSession.id);
    if (!currentSession) throw new Error("Không tìm thấy phiên thống kê hiện tại.");
    currentSession.isVisible = isVisible;
    currentSession.lastActiveAt = Date.now();
    usageSession.isVisible = isVisible;
    usageSession.lastActiveAt = currentSession.lastActiveAt;
    window.sessionStorage.setItem(USAGE_SESSION_KEY, JSON.stringify(usageSession));
    saveUsageStats();
}

function flushUsageTime() {
    if (!usageStats || !usageSession || usageActiveSince === null) return;
    const now = performance.now();
    const elapsed = Math.floor(now - usageActiveSince);
    if (elapsed < 1) return;

    try {
        usageStats = loadUsageStats();
        const currentSession = usageStats.sessions.find((session) => session.id === usageSession.id);
        if (!currentSession) throw new Error("Không tìm thấy phiên thống kê hiện tại.");
        currentSession.durationMs += elapsed;
        currentSession.lastActiveAt = Date.now();
        currentSession.isVisible = document.visibilityState === "visible";
        usageStats.totalActiveMs += elapsed;
        usageSession.lastActiveAt = currentSession.lastActiveAt;
        usageSession.isVisible = currentSession.isVisible;
        window.sessionStorage.setItem(USAGE_SESSION_KEY, JSON.stringify(usageSession));
        saveUsageStats();
        usageActiveSince = now;
        usageLastFlushAt = Date.now();
        renderUsageStats();
    } catch (error) {
        setUsageStorageError();
    }
}

function exportUsageStats() {
    flushUsageTime();
    if (!usageStats || !usageExportButton || usageExportButton.disabled) return;
    try {
        const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
        const rows = [
            ["loai", "so_luot_truy_cap", "bat_dau_utc", "thoi_gian_su_dung_giay"],
            ["tong", usageStats.totalVisits, "", (usageStats.totalActiveMs / 1000).toFixed(1)],
            ...usageStats.sessions.map((session) => [
                "phien",
                "",
                new Date(session.startedAt).toISOString(),
                (session.durationMs / 1000).toFixed(1)
            ])
        ];
        const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `thong-ke-truy-cap-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (usageReportStatus) {
            usageReportStatus.textContent = usageStats.historyTruncated
                ? "Đã tải CSV; báo cáo phiên gồm tối đa 5.000 lượt gần nhất. Số tổng vẫn đầy đủ trên thiết bị này."
                : "Đã tải CSV. Số liệu chỉ thuộc trình duyệt và thiết bị này.";
        }
    } catch (error) {
        if (usageReportStatus) {
            usageReportStatus.textContent = "Không thể tạo báo cáo CSV trong trình duyệt này.";
            usageReportStatus.classList.add("is-warning");
        }
    }
}

try {
    usageStats = loadUsageStats();
    const now = Date.now();
    const storedSession = window.sessionStorage.getItem(USAGE_SESSION_KEY);
    const previousSession = storedSession ? JSON.parse(storedSession) : null;
    const matchingSession = previousSession && usageStats.sessions.find((session) => session.id === previousSession.id);
    if (
        previousSession &&
        matchingSession &&
        now - previousSession.lastActiveAt <= USAGE_SESSION_TIMEOUT_MS
    ) {
        usageSession = matchingSession;
    } else {
        createUsageSession(now);
    }
    updateUsageSessionVisibility(document.visibilityState === "visible");
    if (document.visibilityState === "visible") usageActiveSince = performance.now();
    usageLastFlushAt = now;
    renderUsageStats();
    if (usageExportButton) usageExportButton.addEventListener("click", exportUsageStats);
    window.setInterval(() => {
        if (usageActiveSince !== null && Date.now() - usageLastFlushAt >= 10000) flushUsageTime();
        renderUsageStats();
    }, 1000);
    window.setInterval(syncUsageSession, 30000);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
            flushUsageTime();
            usageActiveSince = null;
            try {
                updateUsageSessionVisibility(false);
                syncUsageSession();
            } catch (error) {
                setUsageStorageError();
            }
            return;
        }
        try {
            if (Date.now() - usageSession.lastActiveAt > USAGE_SESSION_TIMEOUT_MS) createUsageSession(Date.now());
            updateUsageSessionVisibility(true);
            syncUsageSession();
            usageActiveSince = performance.now();
            renderUsageStats();
        } catch (error) {
            setUsageStorageError();
        }
    });
    window.addEventListener("pagehide", () => {
        flushUsageTime();
        usageActiveSince = null;
        try {
            updateUsageSessionVisibility(false);
            syncUsageSession();
        } catch (error) {
            setUsageStorageError();
        }
    });
    window.addEventListener("pageshow", (event) => {
        if (!event.persisted || document.visibilityState !== "visible") return;
        try {
            if (Date.now() - usageSession.lastActiveAt > USAGE_SESSION_TIMEOUT_MS) createUsageSession(Date.now());
            updateUsageSessionVisibility(true);
            usageActiveSince = performance.now();
            usageLastFlushAt = Date.now();
            renderUsageStats();
        } catch (error) {
            setUsageStorageError();
        }
    });
    window.addEventListener("storage", (event) => {
        if (event.key !== USAGE_STATS_KEY) return;
        try {
            usageStats = loadUsageStats();
            renderUsageStats();
        } catch (error) {
            setUsageStorageError();
        }
    });
} catch (error) {
    usageStats = null;
    setUsageStorageError();
}

const shareMenu = document.querySelector("#share-menu");
const shareNativeButton = document.querySelector("#share-native");
const copyShareLinkButton = document.querySelector("#copy-share-link");
const shareStatus = document.querySelector("#share-status");
const shareQrCode = document.querySelector("#share-qr-code");
const shareQrStatus = document.querySelector("#share-qr-status");
const downloadShareQrButton = document.querySelector("#download-share-qr");
let shareQrUrl = "";
let qrCodeLibraryPromise = null;

document.addEventListener("click", (event) => {
    if (shareMenu.open && !shareMenu.contains(event.target)) {
        shareMenu.open = false;
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && shareMenu.open) {
        shareMenu.open = false;
        shareMenu.querySelector("summary").focus();
    }
});

function getShareUrl() {
    const url = new URL(window.location.href);
    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Hãy đăng website lên hosting HTTPS trước khi chia sẻ liên kết.");
    }
    url.hash = "";
    return url.toString();
}

function loadQrCodeLibrary() {
    if (typeof window.QRCode === "function") return Promise.resolve(window.QRCode);
    if (qrCodeLibraryPromise) return qrCodeLibraryPromise;

    qrCodeLibraryPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        script.integrity = "sha512-CNgIRecGo7nphbeZ04Sc13ka07paqdeTu0WR1IM4kNcpmBAUSHSQX0FslNhTDadL4O5SAGapGt4FodqL8My0mA==";
        script.crossOrigin = "anonymous";
        script.addEventListener("load", () => {
            if (typeof window.QRCode !== "function") {
                qrCodeLibraryPromise = null;
                reject(new Error("Thư viện tạo mã QR không khả dụng."));
                return;
            }
            resolve(window.QRCode);
        }, { once: true });
        script.addEventListener("error", () => {
            qrCodeLibraryPromise = null;
            reject(new Error("Không tải được thư viện tạo mã QR. Kiểm tra kết nối Internet rồi thử lại."));
        }, { once: true });
        document.head.append(script);
    });

    return qrCodeLibraryPromise;
}

async function renderShareQrCode() {
    let url;
    try {
        url = getShareUrl();
    } catch (error) {
        shareQrCode.replaceChildren();
        downloadShareQrButton.hidden = true;
        shareQrStatus.textContent = error.message || String(error);
        return;
    }
    if (url === shareQrUrl) return;

    shareQrCode.replaceChildren();
    downloadShareQrButton.hidden = true;
    shareQrUrl = "";
    shareQrStatus.textContent = "Đang tạo mã QR...";
    try {
        const QRCode = await loadQrCodeLibrary();
        new QRCode(shareQrCode, {
            text: url,
            width: 160,
            height: 160,
            colorDark: "#203d31",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
        shareQrUrl = url;
        downloadShareQrButton.hidden = false;
        shareQrStatus.textContent = "Quét mã bằng điện thoại để mở website.";
    } catch (error) {
        shareQrCode.replaceChildren();
        downloadShareQrButton.hidden = true;
        shareQrStatus.textContent = `Không thể tạo mã QR: ${error.message || String(error)}`;
    }
}

downloadShareQrButton.addEventListener("click", () => {
    const canvas = shareQrCode.querySelector("canvas");
    const image = shareQrCode.querySelector("img");
    let imageUrl;
    if (canvas) {
        imageUrl = canvas.toDataURL("image/png");
    } else if (image?.src) {
        imageUrl = image.src;
    } else {
        shareQrStatus.textContent = "Mã QR chưa sẵn sàng để tải.";
        return;
    }

    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = "ma-qr-lien-ket-website.png";
    link.click();
});

function setSharePlatformLinks() {
    let url;
    try {
        url = getShareUrl();
    } catch (error) {
        shareStatus.textContent = error.message || String(error);
        shareNativeButton.hidden = true;
        copyShareLinkButton.disabled = true;
        document.querySelectorAll("[data-share-platform]").forEach((link) => {
            link.removeAttribute("href");
            link.setAttribute("aria-disabled", "true");
        });
        return;
    }

    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(document.title);
    const platformUrls = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
        zalo: `https://zalo.me/share?url=${encodedUrl}`,
        telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
        whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${document.title} ${url}`)}`
    };

    document.querySelectorAll("[data-share-platform]").forEach((link) => {
        link.href = platformUrls[link.dataset.sharePlatform];
        link.removeAttribute("aria-disabled");
    });
    copyShareLinkButton.disabled = false;
    shareNativeButton.hidden = typeof navigator.share !== "function";
}

setSharePlatformLinks();

shareMenu.addEventListener("toggle", () => {
    if (shareMenu.open) renderShareQrCode();
});

shareNativeButton.addEventListener("click", async () => {
    try {
        await navigator.share({
            title: document.title,
            text: "Khám phá thuật toán và cấu trúc dữ liệu qua mô phỏng tương tác.",
            url: getShareUrl()
        });
        shareStatus.textContent = "Đã mở tùy chọn chia sẻ trên thiết bị.";
    } catch (error) {
        if (error.name !== "AbortError") {
            shareStatus.textContent = `Không thể chia sẻ: ${error.message || String(error)}`;
        }
    }
});

copyShareLinkButton.addEventListener("click", async () => {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(getShareUrl());
        } else {
            const temporaryInput = document.createElement("textarea");
            temporaryInput.value = getShareUrl();
            temporaryInput.setAttribute("readonly", "");
            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";
            document.body.append(temporaryInput);
            let copied = false;
            try {
                temporaryInput.select();
                copied = document.execCommand("copy");
            } finally {
                temporaryInput.remove();
            }
            if (!copied) throw new Error("Trình duyệt không cho phép sao chép tự động.");
        }
        shareStatus.textContent = "Đã sao chép liên kết website.";
    } catch (error) {
        shareStatus.textContent = `Không thể sao chép liên kết: ${error.message || String(error)}`;
    }
});

const mainNavItems = [...document.querySelectorAll(".main-nav a[href^='#']")]
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section);
const siteHeader = document.querySelector(".site-header");
let navUpdateFrame = 0;

function updateActiveNavigation() {
    const activeLine = Math.max(siteHeader.offsetHeight + 16, window.innerHeight * 0.3);
    let activeItem = mainNavItems[0];

    for (const item of mainNavItems) {
        if (item.section.getBoundingClientRect().top <= activeLine) activeItem = item;
    }

    for (const item of mainNavItems) {
        if (item === activeItem) {
            item.link.setAttribute("aria-current", "location");
        } else {
            item.link.removeAttribute("aria-current");
        }
    }
}

function scheduleActiveNavigationUpdate() {
    if (navUpdateFrame) return;
    navUpdateFrame = window.requestAnimationFrame(() => {
        navUpdateFrame = 0;
        updateActiveNavigation();
    });
}

window.addEventListener("scroll", scheduleActiveNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveNavigationUpdate);
window.addEventListener("hashchange", scheduleActiveNavigationUpdate);
updateActiveNavigation();

renderLeaderboard();
renderReviews(loadReviews());
if (SHARED_API_URL) {
    Promise.all([sharedApi("/api/leaderboard"), sharedApi("/api/reviews")])
        .then(([scores, reviews]) => {
            renderLeaderboard(scores);
            renderReviews(reviews);
            quizStorageStatus.textContent = "Đang dùng bảng xếp hạng chung.";
            reviewStatus.textContent = "Bình luận được chia sẻ công khai.";
        })
        .catch((error) => {
            quizStorageStatus.textContent = `Không tải được bảng xếp hạng chung: ${error.message}`;
            reviewStatus.textContent = `Không tải được bình luận chung: ${error.message}`;
            quizStorageStatus.classList.add("is-warning");
            reviewStatus.classList.add("is-warning");
        });
}
resetModel();
