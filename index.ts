import { Database } from "./src/controller/database";
async function main() {
  const database = Database.getInstance();
  // create collections
  const collection = "users";
  database.createCollection(collection, ["age"]); // 1
  const rowId1 =
    database.insert(collection, {
      name: "Aditya",
      age: 30,
    }) || 1;
  try {
    const rowId2 =
      database.insert(collection, {
        name: "zaheer",
        age: 31,
      }) || 1;
  } catch (err) {
    console.log(err);
  }

  console.log(rowId1);
  database.printAllRows();
  database.edit(collection, rowId1, { phone: "1234" });
  database.printAllRows();
  database.editRemove(collection, rowId1, ["name"]);
  database.printAllRows();
  // const searchMap = new Map();
  // searchMap.set("name", "zaheer");
  // console.log("search ", database.search(collection, searchMap));
  // database.remove(collection, 1);
  // database.printAllRows();
}

main();
