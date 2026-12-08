/*
 * @lc app=leetcode.cn id=3162 lang=java
 * @lcpr version=30204
 *
 * [3162] 优质数对的总数 I
 */

// @lcpr-template-start

// @lcpr-template-end
// @lc code=start
class Solution {
    public int numberOfPairs(int[] nums1, int[] nums2, int k) {
        int ans = 0;

        for (int i = 0; i < nums1.length; i++) {
            for (int j = 0; j < nums2.length; j++) {
                if (nums1[i] % (nums2[j] * k) == 0)
                    ans++;
            }
        }

        return ans;
    }
}
// @lc code=end

/*
 * // @lcpr case=start
 * // [1,3,4]\n[1,3,4]\n1\n
 * // @lcpr case=end
 * 
 * // @lcpr case=start
 * // [1,2,4,12]\n[2,4]\n3\n
 * // @lcpr case=end
 * 
 */
