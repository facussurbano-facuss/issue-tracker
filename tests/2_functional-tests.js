const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
const { resetStore } = require('../lib/issue-store');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  const project = 'fcc-test-project';
  let issueId;

  suiteSetup(function() {
    resetStore();
  });

  test('Create an issue with every field: POST request to /api/issues/{project}', function(done) {
    chai.request(server)
      .post(`/api/issues/${project}`)
      .send({
        issue_title: 'Full issue',
        issue_text: 'Issue with all fields',
        created_by: 'Facu',
        assigned_to: 'QA',
        status_text: 'In QA'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Full issue');
        assert.equal(res.body.issue_text, 'Issue with all fields');
        assert.equal(res.body.created_by, 'Facu');
        assert.equal(res.body.assigned_to, 'QA');
        assert.equal(res.body.status_text, 'In QA');
        assert.equal(res.body.open, true);
        assert.property(res.body, '_id');
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'updated_on');
        issueId = res.body._id;
        done();
      });
  });

  test('Create an issue with only required fields: POST request to /api/issues/{project}', function(done) {
    chai.request(server)
      .post(`/api/issues/${project}`)
      .send({
        issue_title: 'Required issue',
        issue_text: 'Only required fields',
        created_by: 'Facu'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Required issue');
        assert.equal(res.body.issue_text, 'Only required fields');
        assert.equal(res.body.created_by, 'Facu');
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        done();
      });
  });

  test('Create an issue with missing required fields: POST request to /api/issues/{project}', function(done) {
    chai.request(server)
      .post(`/api/issues/${project}`)
      .send({
        issue_title: 'Missing fields'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'required field(s) missing' });
        done();
      });
  });

  test('View issues on a project: GET request to /api/issues/{project}', function(done) {
    chai.request(server)
      .get(`/api/issues/${project}`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 2);
        assert.property(res.body[0], '_id');
        assert.property(res.body[0], 'issue_title');
        done();
      });
  });

  test('View issues on a project with one filter: GET request to /api/issues/{project}', function(done) {
    chai.request(server)
      .get(`/api/issues/${project}?created_by=Facu`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 2);
        assert.isTrue(res.body.every((issue) => issue.created_by === 'Facu'));
        done();
      });
  });

  test('View issues on a project with multiple filters: GET request to /api/issues/{project}', function(done) {
    chai.request(server)
      .get(`/api/issues/${project}?created_by=Facu&open=true`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 2);
        assert.isTrue(res.body.every((issue) => issue.created_by === 'Facu' && issue.open === true));
        done();
      });
  });

  test('Update one field on an issue: PUT request to /api/issues/{project}', function(done) {
    chai.request(server)
      .put(`/api/issues/${project}`)
      .send({ _id: issueId, issue_text: 'Updated text' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully updated', _id: issueId });
        done();
      });
  });

  test('Update multiple fields on an issue: PUT request to /api/issues/{project}', function(done) {
    chai.request(server)
      .put(`/api/issues/${project}`)
      .send({ _id: issueId, issue_text: 'Updated again', status_text: 'Done', open: false })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully updated', _id: issueId });
        done();
      });
  });

  test('Update an issue with missing _id: PUT request to /api/issues/{project}', function(done) {
    chai.request(server)
      .put(`/api/issues/${project}`)
      .send({ issue_text: 'No id' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'missing _id' });
        done();
      });
  });

  test('Update an issue with no fields to update: PUT request to /api/issues/{project}', function(done) {
    chai.request(server)
      .put(`/api/issues/${project}`)
      .send({ _id: issueId })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'no update field(s) sent', _id: issueId });
        done();
      });
  });

  test('Update an issue with an invalid _id: PUT request to /api/issues/{project}', function(done) {
    chai.request(server)
      .put(`/api/issues/${project}`)
      .send({ _id: 'invalid-id', issue_text: 'Will fail' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'could not update', _id: 'invalid-id' });
        done();
      });
  });

  test('Delete an issue: DELETE request to /api/issues/{project}', function(done) {
    chai.request(server)
      .delete(`/api/issues/${project}`)
      .send({ _id: issueId })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully deleted', _id: issueId });
        done();
      });
  });

  test('Delete an issue with an invalid _id: DELETE request to /api/issues/{project}', function(done) {
    chai.request(server)
      .delete(`/api/issues/${project}`)
      .send({ _id: 'invalid-id' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'could not delete', _id: 'invalid-id' });
        done();
      });
  });

  test('Delete an issue with missing _id: DELETE request to /api/issues/{project}', function(done) {
    chai.request(server)
      .delete(`/api/issues/${project}`)
      .send({})
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'missing _id' });
        done();
      });
  });
});
