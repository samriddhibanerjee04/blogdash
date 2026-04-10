// This targets localhost during testing. Vercel will overwrite this with your Render URL!
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const fetchPosts = async () => {
  try {
    const response = await fetch(`${API_URL}/posts?_sort=id&_order=desc`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching posts:", error);
    return [];
  }
};

export const savePost = async (postData) => {
  const newPost = {
    id: Date.now().toString(),
    ...postData,
    date: new Date().toLocaleDateString(),
    upvotedBy: [], 
    downvotedBy: [], 
    comments: []
  };
  await fetch(`${API_URL}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newPost)
  });
  return newPost;
};

export const editPostInDB = async (id, updatedData) => {
  await fetch(`${API_URL}/posts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData)
  });
};

export const deletePostFromDB = async (id) => {
  await fetch(`${API_URL}/posts/${id}`, { method: "DELETE" });
};

export const votePostInDB = async (postId, type, userId) => {
  const res = await fetch(`${API_URL}/posts/${postId}`);
  const post = await res.json();

  if (!post.upvotedBy) post.upvotedBy = [];
  if (!post.downvotedBy) post.downvotedBy = [];

  const hasUpvoted = post.upvotedBy.includes(userId);
  const hasDownvoted = post.downvotedBy.includes(userId);

  if (type === 'upvote') {
    if (hasUpvoted) post.upvotedBy = post.upvotedBy.filter(id => id !== userId);
    else { post.upvotedBy.push(userId); post.downvotedBy = post.downvotedBy.filter(id => id !== userId); }
  } else if (type === 'downvote') {
    if (hasDownvoted) post.downvotedBy = post.downvotedBy.filter(id => id !== userId);
    else { post.downvotedBy.push(userId); post.upvotedBy = post.upvotedBy.filter(id => id !== userId); }
  }

  await fetch(`${API_URL}/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ upvotedBy: post.upvotedBy, downvotedBy: post.downvotedBy })
  });
};

export const addCommentToPost = async (postId, comment) => {
  const res = await fetch(`${API_URL}/posts/${postId}`);
  const post = await res.json();
  
  if (!post.comments) post.comments = [];
  post.comments.push(comment);

  await fetch(`${API_URL}/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comments: post.comments })
  });
};