/*
 * @Description:
 * @Autor: cy
 * @Date: 2022-05-07 09:55:19
 * @LastEditors: cy
 * @LastEditTime: 2022-05-30 11:08:17
 */
import {
  reveal,
  revealMarkdown
} from 'D:/ftthree/ftthree/node_modules/vuepress-plugin-md-enhance/lib/client/reveal';

export const useReveal = () => [reveal(), revealMarkdown()];
