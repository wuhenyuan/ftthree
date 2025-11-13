import * as THREE from 'three'

interface Range {
	min: number
	max: number
}

const DEFAULT_BLADES_PER_CLUSTER = 24
const DEFAULT_CLUSTER_RADIUS = 0.6
const BLADE_SEGS = 4
const BLADE_WIDTH = 0.15
const BLADE_HEIGHT_MIN = 2.25
const BLADE_HEIGHT_MAX = 3.0

export interface GrassMaterialOptions {
	grassColor: THREE.Color
	texture?: THREE.Texture
	windIntensity?: number
	roughness?: number
	metalness?: number
	emissiveIntensity?: number
}

export function createGrassMaterial(options: GrassMaterialOptions): THREE.MeshStandardMaterial {
	const material = new THREE.MeshStandardMaterial({
		color: options.grassColor.clone(),
		side: THREE.DoubleSide,
		map: options.texture,
		roughness: options.roughness ?? 0.95,
		metalness: options.metalness ?? 0.0,
	})

	material.emissive.copy(options.grassColor).multiplyScalar(0.25)
	material.emissiveIntensity = options.emissiveIntensity ?? 0.35
	material.envMapIntensity = 0.5

	const uniforms = {
		time: { value: 0 },
		camDir: { value: new THREE.Vector3(0, 0, 1) },
		grassColor: { value: options.grassColor.clone() },
		windIntensity: { value: options.windIntensity ?? 1.5 },
	}

	material.userData.customUniforms = uniforms
	material.onBeforeCompile = (shader) => {
		console.log('[GrassStandard] onBeforeCompile called, injecting wind shader')
		shader.uniforms = { ...shader.uniforms, ...uniforms }

		shader.vertexShader = shader.vertexShader.replace(
			'#include <common>',
			`#include <common>

			uniform float time;
			uniform vec3 camDir;
			uniform vec3 grassColor;
			uniform float windIntensity;

			varying vec3 vWorldPosition;
			varying float vHeightPercent;
			`,
		)

		shader.vertexShader = shader.vertexShader.replace(
			'#include <begin_vertex>',
			`#include <begin_vertex>

			// 计算世界坐标（使用 modelMatrix，因为 instanceMatrix 已经应用到 transformed）
			vec4 worldPos = modelMatrix * vec4(transformed, 1.0);
			vWorldPosition = worldPos.xyz;

			// 根据顶点高度计算风动影响
			vHeightPercent = clamp(position.y / 4.0, 0.0, 1.0);  // 假设草高度最大为4

			// 为每根草生成伪随机相位偏移（基于世界位置）
			float randomPhase = fract(sin(dot(vWorldPosition.xz, vec2(12.9898, 78.233))) * 43758.5453);
			float randomPhase2 = fract(sin(dot(vWorldPosition.xz, vec2(93.9898, 67.345))) * 23421.631);

			// 原版风动公式的重现：基于位置的自然摆动
			float windBase = time * 4.0 + randomPhase * 6.28318;
			float windCurve = 0.125 * sin(windBase + vWorldPosition.x * 0.2 + vWorldPosition.z * 0.2);

			// 大范围风动波：模拟风吹过草地的波浪效果
			float windWave = time * 2.0 + vWorldPosition.x * 0.5 + vWorldPosition.z * 0.3;
			float windBend = sin(windWave + randomPhase * 3.14) * 0.25 * windIntensity;

			// 添加高频抖动：模拟每根草的独立摆动
			float windShake = sin(time * 6.0 + randomPhase2 * 6.28318) * 0.1 * windIntensity;

			// 合并风动效果（乘以高度百分比，底部固定，顶部最大摆动）
			float totalWindBend = (windBend + windCurve + windShake) * vHeightPercent * vHeightPercent;

			// 应用风动（主要沿 X 方向，Z 方向次要）
			transformed.x += totalWindBend;
			transformed.z += sin(windWave * 1.3 + randomPhase * 2.0) * 0.15 * windIntensity * vHeightPercent * vHeightPercent;
			`,
		)

		shader.vertexShader = shader.vertexShader.replace(
			'#include <beginnormal_vertex>',
			`
			#include <beginnormal_vertex>
			// 法线也要跟随风动旋转
			float randomPhaseN = fract(sin(dot(vWorldPosition.xz, vec2(12.9898, 78.233))) * 43758.5453);
			float windWaveN = time * 2.0 + vWorldPosition.x * 0.5 + vWorldPosition.z * 0.3;
			float windBendNormal = sin(windWaveN + randomPhaseN * 3.14) * 0.25 * windIntensity * vHeightPercent;

			objectNormal.x += windBendNormal * 0.15;
			objectNormal = normalize(objectNormal);
			`,
		)

		console.log('[GrassStandard] Vertex shader includes wind code:', shader.vertexShader.includes('windIntensity'))
		console.log('[GrassStandard] Vertex shader includes time:', shader.vertexShader.includes('uniform float time'))
	}

	if (material.map) {
		material.map.wrapS = THREE.RepeatWrapping
		material.map.wrapT = THREE.RepeatWrapping
		material.map.needsUpdate = true
	}

	return material
}

function createRng(seed: number) {
	let s = seed >>> 0
	return () => {
		s = (s + 0x6d2b79f5) | 0
		let t = Math.imul(s ^ (s >>> 15), 1 | s)
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

function sampleBladeWidth(rng: () => number): number {
	return BLADE_WIDTH * (0.8 + 0.4 * rng())
}

function sampleBladeHeight(rng: () => number): number {
	const r = rng()
	return BLADE_HEIGHT_MIN + Math.pow(r, 4.0) * (BLADE_HEIGHT_MAX - BLADE_HEIGHT_MIN)
}

function sampleBladeBend(rng: () => number): number {
	return 0.0 + 0.3 * rng()
}

function sampleBladeCurve(rng: () => number): number {
	return 0.05 + 0.3 * rng()
}

export interface GrassClusterTemplateOptions {
	grassColor: THREE.Color
	texture?: THREE.Texture
	bladesPerCluster?: number
	clusterRadius?: number
	seed?: number
}

export interface GrassClusterTemplate {
	geometry: THREE.BufferGeometry
	material: THREE.Material
	bladeCount: number
}

export function createGrassBillboardGeometry(options: GrassClusterTemplateOptions): THREE.BufferGeometry {
	const clusterRadius = options.clusterRadius ?? DEFAULT_CLUSTER_RADIUS
	const height = BLADE_HEIGHT_MAX
	const width = clusterRadius * 1.6
	const planeCount = 3
	const planeAngle = (Math.PI * 2) / planeCount

	const baseVertices = [
		new THREE.Vector3(-width * 0.5, 0, 0),
		new THREE.Vector3(width * 0.5, 0, 0),
		new THREE.Vector3(width * 0.5, height, 0),
		new THREE.Vector3(-width * 0.5, height, 0),
	]
	const baseUVs = [
		new THREE.Vector2(0, 0),
		new THREE.Vector2(1, 0),
		new THREE.Vector2(1, 1),
		new THREE.Vector2(0, 1),
	]
	const baseNormal = new THREE.Vector3(0, 0, 1)

	const positions: number[] = []
	const normals: number[] = []
	const uvs: number[] = []
	const indices: number[] = []

	let indexOffset = 0
	for (let i = 0; i < planeCount; i++) {
		const rotation = new THREE.Matrix4().makeRotationY(i * planeAngle)
		const normalMatrix = new THREE.Matrix3().setFromMatrix4(rotation)

		for (let j = 0; j < 4; j++) {
			const vertex = baseVertices[j].clone().applyMatrix4(rotation)
			positions.push(vertex.x, vertex.y, vertex.z)

			const normal = baseNormal.clone().applyMatrix3(normalMatrix).normalize()
			normals.push(normal.x, normal.y, normal.z)

			const uv = baseUVs[j]
			uvs.push(uv.x, uv.y)
		}

		indices.push(
			indexOffset, indexOffset + 1, indexOffset + 2,
			indexOffset, indexOffset + 2, indexOffset + 3,
		)

		indexOffset += 4
	}

	const geometry = new THREE.BufferGeometry()
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
	geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
	geometry.setIndex(indices)

	const maxRadius = Math.sqrt(width * width * 0.25 + clusterRadius * clusterRadius)
	geometry.boundingBox = new THREE.Box3(
		new THREE.Vector3(-maxRadius, 0, -maxRadius),
		new THREE.Vector3(maxRadius, height, maxRadius),
	)
	geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, height * 0.5, 0), Math.sqrt(maxRadius * maxRadius + height * height * 0.25))
	return geometry
}

export function createGrassClusterTemplate(options: GrassClusterTemplateOptions): GrassClusterTemplate {
	const bladeCount = Math.max(1, Math.floor(options.bladesPerCluster ?? DEFAULT_BLADES_PER_CLUSTER))
	const clusterRadius = options.clusterRadius ?? DEFAULT_CLUSTER_RADIUS
	const seed = options.seed ?? 123456789

	const segments = BLADE_SEGS
	const verticesPerSegmentPerSide = 4
	const verticesPerSide = segments * verticesPerSegmentPerSide
	const verticesPerBlade = verticesPerSide * 2
	const indicesPerSegmentPerSide = 6
	const indicesPerBlade = segments * indicesPerSegmentPerSide * 2

	const vertexCount = bladeCount * verticesPerBlade
	const indexCount = bladeCount * indicesPerBlade

	const positions = new Float32Array(vertexCount * 3)
	const normals = new Float32Array(vertexCount * 3)
	const uvs = new Float32Array(vertexCount * 2)
	const indices: Uint16Array | Uint32Array =
		vertexCount > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount)

	const rng = createRng(seed)

	let positionOffset = 0
	let uvOffset = 0

	const widthDir = new THREE.Vector3()

	for (let blade = 0; blade < bladeCount; blade++) {
		const width = sampleBladeWidth(rng)
		const height = sampleBladeHeight(rng)
		const bend = sampleBladeBend(rng)
		const curve = sampleBladeCurve(rng)

		const orientation = rng() * Math.PI * 2
		const cosO = Math.cos(orientation)
		const sinO = Math.sin(orientation)
		widthDir.set(cosO, 0, sinO)
		const forwardDir = new THREE.Vector3(-sinO, 0, cosO)

		const radius = Math.sqrt(rng()) * clusterRadius
		const angle = rng() * Math.PI * 2
		const centerX = Math.cos(angle) * radius
		const centerZ = Math.sin(angle) * radius

		const vertexBase = blade * verticesPerBlade
		const indexBase = blade * indicesPerBlade

		for (let side = 0; side < 2; side++) {
			const sideSign = side === 0 ? -1 : 1
			const sideVertexBase = vertexBase + side * verticesPerSide
			const sideIndexBase = indexBase + side * segments * indicesPerSegmentPerSide

			for (let seg = 0; seg < segments; seg++) {
				const t0 = seg / segments
				const t1 = (seg + 1) / segments

				const halfWidth0 = width * (1 - Math.pow(t0, 3)) * 0.5
				const halfWidth1 = width * (1 - Math.pow(t1, 3)) * 0.5

				const rot0 = bend + curve * t0
				const rot1 = bend + curve * t1
				const cosR0 = Math.cos(rot0)
				const sinR0 = Math.sin(rot0)
				const cosR1 = Math.cos(rot1)
				const sinR1 = Math.sin(rot1)

				const horizDir0 = widthDir.clone().multiplyScalar(halfWidth0 * sideSign)
				const horizDir1 = widthDir.clone().multiplyScalar(halfWidth1 * sideSign)

				const yLocal0 = height * t0
				const yLocal1 = height * t1

				const yUp0 = yLocal0 * cosR0
				const yUp1 = yLocal1 * cosR1
				const depthOffset0 = -yLocal0 * sinR0
				const depthOffset1 = -yLocal1 * sinR1

				const leftBottom = new THREE.Vector3(
					centerX + horizDir0.x + forwardDir.x * depthOffset0,
					yUp0,
					centerZ + horizDir0.z + forwardDir.z * depthOffset0,
				)
				const rightBottom = new THREE.Vector3(
					centerX - horizDir0.x + forwardDir.x * depthOffset0,
					yUp0,
					centerZ - horizDir0.z + forwardDir.z * depthOffset0,
				)
				const rightTop = new THREE.Vector3(
					centerX - horizDir1.x + forwardDir.x * depthOffset1,
					yUp1,
					centerZ - horizDir1.z + forwardDir.z * depthOffset1,
				)
				const leftTop = new THREE.Vector3(
					centerX + horizDir1.x + forwardDir.x * depthOffset1,
					yUp1,
					centerZ + horizDir1.z + forwardDir.z * depthOffset1,
				)

				positions.set(leftBottom.toArray(), positionOffset)
				positions.set(rightBottom.toArray(), positionOffset + 3)
				positions.set(rightTop.toArray(), positionOffset + 6)
				positions.set(leftTop.toArray(), positionOffset + 9)

				uvs[uvOffset + 0] = side === 0 ? 0 : 1
				uvs[uvOffset + 1] = t0
				uvs[uvOffset + 2] = side === 0 ? 1 : 0
				uvs[uvOffset + 3] = t0
				uvs[uvOffset + 4] = side === 0 ? 1 : 0
				uvs[uvOffset + 5] = t1
				uvs[uvOffset + 6] = side === 0 ? 0 : 1
				uvs[uvOffset + 7] = t1

				const base = positionOffset / 3
				const idxOffset = sideIndexBase + seg * indicesPerSegmentPerSide
				if (side === 0) {
					indices[idxOffset + 0] = base + 0
					indices[idxOffset + 1] = base + 1
					indices[idxOffset + 2] = base + 2
					indices[idxOffset + 3] = base + 0
					indices[idxOffset + 4] = base + 2
					indices[idxOffset + 5] = base + 3
				} else {
					indices[idxOffset + 0] = base + 0
					indices[idxOffset + 1] = base + 2
					indices[idxOffset + 2] = base + 1
					indices[idxOffset + 3] = base + 0
					indices[idxOffset + 4] = base + 3
					indices[idxOffset + 5] = base + 2
				}

				positionOffset += 12
				uvOffset += 8
			}
		}
	}

	const geometry = new THREE.BufferGeometry()
	geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
	geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
	geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
	geometry.setIndex(new THREE.BufferAttribute(indices, 1))
	geometry.computeVertexNormals()

	const maxHeight = BLADE_HEIGHT_MAX
	const maxRadius = clusterRadius + BLADE_WIDTH * 0.5
	geometry.boundingBox = new THREE.Box3(
		new THREE.Vector3(-maxRadius, 0, -maxRadius),
		new THREE.Vector3(maxRadius, maxHeight, maxRadius),
	)
	// 关键：草簇很矮，俯视时容易被错误裁剪，需要更保守的包围球
	// 把中心点抬高，并大幅增加半径，确保各种角度都不会被裁剪
	const sphereCenter = new THREE.Vector3(0, maxHeight * 0.5, 0)
	const cornerDist = Math.sqrt(maxRadius * maxRadius + (maxHeight * 0.5) * (maxHeight * 0.5))
	// 使用更大的半径（2倍）来应对俯视角度的裁剪问题
	geometry.boundingSphere = new THREE.Sphere(sphereCenter, cornerDist * 2.0)

	const material = createGrassMaterial({
		grassColor: options.grassColor,
		texture: options.texture,
		windIntensity: 1.5,
	})

	console.log('[GrassStandard] Template created:', { bladeCount, hasTexture: !!material.map })

	return {
		geometry,
		material,
		bladeCount,
	}
}
