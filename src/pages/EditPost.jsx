import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchPosts, editPostInDB } from "../data/postsDB";
import { useAuth } from "../context/AuthContext";
import { notify } from "../utils/toast";
import { ArrowLeft, Save } from "lucide-react";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Tech");
  const [link, setLink] = useState("");

  useEffect(() => {
    const loadPost = async () => {
      const data = await fetchPosts();
      const post = data.find(p => p.id === id);
      if (!post) { notify.error("Post not found!"); navigate("/dashboard"); return; }
      if (post.authorId !== user.id) { notify.error("Unauthorized!"); navigate("/dashboard"); return; }
      
      setTitle(post.title); setContent(post.content); setCategory(post.category); setLink(post.link || "");
    };
    loadPost();
  }, [id, navigate, user.id]);

  const handleUpdate = async () => {
    if (!title.trim() || !content.trim()) return notify.error("Title and content are required!");
    await editPostInDB(id, { title, content, category, link });
    notify.success("Post updated successfully!");
    navigate(`/post/${id}`);
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '24px', fontWeight: '600' }}><ArrowLeft size={18} /> Back to Dashboard</Link>
      <div className="diag-card">
        <h2 style={{ marginBottom: '24px' }}>Edit Post</h2>
        <div className="form-group-refined">
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <input placeholder="Post Title" value={title} onChange={e => setTitle(e.target.value)} style={{ flex: '1 1 200px' }} />
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '150px' }}><option>Tech</option><option>Lifestyle</option><option>Education</option><option>Gaming</option></select>
          </div>
          <textarea rows="8" placeholder="Edit your story..." value={content} onChange={e => setContent(e.target.value)} />
          <input type="url" placeholder="Update YouTube/External link" value={link} onChange={e => setLink(e.target.value)} />
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }} onClick={handleUpdate}><Save size={18}/> Save Changes</button>
        </div>
      </div>
    </div>
  );
}