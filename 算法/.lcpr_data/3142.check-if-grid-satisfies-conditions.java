/*
 * @lc app=leetcode.cn id=3142 lang=java
 * @lcpr version=30204
 *
 * [3142] 判断矩阵是否满足条件
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean satisfiesConditions(int[][] grid) {
        // 同行旁边不相同，同列相同

        int m = grid.length, n = grid[0].length;

        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (i == 0) {
                    if (j != n - 1 && grid[i][j] == grid[i][j + 1])
                        return false;
                } else {
                    if (grid[i][j] != grid[i - 1][j])
                        return false;
                }
            }
        }

        return true;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [[1,0,2],[1,0,2]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [[1,1,1],[0,0,0]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [[1],[2],[3]]\n
 * // @lcpr case=end
 * 
 */
