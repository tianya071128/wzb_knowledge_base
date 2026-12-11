/*
 * @lc app=leetcode.cn id=3289 lang=java
 * @lcpr version=30204
 *
 * [3289] 数字小镇中的捣蛋鬼
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int[] getSneakyNumbers(int[] nums) {
        int[] ans = new int[2];
        int p = 0;
        int[] arr = new int[nums.length - 2];

        for (int i = 0; i < nums.length; i++) {
            if (++arr[nums[i]] == 2) {
                ans[p] = nums[i];
                if (++p > 1) {
                    return ans;
                }
            }
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [0,1,1,0]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [0,3,2,1,3,2]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [7,1,5,4,3,4,6,0,9,5,8,2]\n
 * // @lcpr case=end
 * 
 */
