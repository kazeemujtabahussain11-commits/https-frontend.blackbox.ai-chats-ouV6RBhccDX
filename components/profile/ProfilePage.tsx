'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Post, postService, commentService } from '@/lib/storage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Edit2, Save, X } from 'lucide-react';
import PostCard from '@/components/feed/PostCard';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      const posts = postService.getByUserId(user.id);
      setUserPosts(posts);
    }
  }, [user]);

  const handleSave = () => {
    if (!name.trim() || !username.trim()) {
      toast({
        title: 'Error',
        description: 'Name and username are required',
        variant: 'destructive',
      });
      return;
    }

    updateProfile({ name, username, bio });
    setIsEditing(false);
    toast({
      title: 'Profile updated!',
      description: 'Your profile has been updated successfully',
    });
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setUsername(user?.username || '');
    setBio(user?.bio || '');
    setIsEditing(false);
  };

  const handleLike = (postId: string) => {
    if (!user) return;
    postService.toggleLike(postId, user.id);
    const posts = postService.getByUserId(user.id);
    setUserPosts(posts);
  };

  const handleComment = (postId: string, content: string) => {
    if (!user) return;
    commentService.create({
      postId,
      userId: user.id,
      content,
    });
    const posts = postService.getByUserId(user.id);
    setUserPosts(posts);
  };

  const handleDelete = (postId: string) => {
    postService.delete(postId);
    const posts = postService.getByUserId(user!.id);
    setUserPosts(posts);
    toast({
      title: 'Post deleted',
      description: 'Your post has been removed',
    });
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <Card className="shadow-lg border-gray-200">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-4xl font-bold text-blue-600">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <p className="text-blue-100">@{user.username}</p>
              </div>
            </div>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                variant="secondary"
                size="sm"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  className="min-h-[100px]"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} className="bg-gradient-to-r from-blue-600 to-indigo-600">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button onClick={handleCancel} variant="outline">
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <p className="text-gray-900">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Bio</p>
                <p className="text-gray-900">{user.bio || 'No bio yet'}</p>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Joined {new Date(user.createdAt).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">My Posts ({userPosts.length})</h2>
        {userPosts.length === 0 ? (
          <Card className="shadow-md border-gray-200">
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">You haven't posted anything yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {userPosts.map((post) => {
              const comments = commentService.getByPostId(post.id);
              return (
                <PostCard
                  key={post.id}
                  post={post}
                  author={user}
                  comments={comments}
                  currentUser={user}
                  onLike={handleLike}
                  onComment={handleComment}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
