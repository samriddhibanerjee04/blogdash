import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchPosts } from "../data/postsDB";
import PostCard from "../components/PostCard";
import { ArrowLeft } from "lucide-react";

export default function PostDetails() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  
  const loadPost = async () => {
    const data = await fetchPosts();
    const found = data.find((p) => p.id === id);
    setPost(found);
  };

  useEffect(() => { loadPost(); }, [id]);

  if (!post) return <div className="container"><div className="diag-card" style={{textAlign: 'center'}}><h2>Loading Post... 🐾</h2></div></div>;

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '24px', fontWeight: '600' }}><ArrowLeft size={18} /> Back to Dashboard</Link>
      <PostCard post={post} reloadFeed={loadPost} isDetailView={true} />
    </div>
  );
}