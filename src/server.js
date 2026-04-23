import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connect
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// Schema
const postSchema = new mongoose.Schema({
  name: String,
  avatar: String,
  text: String,
  image: String,
  likes: { type: Number, default: 0 },
  comments: [{ text: String }],
});

const Post = mongoose.model("Post", postSchema);

//
// GET posts
//
app.get("/posts", async (req, res) => {
  const posts = await Post.find().sort({ _id: -1 });
  res.json(posts);
});

//
// CREATE post
//
app.post("/posts", async (req, res) => {
  const newPost = new Post(req.body);
  await newPost.save();
  res.json(newPost);
});

//
// LIKE post
//
app.put("/posts/like/:id", async (req, res) => {
  const post = await Post.findById(req.params.id);
  post.likes += 1;
  await post.save();
  res.json(post);
});

//
// COMMENT
//
app.put("/posts/comment/:id", async (req, res) => {
  const post = await Post.findById(req.params.id);
  post.comments.push({ text: req.body.text });
  await post.save();
  res.json(post);
});

app.listen(5000, () => console.log("Server running on 5000"));