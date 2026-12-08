/*
 * @lc app=leetcode.cn id=3114 lang=java
 * @lcpr version=30204
 *
 * [3114] 替换字符可以得到的最晚时间
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public String findLatestTime(String s) {
        StringBuilder ans = new StringBuilder();

        // 处理第一位
        if (s.charAt(0) == '?') {
            // 需要根据第二位才能作为决策
            if (s.charAt(1) != '?' && s.charAt(1) > '1') {
                ans.append('0');
            } else {
                ans.append('1');
            }
        } else {
            ans.append(s.charAt(0));
        }

        // 处理第二位
        if (s.charAt(1) == '?') {
            if (ans.charAt(0) == '1') {
                ans.append('1');
            } else {
                ans.append('9');
            }
        } else {
            ans.append(s.charAt(1));
        }

        ans.append(':');

        // 处理第三位
        if (s.charAt(3) == '?') {
            ans.append('5');
        } else {
            ans.append(s.charAt(3));
        }

        // 处理第三位
        if (s.charAt(4) == '?') {
            ans.append('9');
        } else {
            ans.append(s.charAt(4));
        }

        return ans.toString();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "1?:?4"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "0?:5?"\n
 * // @lcpr case=end
 * 
 */
