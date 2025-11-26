import * as THREE from 'three';

/**
 * 笔刷光标（视觉反馈组件）
 * 在视口中渲染一个跟随鼠标的圆环，显示笔刷范围和状态
 */
class BrushCursor {
    constructor(scene) {
        this.scene = scene;

        // 创建圆环几何体
        const geometry = new THREE.RingGeometry(0.9, 1.0, 64);

        // 创建材质（双面渲染，半透明）
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6,
            depthTest: false, // 始终显示在最前
            depthWrite: false
        });

        // 创建 Mesh
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = -Math.PI / 2; // 水平放置（XZ 平面）
        this.mesh.visible = false;
        this.mesh.renderOrder = 999; // 确保在最后渲染

        // 添加到场景
        this.scene.add(this.mesh);
    }

    /**
     * 显示/隐藏光标
     */
    setVisible(visible) {
        this.mesh.visible = visible;
    }

    /**
     * 设置光标位置和朝向
     * @param {THREE.Vector3} position - 世界坐标位置
     * @param {THREE.Vector3} normal - 地形法线（用于对齐）
     */
    setPosition(position, normal = null) {
        this.mesh.position.copy(position);

        if (normal && normal.isVector3) {
            // 对齐到地形法线
            const up = new THREE.Vector3(0, 1, 0);
            this.mesh.quaternion.setFromUnitVectors(up, normal.clone().normalize());
        } else {
            // 默认水平
            this.mesh.rotation.set(-Math.PI / 2, 0, 0);
        }
    }

    /**
     * 设置光标半径（通过缩放）
     * @param {number} radius - 笔刷半径
     */
    setRadius(radius) {
        this.mesh.scale.setScalar(radius);
    }

    /**
     * 根据模式设置光标颜色
     * @param {'paint'|'erase'|'single'} mode
     */
    setMode(mode) {
        const colorMap = {
            paint: 0x00ff00,  // 绿色
            erase: 0xff0000,  // 红色
            single: 0x0088ff  // 蓝色
        };

        const color = colorMap[mode] || 0xffffff;
        this.mesh.material.color.setHex(color);
    }

    /**
     * 设置光标透明度
     * @param {number} opacity - 0-1
     */
    setOpacity(opacity) {
        this.mesh.material.opacity = Math.max(0, Math.min(1, opacity));
    }

    /**
     * 更新动画（可选，用于脉动效果）
     * @param {number} deltaTime - 时间增量（秒）
     */
    update(deltaTime) {
        // 可选：添加脉动动画
        // const pulseSpeed = 2.0;
        // const pulse = Math.sin(Date.now() * 0.001 * pulseSpeed) * 0.1 + 0.9;
        // this.setOpacity(pulse * 0.6);
    }

    /**
     * 清理资源
     */
    dispose() {
        if (this.mesh) {
            this.mesh.geometry.dispose();
            this.mesh.material.dispose();
            this.scene.remove(this.mesh);
            this.mesh = null;
        }
    }
}

export default BrushCursor;
