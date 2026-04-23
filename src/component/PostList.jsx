function PostList({ posts, deletePost, setEditPost }) {
  return (
    <div>
      <h2>Posts</h2>

      {posts.map((post) => (
        <div
          key={post.id}
          style={{
            border: "1px solid #ddd",
            margin: "10px",
            padding: "10px",
            borderRadius: "10px",
          }}
        >
          <h3>{post.title}</h3>
          <p>{post.body}</p>

          {post.image && (
            <img
              src={post.image}
              alt="post"
              style={{ width: "100%", borderRadius: "10px" }}
            />
          )}

          <div style={{ marginTop: "10px" }}>
            <button onClick={() => setEditPost(post)}>Edit</button>
            <button onClick={() => deletePost(post.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default PostList;