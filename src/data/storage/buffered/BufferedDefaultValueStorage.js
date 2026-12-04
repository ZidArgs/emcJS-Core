
import BufferedStorage from "./BufferedStorage.js";

export default class BufferedDefaultValueStorage extends BufferedStorage {

    #defaultValue;

    constructor(defaultValue) {
        super();
        this.#defaultValue = defaultValue;
    }

    clone() {
        const instance = super.clone();
        instance.#defaultValue = this.#defaultValue;
        return instance;
    }

    getDefault() {
        return this.#defaultValue;
    }

}
