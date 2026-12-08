/*
 * @lc app=leetcode.cn id=3079 lang=java
 * @lcpr version=30204
 *
 * [3079] 求出加密整数的和
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;
import java.util.stream.IntStream;

class Solution {
    public int sumOfEncryptedInt(int[] nums) {
        return Arrays.stream(nums).map(this::encrypt).sum();
    }

    public int encrypt(int n) {
        int max = Integer.toString(n).chars().max().getAsInt() - '0';
        int ans = 0;

        for (int i = 0; i <= Math.log10(n); i++) {
            ans = ans * 10 + max;
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,2,3]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [10,21,31]\n
 * // @lcpr case=end
 * 
 */
