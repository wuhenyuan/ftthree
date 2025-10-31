/*
 * @Author: your name
 * @Date: 2021-04-22 18:00:11
 * @LastEditTime: 2024-02-18 14:39:14
 * @LastEditors: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Description: In User Settings Edit
 * @FilePath: \smart_city_traffic\.eslintrc.js
 */
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  parser: '@babel/eslint-parser',
  extends: ['airbnb-base', 'plugin:prettier/recommended'],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module'
  },
  plugins: ['jsdoc'],
  rules: {
    'jsdoc/check-alignment': 1, // Recommended
    'jsdoc/check-examples': 1,
    'jsdoc/check-indentation': 1,
    'jsdoc/check-param-names': 1, // Recommended
    'jsdoc/check-syntax': 1,
    'jsdoc/check-tag-names': 1, // Recommended
    'jsdoc/check-types': 1, // Recommended
    'jsdoc/implements-on-classes': 1, // Recommended
    'jsdoc/match-description': 0,
    'jsdoc/newline-after-description': 1, // Recommended
    'jsdoc/no-types': 0,
    'jsdoc/no-undefined-types': 0, // Recommended
    'jsdoc/require-description': 1,
    'jsdoc/require-description-complete-sentence': 0,
    'jsdoc/require-example': 0,
    'jsdoc/require-hyphen-before-param-description': 1,
    'jsdoc/require-jsdoc': 1, // Recommended
    'jsdoc/require-param': 1, // Recommended
    'jsdoc/require-param-description': 1, // Recommended
    'jsdoc/require-param-name': 1, // Recommended
    'jsdoc/require-param-type': 0, // Recommended
    'jsdoc/require-returns': 1, // Recommended
    'jsdoc/require-returns-check': 1, // Recommended
    'jsdoc/require-returns-description': 1, // Recommended
    'jsdoc/require-returns-type': 1, // Recommended
    'jsdoc/valid-types': 1, // Recommended
    'no-plusplus': 0,
    'prettier/prettier': 0,
    'no-underscore-dangle': 0, // 允许标识符以_开头
    'no-unreachable': 1, // return，throw，continue，break
    'no-continue': 0, // 禁止使用continue
    'import/no-unresolved': [2, { ignore: ['^@/'] }],
    'class-methods-use-this': 'off',
    'array-callback-return': 0, // 允许使用位运算符
    'prefer-rest-params': 0, // 允许使用 arguments
    'no-bitwise': 0,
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
          'state', // for vuex state
          'entity',
          'target',
          'el',
          'el2',
          'params',
          'obj',
          'object',
          'material',
          'texture',
          'shader',
          'geometry',
          'data',
          'node',
          'path',
          'element',
          'canvas',
          'model',
          'uniforms',
          'parameters',
          't',
          'result',
          'defines',
          'context',
          'plugin',
          'camera',
          'renderer'
        ]
      }
    ],
    'no-undef': 'error',
    'global-require': 0
  }
};
