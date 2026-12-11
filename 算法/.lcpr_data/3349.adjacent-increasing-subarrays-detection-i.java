/*
 * @lc app=leetcode.cn id=3349 lang=java
 * @lcpr version=30204
 *
 * [3349] 检测相邻递增子数组 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Solution {
    public boolean hasIncreasingSubarrays(List<Integer> nums, int k) {
        Set<Integer> hash = new HashSet<>();
        int l = 0;

        for (int i = 0; i < nums.size(); i++) {
            // 移动左指针

            // 是否重置左指针
            if (i > 0 && nums.get(i) <= nums.get(i - 1)) {
                l = i;
            } else if (i - l + 1 > k) {
                l = i - k + 1;
            }

            // 是否满足条件
            if (i - l + 1 == k) {
                hash.add(i);
                if (hash.contains(l - 1))
                    return true;
            }
        }

        return false;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [2,5,7,8,9,2,3,4,3,1]\n3\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2,3,4,4,4,4,5,6,7]\n5\n
 * // @lcpr case=end
 * 
 */
