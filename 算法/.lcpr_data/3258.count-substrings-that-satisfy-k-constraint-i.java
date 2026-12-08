/*
 * @lc app=leetcode.cn id=3258 lang=java
 * @lcpr version=30204
 *
 * [3258] 统计满足 K 约束的子字符串数量 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int countKConstraintSubstrings(String s, int k) {
        int ans = 0, zero = 0, one = 0, l = 0;

        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '0') {
                zero++;
            } else {
                one++;
            }

            // 收缩左窗口
            while (zero > k && one > k) {
                if (s.charAt(l) == '0') {
                    zero--;
                } else {
                    one--;
                }

                l++;
            }

            ans += (i - l + 1);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "10101"\n1\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "1010101"\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "11111"\n1\n
 * // @lcpr case=end
 * 
 */
