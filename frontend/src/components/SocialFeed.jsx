import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import '../FeedMockup.css'; // Reusing existing styles

const fetchFeed = async () => {
  const { data } = await api.get('/feed');
  return data.data;
};

const likePost = async (postId) => {
  const { data } = await api.post(`/feed/${postId}/like`);
  return data;
};

export default function SocialFeed() {
  const queryClient = useQueryClient();
  
  const { data: posts, isLoading, isError, error } = useQuery({
    queryKey: ['feed'],
    queryFn: fetchFeed,
  });

  const likeMutation = useMutation({
    mutationFn: likePost,
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to like post');
    }
  });

  if (isLoading) return <div className="feed-status">Loading skate vibes...</div>;
  if (isError) return <div className="feed-status error">Error: {error.message}</div>;

  return (
    <div className="feed-container">
      <div className="feed-header">
        <h2>Skate Feed</h2>
        <button className="new-post-btn" onClick={() => toast('New post feature coming soon!')}>+</button>
      </div>

      <div className="posts-list">
        {posts?.map(post => (
          <article key={post.id} className="post-card">
            {/* Post Header */}
            <div className="post-header">
              <div className="user-info">
                <img src={post.user?.avatar || 'https://i.pravatar.cc/150?u=fallback'} alt={post.user?.username} className="avatar" />
                <span className="username">{post.user?.username}</span>
              </div>
              <MoreHorizontal size={20} className="icon-btn" />
            </div>

            {/* Media Content */}
            <div className="post-media">
              {post.mediaType === 'video' ? (
                <video src={post.mediaUrl} controls muted loop className="media-item" />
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
                <Heart 
                  size={24} 
                  className={`icon-btn ${likeMutation.isPending ? 'animating' : ''}`} 
                  onClick={() => likeMutation.mutate(post.id)}
                />
                <MessageCircle size={24} className="icon-btn" />
                <Share2 size={24} className="icon-btn" />
              </div>
              <div className="likes-count">{post.likes} likes</div>
            </div>

            {/* Caption */}
            <div className="post-caption">
              <strong>{post.user?.username}</strong> {post.caption}
            </div>
            
            <div className="post-comments-meta">
              View all {post.comments || 0} comments
            </div>
          </article>
        ))}
      </div>

      <style>{`
        .feed-status {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 200px;
          color: var(--color-text-muted);
          font-family: var(--font-body);
        }
        .feed-status.error {
          color: var(--color-danger);
        }
        .icon-btn.animating {
          transform: scale(1.2);
          color: var(--color-danger);
        }
      `}</style>
    </div>
  );
}
