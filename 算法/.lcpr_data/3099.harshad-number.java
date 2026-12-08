/*
 * @lc app=leetcode.cn id=3099 lang=java
 * @lcpr version=30204
 *
 * [3099] 哈沙德数
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int sumOfTheDigitsOfHarshadNumber(int x) {
        int sum = Integer.toString(x).chars().map(n -> n - '0').sum();

        if (x % sum == 0)
            return sum;

        return -1;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 18\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 23\n
 * // @lcpr case=end
 * 
 */
