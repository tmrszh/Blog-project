require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();


app.use(express.json()); 
app.use(express.static('public'));
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ DB Error:', err.message));

const blogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    body: { type: String, required: true },
    author: { type: String, default: "Anonymous" }
}, { timestamps: true }); 
const Blog = mongoose.model('Blog', blogSchema);

app.post('/blogs', async (req, res) => {
    try {
        const { title, body, author } = req.body;

 
        if (!title || !body) {
            return res.status(400).json({ error: "Title and Body are required" });
        }

        const blogData = {
            title,
            body,
            author: (author && author.trim() !== "") ? author : undefined
        };

        const blog = new Blog(blogData);
        await blog.save();
        res.status(201).json(blog);
    } catch (err) {
        res.status(500).json({ error: "Server Error: " + err.message });
    }
});

app.get('/blogs', async (req, res) => {
    try {
       
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json(blogs);
    } catch (err) {
        res.status(500).json({ error: "Could not fetch blogs" });
    }
});


app.put('/blogs/:id', async (req, res) => {
    try {
        const updated = await Blog.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } 
        );
        res.json(updated);
    } catch (err) { 
        res.status(500).json({ error: "Update failed" }); 
    }
});

app.delete('/blogs/:id', async (req, res) => {
    try {
        await Blog.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) { 
        res.status(500).json({ error: "Delete failed" }); 
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));