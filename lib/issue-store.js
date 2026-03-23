const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(process.cwd(), 'data');
const dataFile = path.join(dataDir, 'issues.json');

function ensureStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ projects: {} }, null, 2));
  }
}

function readStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2));
}

function resetStore() {
  writeStore({ projects: {} });
}

function getProjectIssues(project) {
  const store = readStore();
  return store.projects[project] || [];
}

function getIssues(project, filters = {}) {
  const issues = getProjectIssues(project);

  return issues.filter((issue) => {
    return Object.entries(filters).every(([key, value]) => {
      if (!(key in issue)) {
        return false;
      }

      return String(issue[key]) === String(value);
    });
  });
}

function createIssue(project, data) {
  const store = readStore();
  const createdOn = new Date().toISOString();
  const issue = {
    _id: crypto.randomUUID(),
    issue_title: data.issue_title,
    issue_text: data.issue_text,
    created_by: data.created_by,
    assigned_to: data.assigned_to || '',
    status_text: data.status_text || '',
    created_on: createdOn,
    updated_on: createdOn,
    open: true
  };

  if (!store.projects[project]) {
    store.projects[project] = [];
  }

  store.projects[project].push(issue);
  writeStore(store);
  return issue;
}

function updateIssue(project, id, fields) {
  const store = readStore();
  const issues = store.projects[project] || [];
  const issue = issues.find((entry) => entry._id === id);

  if (!issue) {
    return null;
  }

  Object.entries(fields).forEach(([key, value]) => {
    issue[key] = value;
  });
  issue.updated_on = new Date().toISOString();

  writeStore(store);
  return issue;
}

function deleteIssue(project, id) {
  const store = readStore();
  const issues = store.projects[project] || [];
  const initialLength = issues.length;

  store.projects[project] = issues.filter((issue) => issue._id !== id);

  if (store.projects[project].length === initialLength) {
    return false;
  }

  writeStore(store);
  return true;
}

module.exports = {
  createIssue,
  deleteIssue,
  getIssues,
  resetStore,
  updateIssue
};
