/*
 * @lc app=leetcode.cn id=3131 lang=java
 * @lcpr version=30204
 *
 * [3131] 找出与数组相加的整数 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;

class Solution {
    public int addedInteger(int[] nums1, int[] nums2) {
        return Arrays.stream(nums2).min().getAsInt() - Arrays.stream(nums1).min().getAsInt();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [2,6,4]\n[9,7,5]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [10]\n[5]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,1,1,1]\n[1,1,1,1]\n
 * // @lcpr case=end
 * 
 */
