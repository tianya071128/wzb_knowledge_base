/*
 * @lc app=leetcode.cn id=3174 lang=java
 * @lcpr version=30204
 *
 * [3174] 清除数字
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public String clearDigits(String s) {
        StringBuilder b = new StringBuilder();

        for (char n : s.toCharArray()) {
            if (Character.isDigit(n)) {
                if (!b.isEmpty())
                    b.deleteCharAt(b.length() - 1);
            } else {
                b.append(n);
            }
        }

        return b.toString();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "abc"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "cb34"\n
 * // @lcpr case=end
 * 
 */
