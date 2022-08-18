/*
 * @Author: your name
 * @Date: 2021-04-23 14:17:01
 * @LastEditTime: 2022-08-18 14:42:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description: In User Settings Edit
 * @FilePath: \vite_harp_template\commitlint.config.js
 */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['test', 'upd', 'feat', 'fix', 'refactor', 'docs', 'chore', 'style', 'revert']
    ],
    'type-case': [0],
    'type-empty': [0],
    'scope-empty': [0],
    'scope-case': [0],
    'subject-full-stop': [0, 'never'],
    'subject-case': [0, 'never'],
    'header-max-length': [0, 'always', 72]
  }
};
