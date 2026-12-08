/*
 * @lc app=leetcode.cn id=3136 lang=java
 * @lcpr version=30204
 *
 * [3136] 有效单词
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.HashSet;
import java.util.Set;

class Solution {
    public boolean isValid(String word) {
        if (word.length() < 3)
            return false;

        word = word.toLowerCase();

        boolean yuan = false, fu = false;
        Set<Character> hash = new HashSet<>();
        hash.add('a');
        hash.add('e');
        hash.add('i');
        hash.add('o');
        hash.add('u');

        for (int i = 0; i < word.length(); i++) {
            if (hash.contains(word.charAt(i))) {
                yuan = true;
            } else if (Character.isLetter(word.charAt(i))) {
                fu = true;
            } else if (!Character.isDigit(word.charAt(i)))
                return false;
        }

        return yuan && fu;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "234Adas"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "b3"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "a3$e"\n
 * // @lcpr case=end
 * 
 */
