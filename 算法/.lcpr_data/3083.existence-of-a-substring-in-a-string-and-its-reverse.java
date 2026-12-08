/*
 * @lc app=leetcode.cn id=3083 lang=java
 * @lcpr version=30204
 *
 * [3083] 字符串及其反转中是否存在同一子字符串
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean isSubstringPresent(String s) {
        for (int i = 1; i < s.length(); i++) {
            if (s.contains(String.valueOf(s.charAt(i)) + String.valueOf(s.charAt(i - 1))))
                return true;
        }

        return false;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "leetcode"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abcba"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abcd"\n
 * // @lcpr case=end
 * 
 */
