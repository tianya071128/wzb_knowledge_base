/*
 * @lc app=leetcode.cn id=3146 lang=java
 * @lcpr version=30204
 *
 * [3146] 两个字符串的排列差
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

class Solution {
    public int findPermutationDifference(String s, String t) {
        int ans = 0;
        Map<Character, Integer> hash = IntStream.range(0, s.length()).boxed()
                .collect(Collectors.toMap((i) -> t.charAt(i), (i) -> i));

        for (int i = 0; i < s.length(); i++) {
            ans += Math.abs(i - hash.get(s.charAt(i)));
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // "abc"\n"bac"\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // "abcde"\n"edbac"\n
 * // @lcpr case=end
 * 
 */
