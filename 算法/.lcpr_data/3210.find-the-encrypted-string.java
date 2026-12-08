/*
 * @lc app=leetcode.cn id=3210 lang=java
 * @lcpr version=30204
 *
 * [3210] 找出加密后的字符串
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public String getEncryptedString(String s, int k) {
        char[] origin = s.toCharArray();
        StringBuilder b = new StringBuilder();

        for (int i = 0; i < origin.length; i++) {
            b.append(origin[(i + k) % origin.length]);
        }

        return b.toString();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "dart"\n3\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "aaa"\n1\n
 * // @lcpr case=end
 * 
 */
