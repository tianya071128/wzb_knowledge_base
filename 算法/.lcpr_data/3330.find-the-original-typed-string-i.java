/*
 * @lc app=leetcode.cn id=3330 lang=java
 * @lcpr version=30204
 *
 * [3330] 找到初始输入字符串 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int possibleStringCount(String word) {
        int ans = 1;

        for (int i = 1; i < word.length(); i++) {
            if (word.charAt(i) == word.charAt(i - 1))
                ans++;
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "abbcccc"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abcd"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "aaaa"\n
 * // @lcpr case=end
 * 
 */
