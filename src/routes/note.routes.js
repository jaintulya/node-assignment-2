const express = require('express');
const router = express.Router();
const controller = require('../controllers/note.controller');

router.post('/bulk', controller.createBulkNotes);
router.delete('/bulk', controller.deleteBulkNotes);

router.post('/', controller.createNote);
router.get('/', controller.getAllNotes);
router.get('/:id', controller.getNoteById);
router.put('/:id', controller.replaceNote);
router.patch('/:id', controller.updateNote);
router.delete('/:id', controller.deleteNote);

module.exports = router;
