import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react'; // Assume lucide-react is added
// Assuming a CSS module or global styles for this
import './FeedMockup.css';

const MOCK_POSTS = [
  {
    id: 1,
    user: { name: "Coach Alex", avatar: "https://i.pravatar.cc/150?u=alex" },
    mediaUrl: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
    mediaType: "video",
    caption: "Landed the kickflip after 3 weeks of practice! #skate #progress",
    relatedTrick: "Kickflip",
    likes: 124,
    comments: 12
  },
  {
    id: 2,
    user: { name: "Sam (Student)", avatar: "https://i.pravatar.cc/150?u=sam" },
    mediaUrl: "https://images.unsplash.com/photo-1564982752979-3f7cb9a4ca47", // skateboarding image
    mediaType: "image",
    caption: "Sunset session at the park 🌅",
    relatedTrick: null,
    likes: 89,
    comments: 4
  }
];

export default function FeedMockup() {
  const [posts, setPosts] = useState(MOCK_POSTS);

  useEffect(() => {
    // Attempt to fetch real data from our backend
    fetch('http://localhost:10000/api/feed')
      .then(res => res.json())
      .then(data => {
        if (data && data.success && data.data.length > 0) {
          setPosts(data.data);
        }
      })
      .catch(err => console.log('Mockup mode active (backend unavailable).'));
      
    // Supabase Realtime fallback/hybrid (if backend websockets are used)
    // const subscription = supabase.channel('public:posts')...
  }, []);

  return (
    <div className="feed-container">
      <div className="feed-header">
        <h2>Skate Feed</h2>
        <button className="new-post-btn">+</button>
      </div>

      <div className="posts-list">
        {posts.map(post => (
          <article key={post.id} className="post-card">
            {/* Post Header */}
            <div className="post-header">
              <div className="user-info">
                <img src={post.user.avatar} alt={post.user.name} className="avatar" />
                <span className="username">{post.user.name}</span>
              </div>
              <MoreHorizontal size={20} className="icon-btn" />
            </div>

            {/* Media Content */}
            <div className="post-media">
              {post.mediaType === 'video' ? (
                <video src={post.mediaUrl} controls autoPlay muted loop className="media-item" />
              ) : (
                <img src={post.mediaUrl} alt="Post content" className="media-item" />
              )}
              
              {/* Overlay if linked to a CMS trick */}
              {post.relatedTrick && (
                <div className="trick-badge">
                  🏆 Verified Trick: {post.relatedTrick}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="post-actions">
              <div className="action-buttons">
                <Heart size={24} className="icon-btn" />
                <MessageCircle size={24} className="icon-btn" />
                <Share2 size={24} className="icon-btn" />
              </div>
              <div className="likes-count">{post.likes} likes</div>
            </div>

            {/* Caption */}
            <div className="post-caption">
              <strong>{post.user.name}</strong> {post.caption}
            </div>
            
            <div className="post-comments-meta">
              View all {post.comments} comments
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
