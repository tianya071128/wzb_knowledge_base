/*
 * @lc app=leetcode.cn id=3304 lang=java
 * @lcpr version=30204
 *
 * [3304] 找出第 K 个字符 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start

import java.util.List;

class Solution {
    public char kthCharacter(int k) {
        if (k == 1)
            return 'a';

        List<Integer> list = new ArrayList<>();

        list.add(0);

        while (true) {
            int len = list.size();
            for (int i = 0; i < len; i++) {
                list.add((list.get(i) + 1) % 26);

                if (list.size() == k)
                    return (char) (list.getLast().intValue() + 'a');
            }
        }
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // 5\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // 10\n
 * // @lcpr case=end
 * 
 */
