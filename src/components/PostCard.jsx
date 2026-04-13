import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { deletePostFromDB, votePostInDB } from "../data/postsDB";
import CommentSection from "./CommentSection";
import { ThumbsUp, ThumbsDown, Edit2, FileText, Trash2, MessageSquare, ArrowRight, Calendar } from "lucide-react";
import { notify } from "../utils/toast";

export default function PostCard({ post, reloadFeed, isDetailView = false, compact = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(isDetailView);
  
  // Local state for optimistic updates
  const [localUpvotedBy, setLocalUpvotedBy] = useState(post.upvotedBy || []);
  const [localDownvotedBy, setLocalDownvotedBy] = useState(post.downvotedBy || []);
  const [isVoting, setIsVoting] = useState(false);
  
  // Sync local state with prop changes only when not actively voting
  useEffect(() => {
    if (!isVoting) {
      setLocalUpvotedBy(post.upvotedBy || []);
      setLocalDownvotedBy(post.downvotedBy || []);
    }
  }, [post.upvotedBy, post.downvotedBy, isVoting]); 

  const isOwner = user && user.id === post.authorId;
  const hasUpvoted = user && localUpvotedBy.includes(user.id);
  const hasDownvoted = user && localDownvotedBy.includes(user.id);
  const upvoteCount = localUpvotedBy.length;
  const downvoteCount = localDownvotedBy.length;

  const extractYTId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|live\/|shorts\/))([^&?]+)/);
    return match ? match[1].substring(0, 11) : null;
  };
  const ytId = extractYTId(post.link);

  const handleVote = async (type) => {
    if (!user) return notify.error("Please log in to vote!");
    if (isVoting) return; // Prevent double-clicking
    
    setIsVoting(true);
    
    // Optimistic update - update UI immediately
    const userId = user.id;
    let newUpvotedBy = [...localUpvotedBy];
    let newDownvotedBy = [...localDownvotedBy];
    
    if (type === 'upvote') {
      if (hasUpvoted) {
        // Remove upvote
        newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
      } else {
        // Add upvote and remove any downvote
        newUpvotedBy.push(userId);
        newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
      }
    } else if (type === 'downvote') {
      if (hasDownvoted) {
        // Remove downvote
        newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
      } else {
        // Add downvote and remove any upvote
        newDownvotedBy.push(userId);
        newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
      }
    }
    
    // Update local state immediately for instant UI feedback
    setLocalUpvotedBy(newUpvotedBy);
    setLocalDownvotedBy(newDownvotedBy);
    
    try {
      // Make API call in background
      await votePostInDB(post.id, type, userId);
    } catch (error) {
      // Revert optimistic update on error
      setLocalUpvotedBy(post.upvotedBy || []);
      setLocalDownvotedBy(post.downvotedBy || []);
      notify.error("Failed to update vote. Please try again.");
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = () => {
    notify.confirm("Are you sure you want to delete this post permanently?", async () => {
      await deletePostFromDB(post.id);
      if(reloadFeed) reloadFeed();
      notify.success("Post deleted successfully");
      if (isDetailView) navigate("/dashboard");
    });
  };

  if (!post) return null;

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      
      {ytId && !compact && (
        <a href={post.link} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
          <img src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`} alt="YouTube Video" style={{ width: '100%', height: '300px', objectFit: 'cover', transition: '0.3s' }} onMouseOver={e => e.currentTarget.style.opacity = '0.9'} onMouseOut={e => e.currentTarget.style.opacity = '1'} />
        </a>
      )}
      
      <div style={{ padding: '24px' }}>
        <div className="post-header">
          <div>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '1.6rem' }}>
              <Link to={`/post/${post.id}`} style={{ color: 'inherit' }}>{post.title}</Link>
            </h2>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.85rem', fontWeight: 600, flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--primary)', textTransform: 'uppercase' }}>{post.category}</span>
              <span style={{ opacity: 0.5 }}>•</span>
              <span>{post.authorName}</span>
              {post.date && (
                <>
                  <span style={{ opacity: 0.5 }}>•</span>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {post.date}</span>
                </>
              )}
              <span className="badge">{post.authorBadge}</span>
            </div>
          </div>
          
          {isOwner && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="icon-btn text-muted" onClick={() => navigate(`/edit/${post.id}`)}><Edit2 size={18}/></button>
              <button className="icon-btn" style={{ color: '#ef4444' }} onClick={handleDelete}><Trash2 size={18}/></button>
            </div>
          )}
        </div>

        <p style={{ lineHeight: '1.6', marginBottom: compact ? '10px' : '20px', whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
          {isDetailView ? post.content : compact ? `${post.content.substring(0, 120)}${post.content.length > 120 ? '...' : ''}` : `${post.content.substring(0, 250)}${post.content.length > 250 ? '...' : ''}`}
        </p>

        {post.attachedFile && post.attachedFile.isImage && !compact && (
          <img 
            src={post.attachedFile.dataUrl} 
            alt="Uploaded attachment" 
            style={{ 
              width: '100%', 
              height: 'auto', 
              maxWidth: '100%', 
              objectFit: 'contain', 
              borderRadius: '12px', 
              border: '1px solid var(--border-color)', 
              marginBottom: '20px',
              cursor: 'pointer'
            }} 
            onClick={() => window.open(post.attachedFile.dataUrl, '_blank')}
          />
        )}

        {post.attachedFile && !post.attachedFile.isImage && (
          <div className="file-attachment" style={{ marginBottom: compact ? '10px' : '20px' }}><FileText size={16} style={{ color: 'var(--primary)' }}/> {post.attachedFile.name}</div>
        )}

        {!compact ? (
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <button className="action-btn" onClick={() => handleVote('upvote')} style={{ color: hasUpvoted ? 'var(--primary)' : 'var(--text-muted)' }}><ThumbsUp size={18}/> {upvoteCount}</button>
            <button className="action-btn" onClick={() => handleVote('downvote')} style={{ color: hasDownvoted ? '#ef4444' : 'var(--text-muted)' }}><ThumbsDown size={18}/> {downvoteCount}</button>
            
            {!isDetailView && (
              <button className="action-btn" style={{ marginLeft: 'auto' }} onClick={() => setShowComments(!showComments)}><MessageSquare size={18}/> {post.comments?.length || 0} Comments</button>
            )}

            {!isDetailView && (
              <button className="action-btn" style={{ color: 'var(--primary)', marginLeft: showComments ? '0' : 'auto' }} onClick={() => navigate(`/post/${post.id}`)}>Read Full Post <ArrowRight size={16}/></button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <button className="action-btn" style={{ color: 'var(--primary)' }} onClick={() => navigate(`/post/${post.id}`)}>Open Full Post <ArrowRight size={16}/></button>
          </div>
        )}

        {showComments && !compact && <CommentSection post={post} reloadFeed={reloadFeed} />}
      </div>
    </div>
  );
}