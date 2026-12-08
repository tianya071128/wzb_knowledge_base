/*
 * @lc app=leetcode.cn id=3184 lang=java
 * @lcpr version=30204
 *
 * [3184] 构成整天的下标对数目 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.HashMap;
import java.util.Map;

class Solution {
    public int countCompleteDayPairs(int[] hours) {
        int ans = 0;
        Map<Integer, Integer> hash = new HashMap<>();

        for (int hour : hours) {
            int n = hour % 24;
            ans += hash.getOrDefault(n == 0 ? 0 : 24 - n, 0);

            hash.put(n, hash.getOrDefault(n, 0) + 1);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [12,12,30,24,24]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [72,48,24,3]\n
 * // @lcpr case=end
 * 
 */
