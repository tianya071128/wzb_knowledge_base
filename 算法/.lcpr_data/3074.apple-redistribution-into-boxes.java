/*
 * @lc app=leetcode.cn id=3074 lang=java
 * @lcpr version=30204
 *
 * [3074] 重新分装苹果
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Arrays;

class Solution {
    public int minimumBoxes(int[] apple, int[] capacity) {
        int total = Arrays.stream(apple).sum();

        Arrays.sort(capacity);

        for (int i = capacity.length - 1; i >= 0; i--) {
            total -= capacity[i];

            if (total <= 0)
                return capacity.length - i;
        }

        return -1;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,3,2]\n[4,3,1,5,2]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [5,5,5]\n[2,4,2,7]\n
 * // @lcpr case=end
 * 
 */
