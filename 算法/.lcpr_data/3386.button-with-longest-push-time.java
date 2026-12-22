/*
 * @lc app=leetcode.cn id=3386 lang=java
 * @lcpr version=30204
 *
 * [3386] 按下时间最长的按钮
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int buttonWithLongestTime(int[][] events) {
        int ans = events[0][0],
                time = events[0][1];

        for (int i = 1; i < events.length; i++) {
            int cur = events[i][1] - events[i - 1][1];
            if (cur > time) {
                ans = events[i][0];
                time = cur;
            } else if (cur == time) {
                ans = Math.min(events[i][0], ans);
            }
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [[1,2],[2,5],[3,9],[1,15]]\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [[10,5],[1,7]]\n
 * // @lcpr case=end
 * 
 */
