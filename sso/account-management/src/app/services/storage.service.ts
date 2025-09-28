import { Injectable } from "@angular/core";

@Injectable()
export class StorageService {
    private storage: Storage;
    constructor(storage: Storage) {
        this.storage = storage;
    }
    setItem(key: string, value: any): void {
        this.storage.setItem(key, JSON.stringify(value));
    }
    getItem<T>(key: string): T | null {
        const item = this.storage.getItem(key);
        return item ? JSON.parse(item) as T : null;
    }
    removeItem(key: string): void {
        this.storage.removeItem(key);
    }
    clear(): void {
        this.storage.clear();
    }
    hasItem(key: string): boolean {
        return this.storage.getItem(key) !== null;
    }
    getKeys(): string[] {
        return Object.keys(this.storage);
    }
    getAllItems(): { [key: string]: any } {
        const items: { [key: string]: any } = {};
        this.getKeys().forEach(key => {
            items[key] = this.getItem(key);
        });
        return items;
    }
    getLength(): number {
        return this.storage.length;
    }
    isEmpty(): boolean {
        return this.getLength() === 0;
    }
}
