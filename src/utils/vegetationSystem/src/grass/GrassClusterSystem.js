import * as THREE from 'three'

import GrassClusterInstancer from './GrassClusterInstancer';
import GrassClusterDistributor from './GrassClusterDistributor';
import { createGrassClusterTemplate } from './GrassStandard';


export default class GrassClusterSystem {
	mesh;

	instancer;

	distributor = new GrassClusterDistributor();

	constructor(options) {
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

	dispose(scene) {
		this.instancer.dispose(scene)
	}

	regenerate(options) {
		this.distributor.generate(options)
		const clusters = this.distributor.getInstances()
		this.instancer.setInstances(clusters)
	}

	update(time, camDir) {
		this.instancer.update(time, camDir)
	}

	getInstanceCount() {
		return this.instancer.getInstanceCount()
	}

	getCapacity() {
		return this.instancer.getCapacity()
	}

	getClusters() {
		return this.distributor.getInstances()
	}
}

