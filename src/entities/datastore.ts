export interface Datastore {
  name: string;
  rows: Map<number, Object>; // key is rowID OR id PK
  insert(value: Object): number; // return key
  edit(rowId: number, updateDocument: Object): number;
  editRemoveKey(rowId: number, keysToBeRemoved: Array<string>): number; // function name change
  remove(rowId: number): void;
  search(document: Object): Array<Object>;
  printAll(): void;
}
