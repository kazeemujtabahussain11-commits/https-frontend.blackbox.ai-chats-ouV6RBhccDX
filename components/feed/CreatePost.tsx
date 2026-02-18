'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { postService } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Image, Send } from 'lucide-react';

interface CreatePostProps {
  onPostCreated: () => void;
}

export default function CreatePost({ onPostCreated }: CreatePostProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!user || !content.trim()) return;

    postService.create({
      userId: user.id,
      content: content.trim(),
      image: imageUrl.trim() || undefined,
    });

    setContent('');
    setImageUrl('');
    setShowImageInput(false);
    onPostCreated();

    toast({
      title: 'Post created!',
      description: 'Your post has been shared',
    });
  };

  return (
    <Card className="shadow-md border-gray-200">
      <CardContent className="pt-6">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 space-y-3">
            <Textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[80px] resize-none border-gray-300"
            />
            {showImageInput && (
              <input
                type="text"
                placeholder="Image URL (optional)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowImageInput(!showImageInput)}
                className="text-gray-600"
              >
                <Image className="w-4 h-4 mr-2" />
                {showImageInput ? 'Remove Image' : 'Add Image'}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!content.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                size="sm"
              >
                <Send className="w-4 h-4 mr-2" />
                Post
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
