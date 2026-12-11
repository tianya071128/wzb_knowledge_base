/*
 * @lc app=leetcode.cn id=3360 lang=java
 * @lcpr version=30204
 *
 * [3360] 移除石头游戏
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean canAliceWin(int n) {
        int p = 1;

        for (int i = 10; i >= 0; i--) {
            if (n < i)
                break;

            p *= -1;

            n -= i;
        }

        return p == 1 ? false : true;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 12\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 1\n
 * // @lcpr case=end
 * 
 */
