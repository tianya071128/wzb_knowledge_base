/*
 * @lc app=leetcode.cn id=3222 lang=java
 * @lcpr version=30204
 *
 * [3222] 求出硬币游戏的赢家
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public String winningPlayer(int x, int y) {
        int n = 0;

        while (x >= 1 && y >= 4) {
            n++;
            x -= 1;
            y -= 4;
        }

        return n % 2 == 0 ? "Bob" : "Alice";
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 2\n7\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 4\n11\n
 * // @lcpr case=end
 * 
 */
