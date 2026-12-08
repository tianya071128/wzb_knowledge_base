/*
 * @lc app=leetcode.cn id=3264 lang=java
 * @lcpr version=30204
 *
 * [3264] K 次乘运算后的最终数组 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int[] getFinalState(int[] nums, int k, int multiplier) {
        for (int i = 1; i <= k; i++) {
            int minIndex = 0;
            for (int j = 1; j < nums.length; j++) {
                if (nums[j] < nums[minIndex])
                    minIndex = j;
            }

            nums[minIndex] *= multiplier;
        }

        return nums;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [2,1,3,5,6]\n5\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2]\n3\n4\n
 * // @lcpr case=end
 * 
 */
