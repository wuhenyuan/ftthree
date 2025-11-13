/*
 * @Author: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-11-08 14:17:48
 * @LastEditors: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @LastEditTime: 2025-11-09 00:24:22
 * @FilePath: GrassClusterInstancer.ts
 * @Description: 
 * 
 * Copyright (c) 2025 by ooco, All Rights Reserved. 
 */
import * as THREE from 'three'

import { InstancedMesh2 } from '../../../../lib/instanced-mesh'
import type { GrassClusterTemplate } from './GrassStandard'

export interface GrassClusterInstance {
	position: THREE.Vector3
	rotation?: number
	scale?: number
}

export interface GrassClusterInstancerOptions {
	capacity: number
	renderer: THREE.WebGLRenderer
	template: GrassClusterTemplate
	bvhMargin?: number
}

const DEFAULT_BVH_MARGIN = 1.0  // 草很矮，需要更大的 margin 避免俯视时被裁剪

export default class GrassClusterInstancer {
	public readonly mesh: InstancedMesh2

	private readonly template: GrassClusterTemplate
	private readonly renderer: THREE.WebGLRenderer
	private readonly upAxis = new THREE.Vector3(0, 1, 0)
	private readonly uniforms: Record<string, THREE.IUniform>
	private readonly bvhMargin: number

	constructor(options: GrassClusterInstancerOptions) {
		this.renderer = options.renderer
		this.template = options.template
		this.bvhMargin = options.bvhMargin ?? DEFAULT_BVH_MARGIN

		// 直接使用 template.material，不克隆，这样 uniforms 可以正确更新
		this.mesh = new InstancedMesh2(this.template.geometry, this.template.material, {
			capacity: Math.max(1, options.capacity | 0),
			renderer: this.renderer,
			createEntities: true,
		})

		this.mesh.name = 'GrassClusters'
		this.mesh.autoUpdate = true
		this.mesh.frustumCulled = true
		this.mesh.perObjectFrustumCulled = true
		this.mesh.castShadow = true
		this.mesh.receiveShadow = true

		// 使用 template.material 的 uniforms（因为没有克隆）
		this.uniforms = this.template.material.userData.customUniforms ?? {}

		// 禁用 LOD，只保留 LOD0 全量显示
		this.enableBVH(this.mesh, false)
	}

	dispose(scene?: THREE.Scene): void {
		if (scene) {
			scene.remove(this.mesh)
		}
		this.mesh.dispose()
		// 注意：不 dispose template 的资源，因为它们可能被其他实例共享
	}

	setInstances(instances: GrassClusterInstance[]): void {
		const count = Math.min(instances.length, this.mesh.capacity)

		this.mesh.clearInstances()
		this.mesh.addInstances(count, (entity, index) => {
			const data = instances[index]
			entity.position.copy(data.position)
			entity.quaternion.setFromAxisAngle(this.upAxis, data.rotation ?? 0)
			const scale = data.scale ?? 1
			entity.scale.setScalar(scale)
			entity.updateMatrix()
		})

		this.mesh.instanceMatrix.needsUpdate = true
	}

	update(time: number, camDir: THREE.Vector3): void {
		if (this.uniforms.time) {
			this.uniforms.time.value = time
			// 调试：每5秒打印一次
			if (Math.floor(time) % 5 === 0 && Math.floor(time * 10) % 10 === 0) {
				console.log('[GrassClusterInstancer] time uniform updated:', time)
			}
		} else {
			console.warn('[GrassClusterInstancer] time uniform not found!')
		}
		if (this.uniforms.camDir) {
			(this.uniforms.camDir.value as THREE.Vector3).copy(camDir)
		}
		// InstancedMesh2 的 autoUpdate=true 会在渲染时自动调用 performFrustumCulling
		// 不需要在这里手动调用
	}

	getInstanceCount(): number {
		return this.mesh.instancesCount
	}

	getCapacity(): number {
		return this.mesh.capacity
	}

	private enableBVH(mesh: InstancedMesh2, isImpostor: boolean): void {
		// 只保留基础设置，BVH 会在有实例后自动计算
		mesh.autoUpdate = true
		mesh.frustumCulled = true
		mesh.perObjectFrustumCulled = true

		if (!isImpostor) {
			try {
				mesh.computeBVH({ margin: this.bvhMargin })
			} catch (error) {
				console.warn('[GrassClusterInstancer] BVH computation failed, falling back to CPU culling', error)
				mesh.perObjectFrustumCulled = false
			}
		}
	}

}

