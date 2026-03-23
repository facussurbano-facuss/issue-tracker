'use strict';

const {
  createIssue,
  deleteIssue,
  getIssues,
  updateIssue
} = require('../lib/issue-store');

module.exports = function (app) {

  app.route('/api/issues/:project')
  
    .get(function (req, res){
      let project = req.params.project;
      return res.json(getIssues(project, req.query));
    })
    
    .post(function (req, res){
      let project = req.params.project;
      const {
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text
      } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      return res.json(createIssue(project, {
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text
      }));
    })
    
    .put(function (req, res){
      let project = req.params.project;
      const { _id, ...rawFields } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const updateFields = Object.entries(rawFields).reduce((acc, [key, value]) => {
        if (value !== '') {
          if (key === 'open') {
            acc[key] = value === true || value === 'true';
          } else {
            acc[key] = value;
          }
        }
        return acc;
      }, {});

      if (Object.keys(updateFields).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      const updated = updateIssue(project, _id, updateFields);

      if (!updated) {
        return res.json({ error: 'could not update', _id });
      }

      return res.json({ result: 'successfully updated', _id });
    })
    
    .delete(function (req, res){
      let project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const deleted = deleteIssue(project, _id);

      if (!deleted) {
        return res.json({ error: 'could not delete', _id });
      }
      
      return res.json({ result: 'successfully deleted', _id });
    });
    
};
