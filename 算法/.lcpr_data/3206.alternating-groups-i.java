/*
 * @lc app=leetcode.cn id=3206 lang=java
 * @lcpr version=30204
 *
 * [3206] 交替组 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int numberOfAlternatingGroups(int[] colors) {
        int ans = 0;

        for (int i = 0; i < colors.length; i++) {
            if (colors[i] != colors[(i + 1) % colors.length] &&
                    colors[(i + 1) % colors.length] != colors[(i + 2)
                            % colors.length])
                ans++;
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,1,1]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [0,1,0,0,1]\n
 * // @lcpr case=end
 * 
 */
