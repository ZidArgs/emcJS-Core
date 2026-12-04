import {isEqual} from "../../util/helper/Comparator.js";
import {deepClone} from "../../util/helper/DeepClone.js";

const INSTANCES = new Map();

export default class MemoryStorage extends EventTarget {

    #storage = new Map();

    constructor(name) {
        if (INSTANCES.has(name)) {
            return INSTANCES.get(name);
        }
        super();
        INSTANCES.set(name, this);
    }

    set(key, value) {
        if (this.#setValue(key, value)) {
            const oldValue = this.#storage.get(key);
            // change event
            const ev = new Event("change");
            ev.data = {[key]: value};
            ev.changes = {
                [key]: {
                    oldValue,
                    newValue: value
                }
            };
            this.dispatchEvent(ev);
        }
    }

    get(key, value) {
        const res = this.#storage.get(key);
        return res ?? value;
    }

    has(key) {
        return this.#storage.has(key);
    }

    delete(key) {
        const oldValue = this.get(key);
        if (oldValue != null) {
            this.#storage.delete(key);
            // change event
            const ev = new Event("change");
            ev.data = {[key]: null};
            ev.changes = {
                [key]: {
                    oldValue,
                    newValue: null
                }
            };
            this.dispatchEvent(ev);
        }
    }

    clear() {
        this.#storage.clear();
        // clear event
        const ev = new Event("clear");
        this.dispatchEvent(ev);
    }

    keys(filter) {
        const keys = this.#storage.keys();
        if (typeof filter === "string") {
            return keys.filter((key) => key.startsWith(filter));
        }
        return keys;
    }

    setAll(data) {
        const values = {};
        const changes = {};
        for (const key in data) {
            const newValue = data[key];
            if (this.#setValue(key, newValue)) {
                const oldValue = this.get(key);
                values[key] = newValue;
                changes[key] = {
                    oldValue,
                    newValue
                };
            }
        }
        if (Object.keys(values).length) {
            // change event
            const ev = new Event("change");
            ev.data = values;
            ev.changes = changes;
            this.dispatchEvent(ev);
        }
    }

    getAll(filter) {
        const entries = this.#storage.entries();
        if (typeof filter === "string") {
            return entries.filter(([key]) => key.startsWith(filter));
        }
        const res = entries.map(([key, value]) => [key, deepClone(value)]);
        return Object.fromEntries(res);
    }

    serialize() {
        return this.getAll();
    }

    deserialize(data = {}) {
        this.#storage.clear();
        const values = {};
        for (const key in data) {
            const newValue = data[key];
            if (this.#setValue(key, newValue)) {
                values[key] = newValue;
            }
        }
        // load event
        const ev = new Event("load");
        ev.data = values;
        this.dispatchEvent(ev);
    }

    #setValue(key, value) {
        const oldValue = this.#storage.get(key);
        if (!isEqual(oldValue, value)) {
            if (value == null) {
                this.#storage.delete(key);
            } else {
                const clonedValue = deepClone(value);
                this.#storage.set(key, clonedValue);
            }
            return true;
        }
        return false;
    }

}
