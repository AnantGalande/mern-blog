import { useState, useEffect, useCallback } from "react";

const API = "/api/blogs";

// ── Helpers ────────────────────────────────────────────────────────────────
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
}

// ── Sub-components ─────────────────────────────────────────────────────────

function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);
  return <div className="toast">{message}</div>;
}

function ComposeForm({ onCreated }) {
  const [title, setTitle]     = useState("");
  const [content, setContent] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Both title and content are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create post");
      const blog = await res.json();
      onCreated(blog);
      setTitle("");
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compose-box">
      <h3>Write a New Post</h3>
      {error && <div className="error-msg">{error}</div>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          placeholder="Enter post title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          placeholder="Write your post here…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Publishing…" : "Publish Post"}
        </button>
      </form>
    </div>
  );
}

function BlogCard({ blog, onUpdated, onDeleted }) {
  const [editing, setEditing]   = useState(false);
  const [title, setTitle]       = useState(blog.title);
  const [content, setContent]   = useState(blog.content);
  const [error, setError]       = useState("");
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Both fields are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API}/${blog._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Update failed");
      const updated = await res.json();
      onUpdated(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${blog.title}"?`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API}/${blog._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      onDeleted(blog._id);
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  const cancelEdit = () => {
    setTitle(blog.title);
    setContent(blog.content);
    setError("");
    setEditing(false);
  };

  return (
    <article className="blog-card">
      <div className="blog-card-meta">
        {formatDate(blog.createdAt)}
      </div>

      {!editing ? (
        <>
          <h3>{blog.title}</h3>
          <p>{blog.content}</p>
          <div className="btn-sm-group">
            <button className="btn btn-edit" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </>
      ) : (
        <div className="edit-form">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleUpdate}>
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label>Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
            />
            <div className="edit-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button className="btn btn-secondary" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [blogs, setBlogs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");
  const [toast, setToast]   = useState("");

  const showToast = (msg) => setToast(msg);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to load posts");
      setBlogs(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const handleCreated = (blog) => {
    setBlogs((prev) => [blog, ...prev]);
    showToast("Post published successfully!");
  };

  const handleUpdated = (updated) => {
    setBlogs((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    showToast("Post updated!");
  };

  const handleDeleted = (id) => {
    setBlogs((prev) => prev.filter((b) => b._id !== id));
    showToast("Post deleted.");
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  return (
    <>
      <header>
        <div className="masthead-label">The Daily Chronicle</div>
        <h1>MERN Blog</h1>
        <div className="masthead-date">{today}</div>
      </header>

      <main>
        {/* ── Create Form ── */}
        <ComposeForm onCreated={handleCreated} />

        {/* ── Posts List ── */}
        <div className="section-rule">
          <h2>All Posts ({blogs.length})</h2>
        </div>

        {error && <div className="error-msg">{error}</div>}

        {loading ? (
          <div className="loading">Loading posts…</div>
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✍️</div>
            <p>No posts yet. Be the first to write something!</p>
          </div>
        ) : (
          <div className="blog-list">
            {blogs.map((blog) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))}
          </div>
        )}
      </main>

      {toast && <Toast message={toast} onDone={() => setToast("")} />}
    </>
  );
}
