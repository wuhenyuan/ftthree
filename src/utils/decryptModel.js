/*
 * @Author: oyzy
 * @Date: 2023-11-10 14:16:29
 * @LastEditTime: 2023-11-17 17:45:13
 * @LastEditors: oyzy
 * @Description:
 * @FilePath: \ftthree\src\Util\decryptModel.js
 */

/** Uint8Array 格式的 ftb 字符 分别是102, 116, 98 */
const CONTENTPREFIX = '10211698';

/**
 * 平分数组
 *
 * @param {*} array - 数组
 * @param {*} partNum - 拆分数
 * @returns
 */
const handleArrayDivideEqually = (array, partNum) => {
  const res = [];
  // 步长
  const step = Math.floor(array.length / partNum);
  // 剩余数
  const remain = array.length % partNum;
  for (let i = 0; i < partNum; i++) {
    // 起点
    const start = Math.floor(step * i + Math.min(i, remain));
    // 终点
    const end = start + step + (i < remain ? 1 : 0);
    res.push(array.slice(start, end));
  }
  return res;
};

/**
 * 数组翻转
 *
 * @param {*} array - 数组
 * @returns
 */
const handleOverturnArray = array => {
  const res = array;
  const len = array.length - 1;
  for (let index = 0; index < len / 2; index++) {
    const t = res[index];
    res[index] = res[len - index];
    res[len - index] = t;
  }
  return res;
};

/**
 * 解密
 *
 * @param {Uint8Array} array - 需解密的数组
 * @returns
 */
const decrypt = array => {
  const partNum = 10;
  const curArray = handleArrayDivideEqually(array, partNum);
  const resArray = curArray.map(item => handleOverturnArray(item));
  return resArray;
};

/**
 * 模型解密
 *
 * @param {*} url - 资源的url
 * @param {*} blob - 资源的blob
 */
export async function decryptModel(url, blob) {
  // 获取文件后缀
  const index = url.lastIndexOf('.');
  const fileType = url.substr(index + 1);

  const reader = new FileReader();
  reader.readAsArrayBuffer(blob);
  return new Promise((resolve, reject) => {
    reader.onload = () => {
      const buffer = reader.result;
      const byteList = new Uint8Array(buffer);
      // 为ftb后缀则解密，否则直接返回
      const data = new Blob(fileType === 'ftb' ? decrypt(byteList) : [byteList]);
      resolve(data);

      // 测试
      // handleDownloadBlob(blob, fileType);
    };
    reader.onerror = e => {
      reject(e);
    };
  });
}

/**
 * 模型解密
 *
 * @param {*} url - 资源的url
 */
export async function decryptUrlToBlob(url) {
  const data = await fetch(url)
    .then(response => {
      if (response.status === 404) {
        throw Error('404');
      }
      return response.arrayBuffer();
    })
    .then(res => {
      return res;
    });
  const byteList = new Uint8Array(data);
  const isFtb = byteList.subarray(0, 3).join('') === CONTENTPREFIX;
  // 为ftb内容前缀则解密，否则直接返回
  const blob = new Blob(isFtb ? decrypt(byteList.slice(3)) : [byteList]);
  return blob;
}

/**
 * 模型解密
 *
 * @param {*} data - 资源的url或者blob
 */
export async function decryptDataToBlob(data) {
  let result;
  if (typeof data === 'object') {
    result = await data.arrayBuffer().then(res => res);
  } else {
    result = await fetch(data)
      .then(response => {
        if (response.status === 404) {
          throw Error('404');
        }
        return response.arrayBuffer();
      })
      .then(res => {
        return res;
      });
  }
  const byteList = new Uint8Array(result);
  const isFtb = byteList.subarray(0, 3).join('') === CONTENTPREFIX;
  // 为ftb内容前缀则解密，否则直接返回
  const blob = new Blob(isFtb ? decrypt(byteList.slice(3)) : [byteList]);
  return blob;
}

/**
 * 模型解密
 *
 * @param {*} url - 资源的url
 */
export default async function decryptUrl(url) {
  try {
    const blob = await decryptUrlToBlob(url);
    return URL.createObjectURL(blob);
  } catch (e) {
    if (e.message !== '404') {
      console.error(e);
    }
    throw Error(e.message);
  }

  // 测试
  // handleDownloadBlob(blob, fileType);
}
