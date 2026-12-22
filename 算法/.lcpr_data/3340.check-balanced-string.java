/*
 * @lc app=leetcode.cn id=3340 lang=java
 * @lcpr version=30204
 *
 * [3340] 检查平衡字符串
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean isBalanced(String num) {
        int diff = 0;

        for (int i = 0; i < num.length(); i += 2) {
            diff += (num.charAt(i) - (i + 1 < num.length() ? num.charAt(i + 1) : '0'));
        }

        return diff == 0;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "1234"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "24123"\n
 * // @lcpr case=end
 * 
 */
