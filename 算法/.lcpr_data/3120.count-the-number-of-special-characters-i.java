/*
 * @lc app=leetcode.cn id=3120 lang=java
 * @lcpr version=30204
 *
 * [3120] 统计特殊字母的数量 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.HashSet;
import java.util.Set;

class Solution {
    public int numberOfSpecialChars(String word) {
        Set<Character> hash = new HashSet<>(),
                ans = new HashSet<>();

        for (int i = 0; i < word.length(); i++) {
            if (Character.isUpperCase(word.charAt(i))) {
                if (hash.contains(Character.toLowerCase(word.charAt(i)))) {
                    ans.add(Character.toLowerCase(word.charAt(i)));
                }
            } else {
                if (hash.contains(Character.toUpperCase(word.charAt(i)))) {
                    ans.add(Character.toLowerCase(word.charAt(i)));
                }
            }

            hash.add(word.charAt(i));
        }

        return ans.size();
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "aaAbcBC"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abc"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abBCab"\n
 * // @lcpr case=end
 * 
 */
