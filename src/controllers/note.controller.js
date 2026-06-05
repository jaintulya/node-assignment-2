const Note = require('../models/note.model');

// 1. POST /api/notes (Create Note)
exports.createNote = async (req, res) => {
    try {
        const { title, content, category, isPinned } = req.body;
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required", data: null });
        }
        const note = await Note.create({ title, content, category, isPinned });
        res.status(201).json({ success: true, message: "Note created successfully", data: note });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 2. POST /api/notes/bulk (Create bulk)
exports.createBulkNotes = async (req, res) => {
    try {
        const { notes } = req.body;
        if (!notes || !Array.isArray(notes) || notes.length === 0) {
            return res.status(400).json({ success: false, message: "notes array is required and cannot be empty", data: null });
        }
        const createdNotes = await Note.insertMany(notes);
        res.status(201).json({ success: true, message: `${createdNotes.length} notes created successfully`, data: createdNotes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 3. GET /api/notes (Get all)
exports.getAllNotes = async (req, res) => {
    try {
        const notes = await Note.find();
        res.status(200).json({ success: true, message: "Notes fetched successfully", count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 4. GET /api/notes/:id (Get by ID)
exports.getNoteById = async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: "Invalid note ID", data: null });
        }
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ success: false, message: "Note not found", data: null });
        }
        res.status(200).json({ success: true, message: "Note fetched successfully", data: note });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 5. PUT /api/notes/:id (Full replace)
exports.replaceNote = async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: "Invalid note ID", data: null });
        }
        const { title, content, category, isPinned } = req.body;
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required", data: null });
        }
        const note = await Note.findOneAndReplace(
            { _id: req.params.id },
            { title, content, category, isPinned },
            { new: true, runValidators: true, overwrite: true }
        );
        if (!note) {
            return res.status(404).json({ success: false, message: "Note not found", data: null });
        }
        res.status(200).json({ success: true, message: "Note replaced successfully", data: note });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 6. PATCH /api/notes/:id (Partial update)
exports.updateNote = async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: "Invalid note ID", data: null });
        }
        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, message: "No fields provided to update", data: null });
        }
        const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!note) {
            return res.status(404).json({ success: false, message: "Note not found", data: null });
        }
        res.status(200).json({ success: true, message: "Note updated successfully", data: note });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 7. DELETE /api/notes/:id (Delete single)
exports.deleteNote = async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: "Invalid note ID", data: null });
        }
        const note = await Note.findByIdAndDelete(req.params.id);
        if (!note) {
            return res.status(404).json({ success: false, message: "Note not found", data: null });
        }
        res.status(200).json({ success: true, message: "Note deleted successfully", data: null });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 8. DELETE /api/notes/bulk (Delete bulk)
exports.deleteBulkNotes = async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ success: false, message: "ids array is required and cannot be empty", data: null });
        }
        const result = await Note.deleteMany({ _id: { $in: ids } });
        res.status(200).json({ success: true, message: `${result.deletedCount} notes deleted successfully`, data: null });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 9. GET /api/notes/category/:category — Get by category
exports.getNotesByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const allowed = ["work", "personal", "study"];
        if (!allowed.includes(category)) {
            return res.status(400).json({ success: false, message: "Invalid category. Allowed: work, personal, study", data: null });
        }
        const notes = await Note.find({ category });
        if (notes.length === 0) {
            return res.status(404).json({ success: false, message: `No notes found for category: ${category}`, data: null });
        }
        res.status(200).json({ success: true, message: `Notes fetched for category: ${category}`, count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 10. GET /api/notes/status/:isPinned — Get by status (pinned status)
exports.getNotesByStatus = async (req, res) => {
    try {
        const isPinnedParam = req.params.isPinned;
        if (isPinnedParam !== "true" && isPinnedParam !== "false") {
            return res.status(400).json({ success: false, message: "isPinned must be true or false", data: null });
        }
        const isPinned = isPinnedParam === "true";
        const notes = await Note.find({ isPinned });
        const message = isPinned ? "Fetched all pinned notes" : "Fetched all unpinned notes";
        res.status(200).json({ success: true, message, count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 11. GET /api/notes/:id/summary — Get summary
exports.getNoteSummary = async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ success: false, message: "Invalid note ID", data: null });
        }
        const note = await Note.findById(req.params.id).select("title category isPinned createdAt");
        if (!note) {
            return res.status(404).json({ success: false, message: "Note not found", data: null });
        }
        res.status(200).json({ success: true, message: "Note summary fetched successfully", data: note });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 12. GET /api/notes/filter — General filter
exports.filterNotes = async (req, res) => {
    try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;
        if (req.query.isPinned !== undefined) filter.isPinned = req.query.isPinned === "true";
        
        const notes = await Note.find(filter);
        res.status(200).json({ success: true, message: "Notes fetched successfully", count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 13. GET /api/notes/filter/pinned — Get pinned notes
exports.getPinnedNotes = async (req, res) => {
    try {
        const filter = { isPinned: true };
        if (req.query.category) filter.category = req.query.category;
        
        const notes = await Note.find(filter);
        res.status(200).json({ success: true, message: "Pinned notes fetched successfully", count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 14. GET /api/notes/filter/category — Filter by category (query param)
exports.filterByCategory = async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) {
            return res.status(400).json({ success: false, message: "Query param 'name' is required", data: null });
        }
        const notes = await Note.find({ category: name });
        res.status(200).json({ success: true, message: `Notes filtered by category: ${name}`, count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};

// 15. GET /api/notes/filter/date-range — Filter by date range
exports.filterByDateRange = async (req, res) => {
    try {
        const { from, to } = req.query;
        if (!from || !to) {
            return res.status(400).json({ success: false, message: "Both 'from' and 'to' query params are required", data: null });
        }
        const filter = {
            createdAt: {
                $gte: new Date(from),
                $lte: new Date(to)
            }
        };
        const notes = await Note.find(filter);
        res.status(200).json({ success: true, message: `Notes fetched between ${from} and ${to}`, count: notes.length, data: notes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message, data: null });
    }
};
