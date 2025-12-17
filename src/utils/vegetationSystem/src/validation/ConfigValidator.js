/**
 * 配置验证器 - 用于验证植被系统配置的正确性
 */
class ConfigValidator {
    /**
     * 验证 Layer 配置
     * @param {object} config - Layer 配置对象
     * @param {string} layerId - Layer ID (用于错误消息)
     * @throws {Error} 如果配置无效
     * @returns {boolean} 配置有效时返回 true
     */
    static validateLayerConfig(config, layerId = 'unknown') {
        const errors = [];

        // 验证 presets（允许为空、null 或不存在，系统会使用默认值）
        if (config.presets !== undefined && config.presets !== null) {
            if (!Array.isArray(config.presets)) {
                errors.push('presets must be an array');
            } else if (config.presets.length > 0) {
                // 只有当数组不为空时才验证元素
                config.presets.forEach((preset, index) => {
                    if (typeof preset !== 'string' || preset.trim() === '') {
                        errors.push(`presets[${index}] must be a non-empty string`);
                    }
                });
            }
            // 空数组是允许的，系统会使用默认的树预设
        }


        // 验证 scatter 配置
        if (config.scatter) {
            const scatterErrors = this.validateScatterConfig(config.scatter);
            errors.push(...scatterErrors);
        }

        // 验证 lod 配置
        if (config.lod) {
            const lodErrors = this.validateLODConfig(config.lod);
            errors.push(...lodErrors);
        }

        // 验证 impostor 配置
        if (config.impostor) {
            const impostorErrors = this.validateImpostorConfig(config.impostor);
            errors.push(...impostorErrors);
        }

        if (errors.length > 0) {
            throw new Error(
                `Invalid layer config for "${layerId}":\n  - ${errors.join('\n  - ')}`
            );
        }

        return true;
    }

    /**
     * 验证 Scatter 配置
     */
    static validateScatterConfig(scatter) {
        const errors = [];

        if (scatter.enabled) {
            // count 必须是正整数
            if (scatter.count !== undefined) {
                if (typeof scatter.count !== 'number' || scatter.count <= 0) {
                    errors.push('scatter.count must be a positive number');
                }
            }

            // radius 必须是正数
            if (scatter.radius !== undefined) {
                if (typeof scatter.radius !== 'number' || scatter.radius <= 0) {
                    errors.push('scatter.radius must be a positive number');
                }
            }

            // distribution 验证
            const validDistributions = ['polygon', 'circle', 'rect', 'curve', 'mesh'];
            if (scatter.distribution && !validDistributions.includes(scatter.distribution)) {
                errors.push(
                    `scatter.distribution must be one of: ${validDistributions.join(', ')}`
                );
            }

            // polygon 分布验证
            if (scatter.distribution === 'polygon') {
                if (!scatter.polygon || !Array.isArray(scatter.polygon)) {
                    errors.push('scatter.polygon is required for polygon distribution');
                } else if (scatter.polygon.length < 3) {
                    errors.push('scatter.polygon must have at least 3 points');
                }
            }

            // curve 分布验证
            if (scatter.distribution === 'curve') {
                if (!scatter.curve || !scatter.curve.points || !Array.isArray(scatter.curve.points)) {
                    errors.push('scatter.curve.points is required for curve distribution');
                } else if (scatter.curve.points.length < 2) {
                    errors.push('scatter.curve.points must have at least 2 points');
                }
                if (scatter.curve && scatter.curve.width !== undefined && scatter.curve.width <= 0) {
                    errors.push('scatter.curve.width must be positive');
                }
            }

            // mesh 分布验证
            if (scatter.distribution === 'mesh' && (!scatter.meshIds || scatter.meshIds.length === 0)) {
                errors.push('scatter.meshIds is required for mesh distribution');
            }

            // surface 配置验证
            if (scatter.surface && scatter.surface.enabled) {
                const surfaceErrors = this.validateSurfaceConfig(scatter.surface);
                errors.push(...surfaceErrors.map(err => `scatter.${err}`));
            }
        }

        return errors;
    }

    /**
     * 验证 Surface 配置
     */
    static validateSurfaceConfig(surface) {
        const errors = [];

        // targets 验证
        if (!surface.targets || !Array.isArray(surface.targets) || surface.targets.length === 0) {
            errors.push('surface.targets must be a non-empty array of target IDs');
        }

        // direction 验证
        const validDirections = ['up', 'down', 'both'];
        if (surface.direction && !validDirections.includes(surface.direction)) {
            errors.push(`surface.direction must be one of: ${validDirections.join(', ')}`);
        }

        // offset 验证
        if (surface.offset !== undefined && typeof surface.offset !== 'number') {
            errors.push('surface.offset must be a number');
        }

        // maxDistance 验证
        if (surface.maxDistance !== undefined) {
            if (typeof surface.maxDistance !== 'number' || surface.maxDistance <= 0) {
                errors.push('surface.maxDistance must be a positive number');
            }
        }

        // cacheResolution 验证
        if (surface.cacheResolution !== undefined) {
            if (typeof surface.cacheResolution !== 'number' || surface.cacheResolution <= 0) {
                errors.push('surface.cacheResolution must be a positive number');
            }
        }

        return errors;
    }

    /**
     * 验证 LOD 配置
     */
    static validateLODConfig(lod) {
        const errors = [];

        // impostorDistance 验证
        if (lod.impostorDistance !== undefined) {
            if (typeof lod.impostorDistance !== 'number' || lod.impostorDistance < 0) {
                errors.push('lod.impostorDistance must be a non-negative number');
            }
        }

        // hysteresis 验证
        if (lod.hysteresis !== undefined) {
            if (typeof lod.hysteresis !== 'number' || lod.hysteresis < 0 || lod.hysteresis > 1) {
                errors.push('lod.hysteresis must be between 0 and 1');
            }
        }

        return errors;
    }

    /**
     * 验证 Impostor 配置
     */
    static validateImpostorConfig(impostor) {
        const errors = [];

        // spritesPerSide 验证
        if (impostor.spritesPerSide !== undefined) {
            if (
                typeof impostor.spritesPerSide !== 'number' ||
                impostor.spritesPerSide < 1 ||
                !Number.isInteger(impostor.spritesPerSide)
            ) {
                errors.push('impostor.spritesPerSide must be a positive integer');
            }
        }

        // textureSize 验证
        if (impostor.textureSize !== undefined) {
            if (
                typeof impostor.textureSize !== 'number' ||
                impostor.textureSize < 1 ||
                !Number.isInteger(impostor.textureSize)
            ) {
                errors.push('impostor.textureSize must be a positive integer');
            }
            // 检查是否是 2 的幂
            if (!this._isPowerOfTwo(impostor.textureSize)) {
                errors.push('impostor.textureSize should be a power of 2 (e.g., 512, 1024, 2048)');
            }
        }

        // alphaClamp 验证
        if (impostor.alphaClamp !== undefined) {
            if (
                typeof impostor.alphaClamp !== 'number' ||
                impostor.alphaClamp < 0 ||
                impostor.alphaClamp > 1
            ) {
                errors.push('impostor.alphaClamp must be between 0 and 1');
            }
        }

        return errors;
    }

    /**
     * 检查是否是 2 的幂
     * @private
     */
    static _isPowerOfTwo(value) {
        return value > 0 && (value & (value - 1)) === 0;
    }

    /**
     * 打印有用的配置建议
     * @param {object} config - Layer 配置
     * @returns {Array<string>} 建议列表
     */
    static getSuggestions(config) {
        const suggestions = [];

        if (config.scatter?.enabled) {
            // 密度建议
            const count = config.scatter.count ?? 0;
            const radius = config.scatter.radius ?? 0;
            if (count > 0 && radius > 0) {
                const area = Math.PI * radius * radius;
                const density = count / area;
                if (density > 0.01) {
                    suggestions.push(
                        `High instance density (${density.toFixed(4)}/unit²). Consider reducing count or increasing radius for better performance.`
                    );
                }
            }

            // Surface cache 建议
            if (config.scatter.surface?.enabled && !config.scatter.surface.cacheSize) {
                suggestions.push(
                    'Consider setting scatter.surface.cacheSize to improve surface sampling performance (recommended: 1000-5000).'
                );
            }
        }

        // LOD 建议
        if (config.lod && config.lod.impostorDistance === 0) {
            suggestions.push(
                'lod.impostorDistance is 0, which means impostors are disabled. Consider setting a distance > 0 for performance optimization.'
            );
        }

        return suggestions;
    }
}

export default ConfigValidator;
