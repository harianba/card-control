import 'fake-indexeddb/auto';

import Dexie from 'dexie';
import { IDBKeyRange, indexedDB } from 'fake-indexeddb';

Dexie.dependencies.indexedDB = indexedDB;
Dexie.dependencies.IDBKeyRange = IDBKeyRange;
