import { EventEmitter } from 'events';
export class SharedService {
    private store: Record<string, any> = {}; // A generic store for key-value pairs
    public events: EventEmitter = new EventEmitter();

    public set(key: string, value: any): void {
        this.store[key] = value;
        this.events.emit('change', { key, value });
    }

    public get<T>(key: string): T | undefined {
        return this.store[key] as T;
    }

    public remove(key: string): void {
        delete this.store[key];
    }

    public clear(): void {
        this.store = {};
    }
}

export const sharedService = new SharedService();
