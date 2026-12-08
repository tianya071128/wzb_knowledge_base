/*
 * @lc app=leetcode.cn id=3216 lang=java
 * @lcpr version=30204
 *
 * [3216] 交换后字典序最小的字符串
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public String getSmallestString(String s) {
        char[] l = s.toCharArray();

        for (int i = 0; i < l.length - 1; i++) {
            if (l[i] > l[i + 1] && ((l[i] - '0') % 2) == ((l[i + 1] - '0') % 2)) {
                char temp = l[i];
                l[i] = l[i + 1];
                l[i + 1] = temp;
                break;
            }
        }

        return String.valueOf(l);
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "45320"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "001"\n
 * // @lcpr case=end
 * 
 */
