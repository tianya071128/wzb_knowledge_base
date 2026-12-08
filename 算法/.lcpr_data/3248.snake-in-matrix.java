/*
 * @lc app=leetcode.cn id=3248 lang=java
 * @lcpr version=30204
 *
 * [3248] 矩阵中的蛇
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int finalPositionOfSnake(int n, List<String> commands) {
        int ans = 0;

        for (String command : commands) {
            ans = switch (command) {
                case "UP" -> ans - n;
                case "RIGHT" -> ans + 1;
                case "DOWN" -> ans + n;
                case "LEFT" -> ans - 1;
                default -> 0;
            };
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 2\n["RIGHT","DOWN"]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 3\n["DOWN","RIGHT","UP"]\n
 * // @lcpr case=end
 * 
 */
