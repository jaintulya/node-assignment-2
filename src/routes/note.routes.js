const express = require('express');
const router = express.Router();
const controller = require('../controllers/note.controller');

router.post('/bulk', controller.createBulkNotes);
router.delete('/bulk', controller.deleteBulkNotes);

router.get('/category/:category', controller.getNotesByCategory);
router.get('/status/:isPinned', controller.getNotesByStatus);

router.get('/filter', controller.filterNotes);
router.get('/filter/pinned', controller.getPinnedNotes);
router.get('/filter/category', controller.filterByCategory);
router.get('/filter/date-range', controller.filterByDateRange);

router.post('/', controller.createNote);
router.get('/', controller.getAllNotes);
router.get('/:id/summary', controller.getNoteSummary);
router.get('/:id', controller.getNoteById);
router.put('/:id', controller.replaceNote);
router.patch('/:id', controller.updateNote);
router.delete('/:id', controller.deleteNote);

module.exports = router;
