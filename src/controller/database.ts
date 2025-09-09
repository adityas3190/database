import Joi from "joi";
import { Collections } from "../entities/collection";
import { Datastore } from "../entities/datastore";
import { BadRequestError, NotFoundError } from "../errors/errors";
const editSchema = Joi.object({
  rowId: Joi.number().min(1).required(),
  updateDocument: Joi.object().required(),
});
const editRemove = Joi.object({
  rowId: Joi.number().min(1).required(),
  keysToBeRemoved: Joi.array().required(),
});

const nameSchema = Joi.object({
  name: Joi.string().min(1).required(),
});
export class Database {
  private static instance: Database;
  private datastores = new Map<string, Datastore>();

  private constructor() {}
  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
  //   private getTypeOfDataStoreFactory(): Datastore {
  //     return new Collections("");
  //   }
  createCollection(name: string, uniqueIndexes: Array<string>) {
    //validate
    const { error } = nameSchema.validate({ name });
    if (error) {
      throw new BadRequestError(
        `Invalid name while creating collection ${name}`
      );
    }
    // check if collection exists
    if (this.datastores.has(name)) {
      throw new BadRequestError(`Collection ${name} already exists`);
    }
    // create collection
    const collection = new Collections(name, uniqueIndexes);
    this.datastores.set(name, collection);
  }
  private getCollection(collectionName: string) {
    if (!this.datastores.has(collectionName)) {
      throw new NotFoundError(`Collection doesnt exist ${collectionName}`);
    }
    const collection = this.datastores.get(collectionName);
    return collection;
  }
  insert(collectionName: string, value: Record<string, any>) {
    const collection = this.getCollection(collectionName);
    return collection?.insert(value);
  }
  edit(
    collectionName: string,
    rowId: number,
    updateDocument: Record<string, any>
  ) {
    const { error } = editSchema.validate({ rowId, updateDocument });
    if (error) {
      throw new BadRequestError(`Invalid value ${error.message}`);
    }
    const collection = this.getCollection(collectionName);
    return collection?.edit(rowId, updateDocument);
  }

  editRemove(
    collectionName: string,
    rowId: number,
    keysToBeRemoved: Array<string>
  ) {
    const { error } = editRemove.validate({ rowId, keysToBeRemoved });
    if (error) {
      throw new BadRequestError(`Invalid value ${error.message}`);
    }
    const collection = this.getCollection(collectionName);
    return collection?.editRemoveKey(rowId, keysToBeRemoved);
  }

  remove(collectionName: string, rowId: number) {
    const collection = this.getCollection(collectionName);
    return collection?.remove(rowId);
  }
  search(collectionName: string, document: Map<string, any>) {
    const collection = this.getCollection(collectionName);
    return collection?.search(document);
  }

  printAllRows() {
    console.log("Printing everything");
    for (const [key, value] of this.datastores) {
      this.datastores.forEach((d) => {
        d.printAll();
      });
    }
  }
}
