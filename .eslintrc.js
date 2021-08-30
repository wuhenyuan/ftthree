/*
 * @Author: your name
 * @Date: 2021-04-22 18:00:11
 * @LastEditTime: 2021-08-30 17:35:02
 * @LastEditors: xjh
 * @Description: In User Settings Edit
 * @FilePath: \smart_city_traffic\.eslintrc.js
 */
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  extends: ['airbnb-base', 'plugin:prettier/recommended','plugin:jsdoc/recommended'],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module'
  },
  plugins: [],
  rules: {
    'no-plusplus': 0,
    'prettier/prettier': 0,
    'import/no-unresolved': [2, { ignore: ['^@/'] }],
    'class-methods-use-this': 'off',
    'array-callback-return': 0,
    'no-param-reassign': [
      'error',
      {
        props: true,
        ignorePropertyModificationsFor: [
          'e', // for e.returnvalue
          'ctx', // for Koa routing
          'req', // for Express requests
          'request', // for Express requests
          'res', // for Express responses
          'response', // for Express responses
          'state' // for vuex state
        ]
      }
    ],
    "global-require": 0
  }
};
