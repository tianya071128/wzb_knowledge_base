/*
 * @lc app=leetcode.cn id=3375 lang=java
 * @lcpr version=30204
 *
 * [3375] 使数组的值全部为 K 的最少操作次数
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.HashSet;
import java.util.Set;

class Solution {
    public int minOperations(int[] nums, int k) {
        Set<Integer> hash = new HashSet<>();

        for (int n : nums) {
            if (n < k)
                return -1;

            if (n > k)
                hash.add(n);
        }

        return hash.size();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [5,2,5,4,5]\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [2,1,2]\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [9,7,5,3]\n1\n
 * // @lcpr case=end
 * 
 */
