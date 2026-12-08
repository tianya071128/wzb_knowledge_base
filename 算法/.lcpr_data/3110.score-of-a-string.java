/*
 * @lc app=leetcode.cn id=3110 lang=java
 * @lcpr version=30204
 *
 * [3110] 字符串的分数
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int scoreOfString(String s) {
        int ans = 0;

        for (int i = 0; i < s.length() - 1; i++) {
            ans += Math.abs(s.charAt(i) - s.charAt(i + 1));
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "hello"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "zaz"\n
 * // @lcpr case=end
 * 
 */
