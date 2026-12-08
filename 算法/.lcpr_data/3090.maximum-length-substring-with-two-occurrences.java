/*
 * @lc app=leetcode.cn id=3090 lang=java
 * @lcpr version=30204
 *
 * [3090] 每个字符最多出现两次的最长子字符串
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int maximumLengthSubstring(String s) {
        int[] conuts = new int[26];
        int l = 0, ans = 0;

        for (int i = 0; i < s.length(); i++) {
            conuts[s.charAt(i) - 'a']++;

            while (conuts[s.charAt(i) - 'a'] > 2) {
                conuts[s.charAt(l) - 'a']--;
                l++;
            }

            ans = Math.max(ans, i - l + 1);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "bcbbbcba"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "aaaa"\n
 * // @lcpr case=end
 * 
 */
