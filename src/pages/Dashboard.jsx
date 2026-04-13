import { useState, useEffect } from "react";
import { fetchPosts, savePost } from "../data/postsDB";
import { useAuth } from "../context/AuthContext";
import { notify } from "../utils/toast";
import PostCard from "../components/PostCard";
import { Search, Paperclip, Sparkles, FolderOpen } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Tech");
  const [link, setLink] = useState("");
  const [attachedFile, setAttachedFile] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const loadData = async () => {
    const data = await fetchPosts();
    // Ensure data is an array - API already returns posts in descending order (newest first)
    if (Array.isArray(data)) {
      setPosts(data); // Remove .reverse() since API already sorts newest first
    } else {
      setPosts([]);
      console.error("Expected array from fetchPosts, got:", data);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAttachedFile({ name: file.name, dataUrl: reader.result, isImage: file.type.startsWith("image/") });
    reader.readAsDataURL(file);
  };

  const handlePost = async () => {
    if (!title.trim() || !content.trim()) return notify.error("Title and content required!");
    
    try {
      await savePost({ title, content, category, link, attachedFile, authorId: user.id, authorName: user.name, authorBadge: user.badge });
      await loadData(); 
      setTitle(""); setContent(""); setLink(""); setAttachedFile(null);
      notify.success("Post published!");
    } catch (error) {
      console.error("Failed to save post:", error);
      notify.error("Failed to publish post. Please try again.");
    }
  };

  const executeSearch = () => setActiveSearch(searchInput);
  const clearSearch = () => { setSearchInput(""); setActiveSearch(""); setFilterCat("All"); };

  const filteredPosts = posts.filter(post => {
    const matchSearch = post.title.toLowerCase().includes(activeSearch.toLowerCase());
    const matchCat = filterCat === "All" || post.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="container">
      <div className="dashboard-grid">
        <div className="dashboard-left">
          
          <div className="search-filter-bar">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                placeholder="Search posts..." 
                value={searchInput} 
                onChange={e => setSearchInput(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && executeSearch()}
              />
            </div>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ width: '130px', padding: '14px' }}>
              <option>All</option>
              <option>Tech</option>
              <option>Lifestyle</option>
              <option>Education</option>
              <option>Gaming</option>
            </select>
            <button className="btn-primary" style={{ width: 'auto', padding: '0 20px' }} onClick={executeSearch}>Search</button>
            
            {/* The updated Clear button with the solid tint */}
            <button 
              className="btn-secondary" 
              style={{ 
                width: 'auto', 
                padding: '0 20px', 
                color: '#ef4444', 
                borderColor: 'rgba(239, 68, 68, 0.4)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)'
              }} 
              onClick={clearSearch}
            >
              Clear
            </button>
          </div>

          <div>
            <h3 style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <FolderOpen size={24} style={{ color: 'var(--primary)' }}/> Feed
            </h3>
            {filteredPosts.length === 0 ? (
              <div className="diag-card" style={{ textAlign: 'center', opacity: 0.6 }}><p>No posts found.</p></div>
            ) : (
              filteredPosts.map(post => <PostCard key={post.id} post={post} reloadFeed={loadData} />)
            )}
          </div>
          
        </div>

        <div className="dashboard-right">
          <div className="diag-card compact" style={{ position: 'sticky', top: '90px' }}>
            <h3 style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '20px', fontSize: '1.2rem' }}>
              <Sparkles size={20} style={{ color: 'var(--primary)' }}/> Create a Post
            </h3>
            
            <div className="form-group-refined" style={{ gap: '12px', marginBottom: 0 }}>
              <input placeholder="Post Title..." value={title} onChange={e => setTitle(e.target.value)} />
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option>Tech</option>
                <option>Lifestyle</option>
                <option>Education</option>
                <option>Gaming</option>
              </select>
              <textarea placeholder="Write your story... (Max 2000 words)" value={content} onChange={e => setContent(e.target.value)} style={{ minHeight: '160px' }} />
              <input type="url" placeholder="YouTube or external link..." value={link} onChange={e => setLink(e.target.value)} />
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 'bold', width: 'fit-content' }}>
                  <Paperclip size={16}/> 
                  <span style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {attachedFile ? attachedFile.name : 'Attach Image/File'}
                  </span>
                  <input type="file" style={{ display: 'none' }} accept="image/*,.pdf,.doc" onChange={handleFileUpload} />
                </label>
                <button className="btn-primary" onClick={handlePost}>Publish</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}