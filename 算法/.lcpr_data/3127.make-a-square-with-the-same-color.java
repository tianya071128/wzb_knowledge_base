/*
 * @lc app=leetcode.cn id=3127 lang=java
 * @lcpr version=30204
 *
 * [3127] 构造相同颜色的正方形
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean canMakeSquare(char[][] grid) {
        for (int i = 0; i < grid.length - 1; i++) {
            for (int j = 0; j < grid[i].length - 1; j++) {
                int count = (grid[i][j] == 'W' ? 0 : 1)
                        + (grid[i + 1][j] == 'W' ? 0 : 1)
                        + (grid[i][j + 1] == 'W' ? 0 : 1)
                        + (grid[i + 1][j + 1] == 'W' ? 0 : 1);

                if (count != 2)
                    return true;
            }
        }

        return false;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [["B","W","B"],["B","W","W"],["B","W","B"]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [["B","W","B"],["W","B","W"],["B","W","B"]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [["B","W","B"],["B","W","W"],["B","W","W"]]\n
 * // @lcpr case=end
 * 
 */
