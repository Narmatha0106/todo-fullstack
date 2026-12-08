require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  },
  { timestamps: true }
);
const Todo = mongoose.model("Todo", todoSchema);

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ error: err.message });
  });

app.get("/api/todos", wrap(async (req, res) => {
  res.json(await Todo.find().sort({ createdAt: -1 }));
}));

app.post("/api/todos", wrap(async (req, res) => {
  const { title, priority } = req.body;
  res.status(201).json(await Todo.create({ title, priority }));
}));

app.delete("/api/todos", wrap(async (req, res) => {
  const r = await Todo.deleteMany({ completed: true });
  res.json({ deleted: r.deletedCount });
}));

app.put("/api/todos/:id", wrap(async (req, res) => {
  const update = {};
  for (const k of ["title", "completed", "priority"]) {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  }
  const todo = await Todo.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
}));

app.delete("/api/todos/:id", wrap(async (req, res) => {
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json({ id: req.params.id });
}));

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((e) => { console.error("MongoDB connection failed:", e.message); process.exit(1); });
