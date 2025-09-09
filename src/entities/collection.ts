import { BadRequestError, NotFoundError } from "../errors/errors";
import { Datastore } from "./datastore";
const objectType = "object"; // native to nosql, cannot be extended to sql

export class Collections implements Datastore {
  name: string;
  rows: Map<number, Record<string, any>>; // key is rowID OR id PK
  private sequence: number = 1;
  private indexes: Array<string> = [];
  private unique = new Map<string, Map<string, number>>();
  /**
   * {
   *    "age": {"30": [docId1], "2":docID2}
   * }
   */
  constructor(name: string, indexes: Array<string>) {
    this.name = name;
    this.rows = new Map();
    this.indexes = indexes;
  }
  insert(row: Record<string, any>): number {
    const rowId = this.sequence++; // 1 initially
    if (typeof row != objectType) {
      throw new BadRequestError(`Incorrect value provided`);
    }
    Object.keys(row).forEach((key) => {
      if (this.indexes.indexOf(key) != -1) {
        const value = row[key];
        if (this.unique.get(key)?.get(value)) {
          // already exists
          throw new BadRequestError(`Unique constraints breached`);
        }
      }
    });
    this.rows.set(rowId, row);
    Object.keys(row).forEach((key) => {
      if (this.indexes.indexOf(key) != -1) {
        const value = row[key];
        const map = new Map();
        map.set(value, rowId);
        this.unique.set(key, map);
      }
    });
    return rowId;
  }

  edit(rowId: number, updateDocument: Object): number {
    const document = this.checkIfRowExists(rowId);
    Object.assign(updateDocument, document);
    // update document back to memory
    this.rows.set(rowId, updateDocument);
    return rowId;
  }

  editRemoveKey(rowId: number, keysToBeRemoved: Array<string>): number {
    let document = this.checkIfRowExists(rowId);
    Object.keys(keysToBeRemoved).forEach((key) => {
      // @ts-ignore
      const actualKey = keysToBeRemoved[key];
      console.log("ER ", actualKey, document);
      // check key exists in the document
      if (!document[actualKey]) {
        throw new NotFoundError(
          `Key ${key} doesnt exist in collection ${this.name} ${JSON.stringify(
            document
          )}`
        );
      }
      delete document[actualKey];
    });
    // no errorrs
    // keys deleted ,update document
    this.rows.set(rowId, document);
    return rowId;
  }

  remove(rowId: number): void {
    const document = this.checkIfRowExists(rowId);
    // delete the document by removing reference
    this.rows.delete(rowId);
  }

  private checkIfRowExists(rowId: number): Record<string, any> {
    // input validation at controller
    // find the document with id
    const document = this.rows.get(rowId);
    if (!document) {
      throw new NotFoundError(`Document with id ${rowId} doesnt exist`);
    }
    return document;
  }
  search(document: Map<string, any>): Array<Record<string, any>> {
    const finalResponses: Array<Record<string, any>> = [];
    this.rows.forEach((row) => {
      let matchedRow = true;
      for (const [key, value] of document) {
        if (value !== row[key]) {
          matchedRow = false;
          break;
        }
      }
      if (matchedRow) finalResponses.push(row);
    });
    return finalResponses;
  }
  printAll() {
    console.log(this.rows);
  }
}
