'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Post, postService, commentService, userService, notificationService } from '@/lib/storage';
import CreatePost from './CreatePost';
import PostCard from './PostCard';

export default function NewsFeed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);

  const loadPosts = () => {
    const allPosts = postService.getAll().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setPosts(allPosts);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handlePostCreated = () => {
    loadPosts();
  };

  const handleLike = (postId: string) => {
    if (!user) return;
    
    const post = postService.getById(postId);
    if (!post) return;

    const wasLiked = post.likes.includes(user.id);
    postService.toggleLike(postId, user.id);

    // Create notification if liked and it's not user's own post
    if (!wasLiked && post.userId !== user.id) {
      notificationService.create({
        userId: post.userId,
        type: 'like',
        content: `${user.name} liked your post`,
        fromUserId: user.id,
        postId: postId,
      });
    }

    loadPosts();
  };

  const handleComment = (postId: string, content: string) => {
    if (!user) return;

    const post = postService.getById(postId);
    if (!post) return;

    commentService.create({
      postId,
      userId: user.id,
      content,
    });

    // Create notification if commenting on someone else's post
    if (post.userId !== user.id) {
      notificationService.create({
        userId: post.userId,
        type: 'comment',
        content: `${user.name} commented on your post`,
        fromUserId: user.id,
        postId: postId,
      });
    }

    loadPosts();
  };

  const handleDelete = (postId: string) => {
    postService.delete(postId);
    loadPosts();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <CreatePost onPostCreated={handlePostCreated} />
      
      {posts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow border border-gray-200">
          <p className="text-gray-500 text-lg mb-2">No posts yet</p>
          <p className="text-gray-400 text-sm">Be the first to share something!</p>
        </div>
      ) : (
        posts.map((post) => {
          const author = userService.getById(post.userId);
          const comments = commentService.getByPostId(post.id);
          
          return (
            <PostCard
              key={post.id}
              post={post}
              author={author}
              comments={comments}
              currentUser={user!}
              onLike={handleLike}
              onComment={handleComment}
              onDelete={handleDelete}
            />
          );
        })
      )}
    </div>
  );
}
