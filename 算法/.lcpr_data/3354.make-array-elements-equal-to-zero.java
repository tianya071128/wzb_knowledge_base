/*
 * @lc app=leetcode.cn id=3354 lang=java
 * @lcpr version=30204
 *
 * [3354] 使数组元素等于零
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;

class Solution {
    public int countValidSelections(int[] nums) {
        int total = Arrays.stream(nums).sum();
        int prev = 0;
        int ans = 0;
        for (int i = 0; i < nums.length; i++) {
            prev += nums[i];
            if (nums[i] == 0) {
                if (Math.abs(total - prev * 2) == 1) {
                    ans += 1;
                } else if (total - prev * 2 == 0) {
                    ans += 2;
                }
            }

        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,0,2,0,3]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [2,3,4,0,4,1,0]\n
 * // @lcpr case=end
 * 
 */
