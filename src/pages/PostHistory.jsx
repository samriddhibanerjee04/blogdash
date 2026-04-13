import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchPosts } from "../data/postsDB";
import PostCard from "../components/PostCard";
import { History, Search, ArrowLeft } from "lucide-react";

export default function PostHistory() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const loadHistory = async () => {
    const data = await fetchPosts();
    setPosts(data); // Remove .reverse() since API already returns newest first
  };

  useEffect(() => { loadHistory(); }, []);

  if (!user) return null;

  const myHistory = posts
    .filter(post => post.authorId === user.id)
    .filter(post => post.title.toLowerCase().includes(searchTerm.toLowerCase()) || post.content.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '24px', fontWeight: '600' }}><ArrowLeft size={18} /> Back to Dashboard</Link>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <h2 style={{ display: 'flex', gap: '10px', alignItems: 'center', margin: 0 }}><History size={28} style={{ color: 'var(--primary)' }}/> Your Post History</h2>
        <div className="search-input-wrapper" style={{ flex: '0 1 300px' }}>
          <Search className="search-icon" size={16} style={{ top: '50%', transform: 'translateY(-50%)' }} />
          <input type="text" placeholder="Search your past posts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: '10px 16px 10px 40px', fontSize: '0.9rem' }} />
        </div>
      </div>

      <div className="feed">
        {myHistory.length === 0 ? (
          <div className="diag-card" style={{ textAlign: 'center', opacity: 0.6, padding: '60px 20px' }}><p style={{ margin: 0, fontSize: '1.1rem' }}>{searchTerm ? "No posts match your search." : "Your history is empty. Time to publish your first post!"}</p></div>
        ) : (
          myHistory.map(post => <PostCard key={post.id} post={post} reloadFeed={loadHistory} compact={true} />)
        )}
      </div>
    </div>
  );
}