/*
 * @lc app=leetcode.cn id=3200 lang=java
 * @lcpr version=30204
 *
 * [3200] 三角形的最大高度
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int maxHeightOfTriangle(int red, int blue) {
        int n1 = 0, n2 = 0, ans = 0;

        while (Math.max(n1, n2) <= Math.max(red, blue) && Math.min(n1, n2) <= Math.min(red, blue)) {
            ans++;

            if (n1 <= n2) {
                n1 += ans;
            } else {
                n2 += ans;
            }
        }

        return ans - 1;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 2\n4\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 2\n1\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 1\n1\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 10\n1\n
 * // @lcpr case=end
 * 
 */
