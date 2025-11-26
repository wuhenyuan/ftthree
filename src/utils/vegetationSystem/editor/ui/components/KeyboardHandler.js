/**
 * 键盘快捷键处理器
 * 处理所有编辑器快捷键
 */
class KeyboardHandler {
    constructor(options) {
        this.interactionManager = options.interactionManager;
        this.onKeyAction = options.onKeyAction;

        this.tempMode = null; // 临时模式（Shift/Alt按住时）
        this.originalMode = null;

        this.enabled = true;

        // 绑定事件
        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onKeyUp = this.handleKeyUp.bind(this);

        document.addEventListener('keydown', this.onKeyDown);
        document.addEventListener('keyup', this.onKeyUp);
    }

    handleKeyDown(e) {
        if (!this.enabled) return;

        // 忽略在输入框中的按键
        const target = e.target;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
            return;
        }

        const key = e.key.toLowerCase();

        // 模式快捷键: Q/W/E/R
        const modeKeys = {
            'q': 'paint',
            'w': 'erase',
            'e': 'single',
            'r': 'replace'
        };

        if (modeKeys[key]) {
            e.preventDefault();
            this.interactionManager.setMode(modeKeys[key]);
            this.notifyKeyAction('mode_change', { mode: modeKeys[key] });
            return;
        }

        // 笔刷大小调整: [ / ]
        if (key === '[') {
            e.preventDefault();
            this.interactionManager.decreaseBrushRadius(1.0);
            this.notifyKeyAction('brush_resize', { action: 'decrease' });
            return;
        }

        if (key === ']') {
            e.preventDefault();
            this.interactionManager.increaseBrushRadius(1.0);
            this.notifyKeyAction('brush_resize', { action: 'increase' });
            return;
        }

        // 撤销/重做: Ctrl+Z / Ctrl+Shift+Z
        if (e.ctrlKey || e.metaKey) {
            if (key === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    this.redo();
                } else {
                    this.undo();
                }
                return;
            }
        }

        // 临时模式: Shift (单点) / Alt (擦除)
        if (e.shiftKey && !this.tempMode) {
            this.enterTempMode('single');
        }

        if (e.altKey && !this.tempMode) {
            this.enterTempMode('erase');
        }
    }

    handleKeyUp(e) {
        if (!this.enabled) return;

        // 退出临时模式
        if ((e.key === 'Shift' || e.key === 'Alt') && this.tempMode) {
            this.exitTempMode();
        }
    }

    enterTempMode(mode) {
        if (this.tempMode) return; // 已经在临时模式中

        this.originalMode = this.interactionManager.getMode();
        this.tempMode = mode;
        this.interactionManager.setMode(mode);

        this.notifyKeyAction('temp_mode_enter', { mode });
    }

    exitTempMode() {
        if (!this.tempMode) return;

        this.interactionManager.setMode(this.originalMode);

        this.notifyKeyAction('temp_mode_exit', { mode: this.originalMode });

        this.tempMode = null;
        this.originalMode = null;
    }

    undo() {
        // TODO: 实现撤销功能
        console.log('[KeyboardHandler] Undo');
        this.notifyKeyAction('undo', {});
    }

    redo() {
        // TODO: 实现重做功能
        console.log('[KeyboardHandler] Redo');
        this.notifyKeyAction('redo', {});
    }

    notifyKeyAction(action, data) {
        if (this.onKeyAction) {
            this.onKeyAction(action, data);
        }
    }

    setEnabled(enabled) {
        this.enabled = enabled;

        // 如果禁用时正在临时模式，退出
        if (!enabled && this.tempMode) {
            this.exitTempMode();
        }
    }

    destroy() {
        document.removeEventListener('keydown', this.onKeyDown);
        document.removeEventListener('keyup', this.onKeyUp);
    }
}

export default KeyboardHandler;
