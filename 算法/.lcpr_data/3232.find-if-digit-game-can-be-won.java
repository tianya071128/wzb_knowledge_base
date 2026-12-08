/*
 * @lc app=leetcode.cn id=3232 lang=java
 * @lcpr version=30204
 *
 * [3232] 判断是否可以赢得数字游戏
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public boolean canAliceWin(int[] nums) {
        int sum1 = 0, sum2 = 0;

        for (int n : nums) {
            if (n < 10) {
                sum1 += n;
            } else {
                sum2 += n;
            }
        }

        return sum1 != sum2;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,2,3,4,10]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2,3,4,5,14]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [5,5,5,25]\n
 * // @lcpr case=end
 * 
 */
