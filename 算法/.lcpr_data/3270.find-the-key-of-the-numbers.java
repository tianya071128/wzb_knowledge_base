/*
 * @lc app=leetcode.cn id=3270 lang=java
 * @lcpr version=30204
 *
 * [3270] 求出数字答案
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int generateKey(int num1, int num2, int num3) {
        int ans = 0;
        int base = 1;

        while (num1 > 0 && num2 > 0 && num3 > 0) {
            ans = ans + base * Math.min(num1 % 10, Math.min(num2 % 10, num3 % 10));
            num1 /= 10;
            num2 /= 10;
            num3 /= 10;
            base *= 10;
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 1\n10\n1000\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 987\n879\n798\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 1\n2\n3\n
 * // @lcpr case=end
 * 
 */
