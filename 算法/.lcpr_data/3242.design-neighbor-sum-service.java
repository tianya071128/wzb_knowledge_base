/*
 * @lc app=leetcode.cn id=3242 lang=java
 * @lcpr version=30204
 *
 * [3242] 设计相邻元素求和服务
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class NeighborSum {
    private int[][] cache;

    private int getValue(int i, int j, int[][] grid) {
        int n = grid.length;
        if (i < 0 || i >= n || j < 0 || j >= n)
            return 0;

        return grid[i][j];
    }

    public NeighborSum(int[][] grid) {
        int n = grid.length;
        int[][] ans = new int[n * n][2];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                ans[grid[i][j]][0] = getValue(i, j + 1, grid) +
                        getValue(i, j - 1, grid) +
                        getValue(i + 1, j, grid) +
                        getValue(i - 1, j, grid);
                ans[grid[i][j]][1] = getValue(i - 1, j - 1, grid) +
                        getValue(i - 1, j + 1, grid) +
                        getValue(i + 1, j - 1, grid) +
                        getValue(i + 1, j + 1, grid);
            }
        }

        this.cache = ans;
    }

    public int adjacentSum(int value) {
        return cache[value][0];
    }

    public int diagonalSum(int value) {
        return cache[value][1];
    }
}

/**
 * Your NeighborSum object will be instantiated and called as such:
 * NeighborSum obj = new NeighborSum(grid);
 * int param_1 = obj.adjacentSum(value);
 * int param_2 = obj.diagonalSum(value);
 */
// @lc code=end

/*
 * // @lcpr case=start
 * // ["neighborSum", "adjacentSum", "adjacentSum", "diagonalSum",
 * "diagonalSum"][[[[0, 1, 2], [3, 4, 5], [6, 7, 8]]], [1], [4], [4], [8]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // ["neighborSum", "adjacentSum", "diagonalSum"][[[[1, 2, 0, 3], [4, 7, 15,
 * 6], [8, 9, 10, 11], [12, 13, 14, 5]]], [15], [9]]\n
 * // @lcpr case=end
 * 
 */
