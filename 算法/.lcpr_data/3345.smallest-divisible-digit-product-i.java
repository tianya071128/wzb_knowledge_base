/*
 * @lc app=leetcode.cn id=3345 lang=java
 * @lcpr version=30204
 *
 * [3345] 最小可整除数位乘积 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int smallestNumber(int n, int t) {
        while (true) {
            int s = 1,
                    c = n;

            while (c > 0) {
                s *= c % 10;

                c /= 10;
            }

            if (s % t == 0)
                return n;

            n++;
        }
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 10\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 15\n3\n
 * // @lcpr case=end
 * 
 */
