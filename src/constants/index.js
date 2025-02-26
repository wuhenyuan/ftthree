/**
 * 常量
 */
import { Vector3 } from 'three';

export const EPS = 0.000001; // 误差阀值

export const DirectX = new Vector3(1, 0, 0);

export const DirectY = new Vector3(0, 1, 0);

export const NegativeDirectY = new Vector3(0, -1, 0);

export const DirectZ = new Vector3(0, 0, 1);

export const ContraryX = new Vector3(-1, 0, 0);

export const ContraryY = new Vector3(0, -1, 0);

export const ContraryZ = new Vector3(0, 0, -1);

export const CSS3DRendererZindex = '999999';
