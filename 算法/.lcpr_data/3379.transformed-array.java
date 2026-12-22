/*
 * @lc app=leetcode.cn id=3379 lang=java
 * @lcpr version=30204
 *
 * [3379] 转换数组
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int[] constructTransformedArray(int[] nums) {
        int len = nums.length;
        int[] ans = new int[len];

        for (int i = 0; i < len; i++) {
            int n = nums[i] % len;

            ans[i] = nums[(n < 0 ? i + n + len : i + n) % len];
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [3,-2,1,1]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [-1,4,-1]\n
 * // @lcpr case=end
 * 
 */
