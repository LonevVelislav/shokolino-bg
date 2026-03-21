const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data.json");

let dataArray = [];

/**
 * Load data from file on startup
 */

function loadData() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    dataArray = JSON.parse(data);
    console.log("Data loaded from file:", dataArray);
  } catch (error) {
    console.error("Error loading data:", error);
    dataArray = [];
  }
}

/**
 * Save data to file
 */
function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(dataArray, null, 2), "utf8");
    console.log("Data saved to file");
  } catch (error) {
    console.error("Error saving data:", error);
  }
}

/**
 * Get all items
 */
function getAll() {
  return dataArray;
}

/**
 * Add new item
 */
function add(item) {
  dataArray.push(item);
  saveData();
  return { item, index: dataArray.length - 1 };
}

/**
 * Update item by index
 */
function update(index, item) {
  if (index >= 0 && index < dataArray.length) {
    dataArray[index] = item;
    saveData();
    return dataArray[index];
  }
  return null;
}

/**
 * Delete item by index
 */
function deleteByIndex(index) {
  if (index >= 0 && index < dataArray.length) {
    const deleted = dataArray.splice(index, 1);
    saveData();
    return deleted[0];
  }
  return null;
}

loadData();

module.exports = {
  getAll,
  add,
  update,
  deleteByIndex,
};
