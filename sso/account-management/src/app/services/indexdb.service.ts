import { Injectable } from '@angular/core';
import { Observable, ReplaySubject, from, defer } from 'rxjs';
import { map, switchMap, filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class IndexedDbService {
    private conn$ = new ReplaySubject<IDBDatabase>(1);

    constructor() { }

    init(dbName: string, version = 1, stores: { name: string; options?: IDBObjectStoreParameters }[] = []) {
        const req = indexedDB.open(dbName, version);

        req.onupgradeneeded = (e) => {
            const db = (e.target as IDBOpenDBRequest).result;
            stores.forEach(s => {
                if (!db.objectStoreNames.contains(s.name)) {
                    db.createObjectStore(s.name, s.options);
                }
            });
        };

        req.onsuccess = () => this.conn$.next(req.result);
        req.onerror = () => this.conn$.error(req.error);
    }

    private store$(storeName: string, mode: IDBTransactionMode = 'readonly'): Observable<IDBObjectStore> {
        return this.conn$.pipe(
            map(db => db.transaction(storeName, mode).objectStore(storeName))
        );
    }

    private request$<T>(storeName: string, mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>): Observable<T> {
        return this.store$(storeName, mode).pipe(
            switchMap(store => defer(() => {
                const req = op(store);
                return new Observable<T>((obs) => {
                    req.onsuccess = () => { obs.next(req.result); obs.complete(); };
                    req.onerror = () => obs.error(req.error);
                });
            }))
        );
    }

    get<T>(store: string, key: IDBValidKey): Observable<T> {
        return this.request$(store, 'readonly', s => s.get(key));
    }

    getAll<T>(store: string): Observable<T[]> {
        return this.request$(store, 'readonly', s => s.getAll());
    }

    set<T>(store: string, value: T, key?: IDBValidKey): Observable<IDBValidKey> {
        return this.request$(store, 'readwrite', s => key ? s.put(value, key) : s.add(value));
    }

    delete(store: string, key: IDBValidKey): Observable<void> {
        return this.request$(store, 'readwrite', s => s.delete(key)).pipe(map(() => void 0));
    }

    clear(store: string): Observable<void> {
        return this.request$(store, 'readwrite', s => s.clear()).pipe(map(() => void 0));
    }

    keys(store: string): Observable<IDBValidKey[]> {
        return this.request$(store, 'readonly', s => s.getAllKeys());
    }

    count(store: string): Observable<number> {
        return this.request$(store, 'readonly', s => s.count());
    }
}
