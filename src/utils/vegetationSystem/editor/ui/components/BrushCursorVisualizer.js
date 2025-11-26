import * as THREE from 'three';

/**
 * 笔刷光标可视化组件
 * 在3D视口中显示笔刷光标、密度预览等
 */
class BrushCursorVisualizer {
    constructor(scene, brushSettings) {
        this.scene = scene;
        this.settings = brushSettings;
        this.visible = true;

        this.group = new THREE.Group();
        this.group.name = 'BrushCursorGroup';

        this.createComponents();
        this.scene.add(this.group);
    }

    createComponents() {
        // 外圈圆环
        this.outerCircle = this.createOuterCircle();

        // 密度点预览
        this.densityPreview = this.createDensityPreview();

        // 中心十字
        this.crosshair = this.createCrosshair();

        this.group.add(this.outerCircle);
        this.group.add(this.densityPreview);
        this.group.add(this.crosshair);
    }

    createOuterCircle() {
        const radius = this.settings.radius || 5;
        const geometry = new THREE.RingGeometry(
            radius * 0.98,
            radius,
            64
        );

        const material = new THREE.MeshBasicMaterial({
            color: 0x00FFFF,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            depthTest: false
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2; // 平铺在地面上

        return mesh;
    }

    createDensityPreview() {
        const radius = this.settings.radius || 5;
        const density = this.settings.density || 0.5;
        const count = Math.max(1, Math.ceil(density * Math.PI * radius * radius));

        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        // 生成随机分布的点
        for (let i = 0; i < count; i++) {
            const r = radius * Math.sqrt(Math.random());
            const theta = Math.random() * Math.PI * 2;

            positions[i * 3] = r * Math.cos(theta);
            positions[i * 3 + 1] = 0.1; // 稍微抬高避免z-fighting
            positions[i * 3 + 2] = r * Math.sin(theta);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 0.15,
            transparent: true,
            opacity: 0.6,
            depthTest: false,
            sizeAttenuation: true
        });

        return new THREE.Points(geometry, material);
    }

    createCrosshair() {
        const size = 0.2;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array([
            -size, 0, 0, size, 0, 0,
            0, 0, -size, 0, 0, size
        ]);

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.LineBasicMaterial({
            color: 0xFFFFFF,
            transparent: true,
            opacity: 0.8,
            depthTest: false
        });

        return new THREE.LineSegments(geometry, material);
    }

    // 更新光标位置
    update(worldPosition) {
        if (worldPosition && worldPosition.isVector3) {
            this.group.position.copy(worldPosition);
            this.group.position.y += 0.05; // 稍微抬高避免z-fighting
        }
    }

    // 更新笔刷设置
    updateSettings(settings) {
        this.settings = { ...this.settings, ...settings };

        // 重新创建组件以反映新设置
        this.group.remove(this.outerCircle, this.densityPreview);

        if (this.outerCircle) {
            this.outerCircle.geometry.dispose();
            this.outerCircle.material.dispose();
        }

        if (this.densityPreview) {
            this.densityPreview.geometry.dispose();
            this.densityPreview.material.dispose();
        }

        this.outerCircle = this.createOuterCircle();
        this.densityPreview = this.createDensityPreview();

        this.group.add(this.outerCircle);
        this.group.add(this.densityPreview);
    }

    // 显示/隐藏
    setVisible(visible) {
        this.visible = visible;
        this.group.visible = visible;
    }

    // 清理资源
    dispose() {
        if (this.outerCircle) {
            this.outerCircle.geometry.dispose();
            this.outerCircle.material.dispose();
        }

        if (this.densityPreview) {
            this.densityPreview.geometry.dispose();
            this.densityPreview.material.dispose();
        }

        if (this.crosshair) {
            this.crosshair.geometry.dispose();
            this.crosshair.material.dispose();
        }

        if (this.scene && this.group) {
            this.scene.remove(this.group);
        }
    }
}

export default BrushCursorVisualizer;
