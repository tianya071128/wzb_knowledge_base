/*
 * @lc app=leetcode.cn id=3151 lang=java
 * @lcpr version=30204
 *
 * [3151] 特殊数组 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean isArraySpecial(int[] nums) {

        for (int i = 0; i < nums.length - 1; i++) {
            if (nums[i] % 2 == nums[i + 1] % 2)
                return false;
        }

        return true;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [2,1,4]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [4,3,1,6]\n
 * // @lcpr case=end
 * 
 */
