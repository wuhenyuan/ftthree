import EventEmitter from "eventemitter3";

export default class EventManager extends EventEmitter {
    constructor(app) {
        super();
        this.app = app;
    }

    addEventListener(event, fn, context) {
        this.addListener(event, fn, context);
    }

    removeEventListener(event, fn, context, once) {
        this.removeListener(event, fn, context, once);
    }
}