/*
 * @lc app=leetcode.cn id=3190 lang=java
 * @lcpr version=30204
 *
 * [3190] 使所有元素都可以被 3 整除的最少操作数
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;

class Solution {
    public int minimumOperations(int[] nums) {
        return Arrays.stream(nums).reduce(0, (total, n) -> total + Math.min(n % 3, 1));
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,2,3,4]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [3,6,9]\n
 * // @lcpr case=end
 * 
 */
