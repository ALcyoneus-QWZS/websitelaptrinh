#include <cstdio>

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

    std::printf("{\"path\":[");
    for (int index = path_count - 1; index >= 0; --index) {
        std::printf("%s[%d,%d]", index == path_count - 1 ? "" : ",",
            path_rows[index], path_columns[index]);
    }
    std::printf("],\"explored\":[");
    for (int index = 0; index < explored_count; ++index) {
        std::printf("%s[%d,%d]", index == 0 ? "" : ",",
            explored_rows[index], explored_columns[index]);
    }
    std::printf("]}\n");
    return 0;
}
