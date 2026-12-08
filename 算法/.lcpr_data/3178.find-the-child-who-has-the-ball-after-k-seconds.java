/*
 * @lc app=leetcode.cn id=3178 lang=java
 * @lcpr version=30204
 *
 * [3178] 找出 K 秒后拿着球的孩子
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int numberOfChild(int n, int k) {
        int ans = 0,
                p = 1;

        for (int i = 1; i <= k; i++) {
            ans += p;

            if (ans == 0 && p == -1) {
                p = 1;
            } else if (ans == n - 1 && p == 1) {
                p = -1;
            }
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 3\n5\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 5\n6\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 4\n2\n
 * // @lcpr case=end
 * 
 */
