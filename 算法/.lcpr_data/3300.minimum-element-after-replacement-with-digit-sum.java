/*
 * @lc app=leetcode.cn id=3300 lang=java
 * @lcpr version=30204
 *
 * [3300] 替换为数位和以后的最小元素
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int minElement(int[] nums) {
        int ans = Integer.MAX_VALUE;

        for (int num : nums) {
            int sum = 0;
            while (num > 0) {
                sum += num % 10;
                num /= 10;
            }

            ans = Math.min(sum, ans);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [10,12,13,14]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2,3,4]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [999,19,199]\n
 * // @lcpr case=end
 * 
 */
