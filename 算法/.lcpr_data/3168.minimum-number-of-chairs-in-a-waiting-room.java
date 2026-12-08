/*
 * @lc app=leetcode.cn id=3168 lang=java
 * @lcpr version=30204
 *
 * [3168] 候诊室中的最少椅子数
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int minimumChairs(String s) {
        int ans = 0,
                cur = 0;

        for (char c : s.toCharArray()) {
            if (c == 'E') {
                cur++;
            } else {
                cur--;
            }

            ans = Math.max(ans, cur);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "EEEEEEE"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "ELELEEL"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "ELEELEELLL"\n
 * // @lcpr case=end
 * 
 */
