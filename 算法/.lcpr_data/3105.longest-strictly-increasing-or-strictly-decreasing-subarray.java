/*
 * @lc app=leetcode.cn id=3105 lang=java
 * @lcpr version=30204
 *
 * [3105] 最长的严格递增或递减子数组
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int longestMonotonicSubarray(int[] nums) {
        int ans = 0;

        // 严格递增：找最长
        int l = 0, r = 0;
        while (l < nums.length) {
            r = l + 1;
            // 右边扩张
            while (r < nums.length && nums[r] > nums[r - 1]) {
                r++;
            }

            ans = Math.max(ans, r - l);

            l = r;
        }

        // 严格递减：找最长
        l = 0;
        r = 0;
        while (l < nums.length) {
            r = l + 1;
            // 右边扩张
            while (r < nums.length && nums[r] < nums[r - 1]) {
                r++;
            }

            ans = Math.max(ans, r - l);

            l = r;
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,4,3,3,2]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [3,3,3,3]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [3,2,1]\n
 * // @lcpr case=end
 * 
 */
