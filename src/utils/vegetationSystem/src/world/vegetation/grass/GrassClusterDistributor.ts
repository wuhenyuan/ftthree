import * as THREE from 'three'

import type { GrassClusterInstance } from './GrassClusterInstancer'

function createRng(seed: number) {
	let s = seed >>> 0
	return () => {
		s = (s + 0x6d2b79f5) | 0
		let t = Math.imul(s ^ (s >>> 15), 1 | s)
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

export interface GrassClusterGenerationOptions {
	areaOrigin: THREE.Vector2
	areaSize: THREE.Vector2
	clusterCount: number
	seed?: number
	scaleRange?: { min: number; max: number }
}

const DEFAULT_SCALE_RANGE = { min: 0.9, max: 1.1 }

export default class GrassClusterDistributor {
	private instances: GrassClusterInstance[] = []

	generate(options: GrassClusterGenerationOptions): void {
		const {
			areaOrigin,
			areaSize,
			clusterCount,
			seed = 2025,
			scaleRange = DEFAULT_SCALE_RANGE,
		} = options

		this.instances = []

		if (clusterCount <= 0) {
			return
		}

		const rng = createRng(seed)

		for (let i = 0; i < clusterCount; i++) {
			const x = areaOrigin.x + rng() * areaSize.x
			const z = areaOrigin.y + rng() * areaSize.y
			const rotation = rng() * Math.PI * 2
			const scale = THREE.MathUtils.lerp(scaleRange.min, scaleRange.max, rng())

			this.instances.push({
				position: new THREE.Vector3(x, 0, z),
				rotation,
				scale,
			})
		}

		// 调试：打印前10个草簇的坐标
		console.log('[GrassClusterDistributor] Generated instances:', {
			total: this.instances.length,
			areaOrigin: areaOrigin.toArray(),
			areaSize: areaSize.toArray(),
			first10: this.instances.slice(0, 10).map(inst => ({
				x: inst.position.x.toFixed(2),
				z: inst.position.z.toFixed(2),
			})),
		})
	}

	getInstances(): GrassClusterInstance[] {
		return this.instances
	}
}

