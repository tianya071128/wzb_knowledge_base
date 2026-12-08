/*
 * @lc app=leetcode.cn id=3194 lang=java
 * @lcpr version=30204
 *
 * [3194] 最小元素和最大元素的最小平均值
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;

class Solution {
    public double minimumAverage(int[] nums) {
        double ans = Double.MAX_VALUE;

        Arrays.sort(nums);

        for (int i = 0; i < nums.length / 2; i++) {
            ans = Math.min(ans, (double) (nums[i] + nums[nums.length - 1 - i]) / 2);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [7,8,3,4,15,13,4,1]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,9,8,3,10,5]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2,3,7,8,9]\n
 * // @lcpr case=end
 * 
 */
