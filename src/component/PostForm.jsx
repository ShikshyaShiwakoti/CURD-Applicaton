import { useEffect, useState } from "react";

function PostForm({ addPost, updatePost, editPost }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    if (editPost) {
      setTitle(editPost.title);
      setBody(editPost.body);
    }
  }, [editPost]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editPost) {
      updatePost({ ...editPost, title, body });
    } else {
      addPost({ title, body });
    }

    setTitle("");
    setBody("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <br />

      <textarea
        placeholder="Body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />

      <br />

      <button type="submit">
        {editPost ? "Update" : "Add"}
      </button>
    </form>
  );
}

export default PostForm;