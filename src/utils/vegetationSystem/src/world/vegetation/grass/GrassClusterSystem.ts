import * as THREE from 'three'

import GrassClusterInstancer, { type GrassClusterInstance } from './GrassClusterInstancer'
import GrassClusterDistributor, { type GrassClusterGenerationOptions } from './GrassClusterDistributor'
import { createGrassClusterTemplate, type GrassClusterTemplateOptions } from './GrassStandard'

export interface GrassClusterSystemOptions {
	renderer: THREE.WebGLRenderer
	capacity: number
	template: GrassClusterTemplateOptions
	bvhMargin?: number
}

export interface GrassClusterRegenerationOptions extends GrassClusterGenerationOptions {
	heightMapScale: any;
}

export default class GrassClusterSystem {
	public readonly mesh: THREE.Object3D

	private readonly instancer: GrassClusterInstancer
	private readonly distributor = new GrassClusterDistributor()

	constructor(options: GrassClusterSystemOptions) {
		const template = createGrassClusterTemplate(options.template)
		this.instancer = new GrassClusterInstancer({
			renderer: options.renderer,
			capacity: options.capacity,
			template,
			bvhMargin: options.bvhMargin,
		})

		this.mesh = new THREE.Group()
		this.mesh.name = 'GrassClusterSystem'
		this.mesh.add(this.instancer.mesh)
	}

	dispose(scene?: THREE.Scene): void {
		this.instancer.dispose(scene)
	}

	regenerate(options: GrassClusterRegenerationOptions): void {
		this.distributor.generate(options)
		const clusters = this.distributor.getInstances()
		this.instancer.setInstances(clusters)
	}

	update(time: number, camDir: THREE.Vector3): void {
		this.instancer.update(time, camDir)
	}

	getInstanceCount(): number {
		return this.instancer.getInstanceCount()
	}

	getCapacity(): number {
		return this.instancer.getCapacity()
	}

	getClusters(): GrassClusterInstance[] {
		return this.distributor.getInstances()
	}
}

