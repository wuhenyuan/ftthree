/* eslint-disable no-param-reassign */
import {
  Group,
  Mesh,
  LineSegments,
  BufferGeometry,
  LineBasicMaterial,
  Box3Helper,
  Box3,
  PlaneGeometry,
  MeshBasicMaterial,
  BufferAttribute,
  DoubleSide
} from 'three';

class CSMHelper extends Group {
  constructor(csm) {
    super();
    this.csm = csm;
    this.displayFrustum = true;
    this.displayPlanes = true;
    this.displayShadowBounds = true;

    const indices = new Uint16Array([
      0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7
    ]);
    const positions = new Float32Array(24);
    const frustumGeometry = new BufferGeometry();
    frustumGeometry.setIndex(new BufferAttribute(indices, 1));
    frustumGeometry.setAttribute('position', new BufferAttribute(positions, 3, false));
    const frustumLines = new LineSegments(frustumGeometry, new LineBasicMaterial());
    this.add(frustumLines);

    this.frustumLines = frustumLines;
    this.cascadeLines = [];
    this.cascadePlanes = [];
    this.shadowLines = [];
  }

  updateVisibility() {
    const { displayFrustum } = this;
    const { displayPlanes } = this;
    const { displayShadowBounds } = this;

    const { frustumLines } = this;
    const { cascadeLines } = this;
    const { cascadePlanes } = this;
    const { shadowLines } = this;
    for (let i = 0, l = cascadeLines.length; i < l; i++) {
      const cascadeLine = cascadeLines[i];
      const cascadePlane = cascadePlanes[i];
      const shadowLineGroup = shadowLines[i];

      cascadeLine.visible = displayFrustum;
      cascadePlane.visible = displayFrustum && displayPlanes;
      shadowLineGroup.visible = displayShadowBounds;
    }

    frustumLines.visible = displayFrustum;
  }

  update() {
    const { csm } = this;
    if (!csm) return;

    const { camera } = csm;
    const { cascades } = csm;
    const { mainFrustum } = csm;
    const { frustums } = csm;

    const { frustumLines } = this;
    if (!frustumLines || !frustumLines.geometry) return;

    const frustumLinePositions = frustumLines.geometry.getAttribute('position');
    const { cascadeLines } = this;
    const { cascadePlanes } = this;
    const { shadowLines } = this;

    if (!camera || !frustums || !mainFrustum) return;

    // CSMHelper应该跟随相机移动，这样视锥体线框才能正确显示
    this.position.copy(camera.position);
    this.quaternion.copy(camera.quaternion);
    this.scale.copy(camera.scale);
    this.updateMatrixWorld(true);

    while (cascadeLines.length > cascades) {
      const cascadeLine = cascadeLines.pop();
      const cascadePlane = cascadePlanes.pop();
      const shadowLine = shadowLines.pop();

      if (cascadeLine) {
        this.remove(cascadeLine);
        if (typeof cascadeLine.dispose === 'function') {
          cascadeLine.dispose();
        }
      }

      if (cascadePlane) {
        this.remove(cascadePlane);
        if (cascadePlane.geometry) cascadePlane.geometry.dispose();
        if (cascadePlane.material) cascadePlane.material.dispose();
      }

      if (shadowLine) {
        this.remove(shadowLine);
        const shadowLineChild = shadowLine.children?.[0];
        if (shadowLineChild && typeof shadowLineChild.dispose === 'function') {
          shadowLineChild.dispose();
        }
      }
    }

    while (cascadeLines.length < cascades) {
      const cascadeLine = new Box3Helper(new Box3(), 0xffffff);
      const planeMat = new MeshBasicMaterial({
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: DoubleSide
      });
      const cascadePlane = new Mesh(new PlaneGeometry(), planeMat);
      const shadowLineGroup = new Group();
      const shadowLine = new Box3Helper(new Box3(), 0xffff00);
      shadowLineGroup.add(shadowLine);

      this.add(cascadeLine);
      this.add(cascadePlane);
      this.add(shadowLineGroup);

      cascadeLines.push(cascadeLine);
      cascadePlanes.push(cascadePlane);
      shadowLines.push(shadowLineGroup);
    }

    for (let i = 0; i < cascades; i++) {
      const frustum = frustums[i];
      const shadowCam = csm.shadowCameras?.[i];

      if (!frustum || !shadowCam) continue;

      const nearVerts = frustum.vertices?.near;
      const farVerts = frustum.vertices?.far;
      if (!nearVerts || !farVerts) continue;

      const cascadeLine = cascadeLines[i];
      const cascadePlane = cascadePlanes[i];
      const shadowLineGroup = shadowLines[i];

      if (!cascadeLine || !cascadePlane || !shadowLineGroup) continue;

      const shadowLine = shadowLineGroup.children?.[0];
      if (!shadowLine) continue;

      // 更新级联视锥体线框 - 使用世界坐标
      const { box } = cascadeLine;
      box.makeEmpty();

      // 将视锥体的8个顶点都加入包围盒
      for (let j = 0; j < 4; j++) {
        box.expandByPoint(nearVerts[j]);
        box.expandByPoint(farVerts[j]);
      }

      // 给级联添加不同颜色以便区分
      const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00]; // 红绿蓝黄
      if (cascadeLine.material) {
        cascadeLine.material.color.setHex(colors[i % colors.length]);
      }

      // 更新级联平面
      cascadePlane.position.addVectors(farVerts[0], farVerts[2]);
      cascadePlane.position.multiplyScalar(0.5);
      cascadePlane.scale.subVectors(farVerts[0], farVerts[2]);
      cascadePlane.scale.z = 1e-4;

      // 更新阴影相机线框 - 在阴影相机的局部坐标系中
      this.remove(shadowLineGroup);
      shadowLineGroup.position.copy(shadowCam.position);
      shadowLineGroup.quaternion.copy(shadowCam.quaternion);
      shadowLineGroup.scale.set(1, 1, 1);
      shadowLineGroup.updateMatrixWorld(true);
      this.attach(shadowLineGroup);

      // 设置阴影相机的包围盒
      shadowLine.box.min.set(shadowCam.left, shadowCam.bottom, -shadowCam.far);
      shadowLine.box.max.set(shadowCam.right, shadowCam.top, -shadowCam.near);

      // 给阴影相机线框设置黄色
      if (shadowLine.material) {
        shadowLine.material.color.setHex(0xffff00);
      }
    }

    // 更新主视锥体线框（整个CSM覆盖范围）
    const mainNearVerts = mainFrustum.vertices?.near;
    const mainFarVerts = mainFrustum.vertices?.far;

    if (mainNearVerts && mainFarVerts && frustumLinePositions) {
      // 更新主视锥体的8个顶点位置
      // Far plane (远平面)
      frustumLinePositions.setXYZ(0, mainFarVerts[0].x, mainFarVerts[0].y, mainFarVerts[0].z);
      frustumLinePositions.setXYZ(1, mainFarVerts[3].x, mainFarVerts[3].y, mainFarVerts[3].z);
      frustumLinePositions.setXYZ(2, mainFarVerts[2].x, mainFarVerts[2].y, mainFarVerts[2].z);
      frustumLinePositions.setXYZ(3, mainFarVerts[1].x, mainFarVerts[1].y, mainFarVerts[1].z);

      // Near plane (近平面)
      frustumLinePositions.setXYZ(4, mainNearVerts[0].x, mainNearVerts[0].y, mainNearVerts[0].z);
      frustumLinePositions.setXYZ(5, mainNearVerts[3].x, mainNearVerts[3].y, mainNearVerts[3].z);
      frustumLinePositions.setXYZ(6, mainNearVerts[2].x, mainNearVerts[2].y, mainNearVerts[2].z);
      frustumLinePositions.setXYZ(7, mainNearVerts[1].x, mainNearVerts[1].y, mainNearVerts[1].z);

      frustumLinePositions.needsUpdate = true;

      // 设置主视锥体线框颜色为白色
      if (this.frustumLines.material) {
        this.frustumLines.material.color.setHex(0xffffff);
      }
    }

    // 更新所有可见性设置
    this.updateVisibility();
  }

  // === CSMHelper 调试方法 ===

  /**
   * 调试CSMHelper的显示状态
   */
  debugVisibility() {
    // eslint-disable-next-line no-console
    console.log('🔍 CSMHelper 调试信息:');
    // eslint-disable-next-line no-console
    console.log('Helper基础状态:', {
      visible: this.visible,
      parent: this.parent?.constructor.name,
      position: this.position.toArray(),
      children: this.children.length
    });

    // eslint-disable-next-line no-console
    console.log('显示设置:', {
      displayFrustum: this.displayFrustum,
      displayPlanes: this.displayPlanes,
      displayShadowBounds: this.displayShadowBounds
    });

    // eslint-disable-next-line no-console
    console.log('CSM状态:', {
      csmExists: !!this.csm,
      cascades: this.csm?.cascades,
      camera: !!this.csm?.camera,
      frustums: this.csm?.frustums?.length,
      shadowCameras: this.csm?.shadowCameras?.length
    });

    // eslint-disable-next-line no-console
    console.log('Helper组件状态:', {
      frustumLines: {
        exists: !!this.frustumLines,
        visible: this.frustumLines?.visible,
        geometry: !!this.frustumLines?.geometry,
        material: !!this.frustumLines?.material
      },
      cascadeLines: {
        count: this.cascadeLines.length,
        visible: this.cascadeLines.map(line => line?.visible)
      },
      cascadePlanes: {
        count: this.cascadePlanes.length,
        visible: this.cascadePlanes.map(plane => plane?.visible)
      },
      shadowLines: {
        count: this.shadowLines.length,
        visible: this.shadowLines.map(group => group?.visible)
      }
    });

    return {
      helperVisible: this.visible,
      componentsReady: !!(this.frustumLines && this.cascadeLines.length > 0),
      csmReady: !!(this.csm && this.csm.cascades > 0),
      displaySettings: {
        displayFrustum: this.displayFrustum,
        displayPlanes: this.displayPlanes,
        displayShadowBounds: this.displayShadowBounds
      }
    };
  }

  /**
   * 强制显示所有CSM Helper组件
   */
  forceVisible() {
    // eslint-disable-next-line no-console
    console.log('🔧 强制显示CSM Helper...');

    this.visible = true;
    this.displayFrustum = true;
    this.displayPlanes = true;
    this.displayShadowBounds = true;

    // 强制显示主视锥体线框
    if (this.frustumLines) {
      this.frustumLines.visible = true;
      if (this.frustumLines.material) {
        this.frustumLines.material.color.setHex(0xffffff);
        this.frustumLines.material.needsUpdate = true;
      }
    }

    // 强制显示级联线框，每个级联用不同颜色
    const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00]; // 红绿蓝黄
    this.cascadeLines.forEach((line, i) => {
      if (line) {
        line.visible = true;
        if (line.material) {
          line.material.color.setHex(colors[i % colors.length]);
          line.material.needsUpdate = true;
        }
      }
    });

    // 强制显示级联平面
    this.cascadePlanes.forEach(plane => {
      if (plane) {
        plane.visible = true;
        if (plane.material) {
          plane.material.opacity = 0.1;
          plane.material.transparent = true;
          plane.material.needsUpdate = true;
        }
      }
    });

    // 强制显示阴影线框
    this.shadowLines.forEach(group => {
      if (group) {
        group.visible = true;
        const shadowLine = group.children?.[0];
        if (shadowLine && shadowLine.material) {
          shadowLine.material.color.setHex(0xffff00);
          shadowLine.material.needsUpdate = true;
        }
      }
    });

    // 更新可见性和重新更新Helper
    this.updateVisibility();
    this.update();

    // eslint-disable-next-line no-console
    console.log('✅ CSM Helper 强制显示完成');
    // eslint-disable-next-line no-console
    console.log('📊 显示状态:', {
      frustumLines: this.frustumLines?.visible,
      cascadeLines: this.cascadeLines.length,
      cascadePlanes: this.cascadePlanes.length,
      shadowLines: this.shadowLines.length
    });
  }

  /**
   * 重新初始化CSM Helper
   */
  reinitialize() {
    // eslint-disable-next-line no-console
    console.log('🔄 重新初始化CSM Helper...');

    // 清理现有组件
    this.cascadeLines.forEach(line => {
      if (line) {
        this.remove(line);
        if (typeof line.dispose === 'function') line.dispose();
      }
    });

    this.cascadePlanes.forEach(plane => {
      if (plane) {
        this.remove(plane);
        if (plane.geometry) plane.geometry.dispose();
        if (plane.material) plane.material.dispose();
      }
    });

    this.shadowLines.forEach(group => {
      if (group) {
        this.remove(group);
        const shadowLine = group.children?.[0];
        if (shadowLine && typeof shadowLine.dispose === 'function') {
          shadowLine.dispose();
        }
      }
    });

    // 清空数组
    this.cascadeLines.length = 0;
    this.cascadePlanes.length = 0;
    this.shadowLines.length = 0;

    // 重新更新
    this.update();
    this.forceVisible();

    // eslint-disable-next-line no-console
    console.log('✅ CSM Helper 重新初始化完成');
  }

  dispose() {
    try {
      const { frustumLines } = this;
      const { cascadeLines } = this;
      const { cascadePlanes } = this;
      const { shadowLines } = this;

      // 安全地销毁frustumLines
      if (frustumLines) {
        if (frustumLines.geometry) frustumLines.geometry.dispose();
        if (frustumLines.material) frustumLines.material.dispose();
      }

      // 使用实际数组长度而不是csm.cascades，避免csm已经被销毁的情况
      const maxLength = Math.max(
        cascadeLines?.length || 0,
        cascadePlanes?.length || 0,
        shadowLines?.length || 0
      );

      for (let i = 0; i < maxLength; i++) {
        // 安全地销毁cascadeLine
        const cascadeLine = cascadeLines?.[i];
        if (cascadeLine && typeof cascadeLine.dispose === 'function') {
          cascadeLine.dispose(); // Box3Helper
        }

        // 安全地销毁cascadePlane
        const cascadePlane = cascadePlanes?.[i];
        if (cascadePlane) {
          if (cascadePlane.geometry) cascadePlane.geometry.dispose();
          if (cascadePlane.material) cascadePlane.material.dispose();
        }

        // 安全地销毁shadowLineGroup
        const shadowLineGroup = shadowLines?.[i];
        if (shadowLineGroup) {
          const shadowLine = shadowLineGroup.children?.[0];
          if (shadowLine && typeof shadowLine.dispose === 'function') {
            shadowLine.dispose(); // Box3Helper
          }
        }
      }

      // 清空数组引用
      if (cascadeLines) cascadeLines.length = 0;
      if (cascadePlanes) cascadePlanes.length = 0;
      if (shadowLines) shadowLines.length = 0;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('CSMHelper dispose error:', error);
    }
  }
}

// eslint-disable-next-line import/prefer-default-export
export { CSMHelper };
