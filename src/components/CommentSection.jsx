import { useState } from "react";
import { addCommentToPost } from "../data/postsDB";
import { useAuth } from "../context/AuthContext";
import { notify } from "../utils/toast";

export default function CommentSection({ post, reloadFeed }) {
  const { user } = useAuth();
  const [text, setText] = useState("");

  const handleAddComment = async () => {
    if (!text.trim()) return;
    const newComment = { id: Date.now().toString(), text, authorName: user.name, badge: user.badge, authorId: user.id };
    
    // Now it's async
    await addCommentToPost(post.id, newComment);
    if (reloadFeed) reloadFeed(); 
    setText("");
    notify.success("Comment added!");
  };

  const handleKeyPress = (e) => { if (e.key === 'Enter') handleAddComment(); };

  return (
    <div className="comments" style={{ marginTop: '20px', background: 'var(--bg-light)', padding: '16px', borderRadius: '12px' }}>
      <div className="comment-list" style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {post.comments?.length === 0 ? (
          <p style={{ opacity: 0.6, fontStyle: 'italic', fontSize: '0.9rem', textAlign: 'center' }}>No comments yet.</p>
        ) : (
          post.comments?.map((c) => (
            <div key={c.id} className="comment-bubble">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <strong style={{ fontSize: '0.85rem' }}>{c.authorName}</strong>
                {c.authorId === post.authorId && <span className="badge" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>{c.badge}</span>}
              </div>
              <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.4' }}>{c.text}</p>
            </div>
          ))
        )}
      </div>
      <div className="comment-input-row">
        <input placeholder="Add a comment..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKeyPress} />
        <button className="btn-inline" onClick={handleAddComment}>Post</button>
      </div>
    </div>
  );
}