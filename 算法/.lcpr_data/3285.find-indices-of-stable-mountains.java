/*
 * @lc app=leetcode.cn id=3285 lang=java
 * @lcpr version=30204
 *
 * [3285] 找到稳定山的下标
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.ArrayList;
import java.util.List;

class Solution {
    public List<Integer> stableMountains(int[] height, int threshold) {
        List<Integer> ans = new ArrayList<>();

        for (int i = 0; i < height.length - 1; i++) {
            if (height[i] > threshold)
                ans.add(i + 1);
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,2,3,4,5]\n2\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [10,1,10,1,10]\n3\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [10,1,10,1,10]\n10\n
 * // @lcpr case=end
 * 
 */
