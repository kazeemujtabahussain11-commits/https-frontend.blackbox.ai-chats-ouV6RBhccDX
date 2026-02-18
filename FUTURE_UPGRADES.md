# Future Upgrades Guide - Instagram-like Features

## Overview
This document outlines the architecture, database structure, and implementation strategy for advanced social media features to transform your MVP into a full-featured platform like Instagram.

---

## Phase 1: Video Reels (Priority: High)

### Features
- Short-form vertical videos (15-90 seconds)
- Video recording/upload
- Video player with audio
- Swipe up/down navigation
- Like, comment, share on reels
- Reel-specific feed algorithm
- Trending reels section
- Audio library integration

### Database Schema Extension

```typescript
// Firestore Collections (Firebase)
interface Reel {
  id: string;
  userId: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  duration: number; // in seconds
  audioId?: string;
  audioName?: string;
  views: number;
  likes: string[]; // array of user IDs
  comments: Comment[];
  shares: number;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  hashtags: string[];
  location?: string;
  aspectRatio: '9:16' | '1:1';
}

interface Audio {
  id: string;
  name: string;
  artist: string;
  audioUrl: string;
  duration: number;
  thumbnailUrl: string;
  usageCount: number;
  category: string;
  createdAt: Date;
}

interface ReelView {
  id: string;
  reelId: string;
  userId: string;
  watchDuration: number; // seconds watched
  completionRate: number; // percentage
  viewedAt: Date;
}
```

### localStorage Schema (Web App)

```typescript
const STORAGE_KEYS = {
  REELS: 'social_reels',
  AUDIO_LIBRARY: 'social_audio',
  REEL_VIEWS: 'social_reel_views',
  TRENDING_REELS: 'social_trending_reels'
};

interface ReelData {
  id: string;
  userId: string;
  videoUrl: string; // Base64 or Blob URL
  thumbnailUrl: string;
  caption: string;
  duration: number;
  audioId?: string;
  views: number;
  likes: string[];
  comments: CommentData[];
  shares: number;
  createdAt: string;
  hashtags: string[];
}
```

### Component Structure

```
components/reels/
├── ReelsPage.tsx           # Main reels container
├── ReelPlayer.tsx          # Video player component
├── ReelControls.tsx        # Like, comment, share buttons
├── ReelsList.tsx           # Vertical scroll list
├── CreateReel.tsx          # Upload/record interface
├── AudioPicker.tsx         # Audio selection modal
├── ReelComments.tsx        # Comments drawer
├── TrendingReels.tsx       # Trending section
└── ReelCard.tsx            # Single reel display
```

### Implementation Steps

1. **Video Upload/Recording**
```tsx
// components/reels/CreateReel.tsx
'use client';

import { useState, useRef } from 'react';
import { Camera, Upload, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CreateReel() {
  const [recording, setRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 1080, height: 1920 },
        audio: true
      });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/mp4' });
        setVideoBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoBlob(file);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {!videoBlob ? (
        <>
          <Button onClick={recording ? stopRecording : startRecording}>
            <Camera className="w-4 h-4 mr-2" />
            {recording ? 'Stop Recording' : 'Record Video'}
          </Button>
          
          <label htmlFor="video-upload">
            <Button variant="outline" asChild>
              <span>
                <Upload className="w-4 h-4 mr-2" />
                Upload Video
              </span>
            </Button>
            <input
              id="video-upload"
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </>
      ) : (
        <div>
          <video
            ref={videoRef}
            src={URL.createObjectURL(videoBlob)}
            controls
            className="w-full rounded-lg"
          />
          {/* Add caption, audio selection, post button */}
        </div>
      )}
    </div>
  );
}
```

2. **Reel Player with Swipe Navigation**
```tsx
// components/reels/ReelPlayer.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Send, MoreVertical } from 'lucide-react';

interface ReelPlayerProps {
  reel: ReelData;
  onSwipeUp: () => void;
  onSwipeDown: () => void;
}

export function ReelPlayer({ reel, onSwipeUp, onSwipeDown }: ReelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [liked, setLiked] = useState(false);
  const touchStartY = useRef(0);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  }, [reel.id]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        onSwipeUp();
      } else {
        onSwipeDown();
      }
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div
      className="relative h-screen w-full bg-black"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <video
        ref={videoRef}
        src={reel.videoUrl}
        className="h-full w-full object-cover"
        loop
        playsInline
        onClick={togglePlay}
      />

      {/* Right sidebar controls */}
      <div className="absolute right-4 bottom-20 flex flex-col gap-6">
        <button
          onClick={() => setLiked(!liked)}
          className="flex flex-col items-center gap-1"
        >
          <Heart
            className={`w-8 h-8 ${liked ? 'fill-red-500 text-red-500' : 'text-white'}`}
          />
          <span className="text-white text-sm">{reel.likes.length}</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <MessageCircle className="w-8 h-8 text-white" />
          <span className="text-white text-sm">{reel.comments.length}</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <Send className="w-8 h-8 text-white" />
          <span className="text-white text-sm">{reel.shares}</span>
        </button>

        <button>
          <MoreVertical className="w-8 h-8 text-white" />
        </button>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-4 left-4 right-16 text-white">
        <h3 className="font-semibold mb-2">@{reel.userId}</h3>
        <p className="text-sm mb-2">{reel.caption}</p>
        {reel.audioId && (
          <div className="flex items-center gap-2 text-sm">
            <Music className="w-4 h-4" />
            <span>Original Audio</span>
          </div>
        )}
      </div>
    </div>
  );
}
```

### Video Storage Options

**For Web (localStorage approach):**
- Store small videos as Base64 (limit: ~5MB)
- Use IndexedDB for larger videos
- Recommend Firebase Storage for production

**For Firebase:**
```typescript
// Upload video to Firebase Storage
import { storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

async function uploadReelVideo(videoBlob: Blob, userId: string) {
  const fileName = `reels/${userId}/${Date.now()}.mp4`;
  const storageRef = ref(storage, fileName);
  
  const uploadTask = uploadBytesResumable(storageRef, videoBlob, {
    contentType: 'video/mp4'
  });

  return new Promise<string>((resolve, reject) => {
    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        console.log('Upload is ' + progress + '% done');
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      }
    );
  });
}
```

---

## Phase 2: Groups

### Features
- Create public/private groups
- Join/leave groups
- Group feed and posts
- Member management
- Group admins and moderators
- Group events
- File sharing in groups
- Group rules and description

### Database Schema

```typescript
interface Group {
  id: string;
  name: string;
  description: string;
  coverImageUrl: string;
  privacy: 'public' | 'private';
  createdBy: string;
  admins: string[];
  moderators: string[];
  members: string[];
  memberCount: number;
  postCount: number;
  rules: string[];
  category: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface GroupPost {
  id: string;
  groupId: string;
  userId: string;
  content: string;
  imageUrls: string[];
  likes: string[];
  comments: Comment[];
  isPinned: boolean;
  createdAt: Date;
}

interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: Date;
  invitedBy?: string;
}

interface GroupRequest {
  id: string;
  groupId: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: Date;
}
```

### Component Structure

```
components/groups/
├── GroupsPage.tsx          # Main groups listing
├── GroupCard.tsx           # Group preview card
├── GroupDetail.tsx         # Single group view
├── CreateGroup.tsx         # Create group modal
├── GroupFeed.tsx           # Group posts feed
├── GroupMembers.tsx        # Members list
├── GroupSettings.tsx       # Admin settings
├── JoinRequests.tsx        # Pending requests
└── GroupSearch.tsx         # Search groups
```

### Key Implementation

```tsx
// components/groups/GroupDetail.tsx
export function GroupDetail({ groupId }: { groupId: string }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [isMember, setIsMember] = useState(false);
  const { user } = useAuth();

  const handleJoinGroup = async () => {
    if (group?.privacy === 'public') {
      // Instant join
      const members = [...(group.members || []), user.id];
      // Update group in storage
    } else {
      // Send join request
      // Create request in storage
    }
  };

  return (
    <div>
      <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-500">
        <img src={group?.coverImageUrl} alt={group?.name} className="w-full h-full object-cover" />
      </div>
      
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{group?.name}</h1>
            <p className="text-gray-600">{group?.memberCount} members</p>
          </div>
          
          {!isMember && (
            <Button onClick={handleJoinGroup}>
              {group?.privacy === 'public' ? 'Join Group' : 'Request to Join'}
            </Button>
          )}
        </div>
        
        <p className="mt-4 text-gray-700">{group?.description}</p>
        
        {isMember && <GroupFeed groupId={groupId} />}
      </div>
    </div>
  );
}
```

---

## Phase 3: Pages (Business/Creator Pages)

### Features
- Create business/fan pages
- Page followers
- Page posts and content
- Page insights/analytics
- Call-to-action buttons
- Page categories
- Contact information
- Page verification badge

### Database Schema

```typescript
interface Page {
  id: string;
  name: string;
  username: string;
  category: 'business' | 'creator' | 'community' | 'brand';
  description: string;
  profileImageUrl: string;
  coverImageUrl: string;
  ownerId: string;
  admins: string[];
  followers: string[];
  followerCount: number;
  postCount: number;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  isVerified: boolean;
  ctaButton?: {
    label: string;
    action: 'website' | 'contact' | 'shop' | 'book';
    url?: string;
  };
  socialLinks: {
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface PagePost {
  id: string;
  pageId: string;
  content: string;
  imageUrls: string[];
  videoUrl?: string;
  linkPreview?: {
    url: string;
    title: string;
    description: string;
    image: string;
  };
  likes: string[];
  comments: Comment[];
  shares: number;
  reach: number;
  engagement: number;
  createdAt: Date;
}

interface PageInsights {
  pageId: string;
  date: Date;
  followers: number;
  newFollowers: number;
  postReach: number;
  postEngagement: number;
  profileViews: number;
  pageViews: number;
}
```

### Component Structure

```
components/pages/
├── PagesHome.tsx           # Pages discovery
├── CreatePage.tsx          # Create new page
├── PageDetail.tsx          # Single page view
├── PageFeed.tsx            # Page posts
├── PageSettings.tsx        # Page management
├── PageInsights.tsx        # Analytics dashboard
├── PageFollowers.tsx       # Follower list
└── PageCard.tsx            # Page preview card
```

---

## Phase 4: Marketplace

### Features
- List products for sale
- Product categories
- Search and filters
- Product details page
- Seller profiles
- Buyer-seller messaging
- Product reviews/ratings
- Saved products
- Location-based search

### Database Schema

```typescript
interface Product {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  currency: 'USD' | 'EUR' | 'INR';
  category: string;
  subcategory: string;
  condition: 'new' | 'used' | 'refurbished';
  imageUrls: string[];
  location: {
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  status: 'available' | 'sold' | 'pending';
  views: number;
  saves: string[];
  tags: string[];
  shippingAvailable: boolean;
  meetupOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface ProductReview {
  id: string;
  productId: string;
  reviewerId: string;
  rating: number; // 1-5
  comment: string;
  images: string[];
  createdAt: Date;
}

interface ProductInquiry {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  message: string;
  status: 'open' | 'answered' | 'closed';
  createdAt: Date;
}
```

### Component Structure

```
components/marketplace/
├── MarketplaceHome.tsx     # Main marketplace
├── ProductCard.tsx         # Product preview
├── ProductDetail.tsx       # Full product view
├── ListProduct.tsx         # Sell new product
├── ProductSearch.tsx       # Search & filters
├── SellerProfile.tsx       # Seller's products
├── SavedProducts.tsx       # Bookmarked items
└── ProductReviews.tsx      # Reviews section
```

### Key Features Implementation

```tsx
// components/marketplace/ProductDetail.tsx
export function ProductDetail({ productId }: { productId: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [saved, setSaved] = useState(false);
  const { user } = useAuth();

  const handleContactSeller = () => {
    // Open chat with seller
    // Navigate to chat with pre-filled message about the product
  };

  const handleSaveProduct = () => {
    // Add to saved products
    setSaved(!saved);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Image gallery */}
        <div>
          <img
            src={product?.imageUrls[0]}
            alt={product?.title}
            className="w-full rounded-lg"
          />
        </div>

        {/* Product info */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{product?.title}</h1>
          <p className="text-4xl font-bold text-green-600 mb-4">
            ${product?.price}
          </p>
          
          <div className="flex gap-4 mb-6">
            <Button onClick={handleContactSeller} className="flex-1">
              Contact Seller
            </Button>
            <Button
              variant="outline"
              onClick={handleSaveProduct}
              className={saved ? 'bg-blue-50' : ''}
            >
              {saved ? 'Saved' : 'Save'}
            </Button>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-700">{product?.description}</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Condition</h3>
              <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                {product?.condition}
              </span>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Location</h3>
              <p className="text-gray-700">
                {product?.location.city}, {product?.location.state}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## Phase 5: Ads System

### Features
- Create ad campaigns
- Ad targeting (demographics, interests, location)
- Ad formats (image, video, carousel)
- Budget and bidding
- Ad performance dashboard
- A/B testing
- Ad approval system
- Payment integration

### Database Schema

```typescript
interface AdCampaign {
  id: string;
  advertiserId: string;
  name: string;
  objective: 'awareness' | 'engagement' | 'conversions' | 'traffic';
  status: 'draft' | 'pending' | 'active' | 'paused' | 'completed';
  budget: {
    type: 'daily' | 'lifetime';
    amount: number;
    spent: number;
  };
  schedule: {
    startDate: Date;
    endDate?: Date;
  };
  targeting: {
    locations: string[];
    ageRange: { min: number; max: number };
    gender: 'all' | 'male' | 'female';
    interests: string[];
    behaviors: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

interface Ad {
  id: string;
  campaignId: string;
  format: 'image' | 'video' | 'carousel' | 'story';
  creative: {
    imageUrls?: string[];
    videoUrl?: string;
    headline: string;
    description: string;
    ctaButton: {
      text: string;
      url: string;
    };
  };
  status: 'pending' | 'approved' | 'rejected' | 'active';
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number; // click-through rate
    cpc: number; // cost per click
    cpm: number; // cost per thousand impressions
  };
  createdAt: Date;
}

interface AdImpression {
  id: string;
  adId: string;
  userId: string;
  action: 'view' | 'click' | 'conversion';
  timestamp: Date;
}
```

### Component Structure

```
components/ads/
├── AdsManager.tsx          # Main ads dashboard
├── CreateCampaign.tsx      # Campaign creation
├── AdCreative.tsx          # Ad design interface
├── AdTargeting.tsx         # Audience selection
├── AdBudget.tsx            # Budget settings
├── AdMetrics.tsx           # Performance charts
├── AdPreview.tsx           # Ad preview
└── AdsFeed.tsx             # Ads in user feed
```

### Ad Display in Feed

```tsx
// components/feed/AdPost.tsx
export function AdPost({ ad }: { ad: Ad }) {
  const handleAdClick = () => {
    // Track click
    // Navigate to destination URL
    window.open(ad.creative.ctaButton.url, '_blank');
  };

  const handleAdImpression = () => {
    // Track impression when ad becomes visible
    // Use Intersection Observer
  };

  return (
    <Card className="mb-4 border-l-4 border-blue-500">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-500">Sponsored</span>
        </div>

        {ad.format === 'image' && (
          <img
            src={ad.creative.imageUrls?.[0]}
            alt={ad.creative.headline}
            className="w-full rounded-lg mb-4"
          />
        )}

        <h3 className="font-bold text-lg mb-2">{ad.creative.headline}</h3>
        <p className="text-gray-700 mb-4">{ad.creative.description}</p>

        <Button onClick={handleAdClick} className="w-full">
          {ad.creative.ctaButton.text}
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Ad Targeting Algorithm

```typescript
// lib/adTargeting.ts
export function getEligibleAds(user: User, activeAds: Ad[]): Ad[] {
  return activeAds.filter(ad => {
    const campaign = getCampaignById(ad.campaignId);
    const targeting = campaign.targeting;

    // Check location
    if (targeting.locations.length > 0 && 
        !targeting.locations.includes(user.location)) {
      return false;
    }

    // Check age
    const userAge = calculateAge(user.dateOfBirth);
    if (userAge < targeting.ageRange.min || userAge > targeting.ageRange.max) {
      return false;
    }

    // Check gender
    if (targeting.gender !== 'all' && targeting.gender !== user.gender) {
      return false;
    }

    // Check interests (match at least one)
    if (targeting.interests.length > 0) {
      const hasMatchingInterest = targeting.interests.some(interest =>
        user.interests?.includes(interest)
      );
      if (!hasMatchingInterest) return false;
    }

    // Check budget remaining
    if (campaign.budget.spent >= campaign.budget.amount) {
      return false;
    }

    return true;
  });
}
```

---

## Implementation Roadmap

### Phase 1: Video Reels (4-6 weeks)
**Week 1-2:** Video upload/recording infrastructure
**Week 3-4:** Player and swipe navigation
**Week 5-6:** Audio library and effects

### Phase 2: Groups (3-4 weeks)
**Week 1-2:** Group creation and management
**Week 3-4:** Group feed and member features

### Phase 3: Pages (2-3 weeks)
**Week 1:** Page creation and profiles
**Week 2:** Page insights
**Week 3:** Polish and testing

### Phase 4: Marketplace (4-6 weeks)
**Week 1-2:** Product listing and search
**Week 3-4:** Product details and reviews
**Week 5-6:** Buyer-seller communication

### Phase 5: Ads System (6-8 weeks)
**Week 1-2:** Campaign creation
**Week 3-4:** Ad targeting engine
**Week 5-6:** Metrics and analytics
**Week 7-8:** Payment integration

---

## Cost Analysis

### Free Tier (Development)
- Firebase: 50K reads, 20K writes/day (free)
- localStorage: Unlimited (client-side)
- Vercel: Unlimited for personal projects

### Paid Tier (Production)

**Firebase Costs:**
- Storage: $0.026/GB/month
- Bandwidth: $0.12/GB
- Firestore: $0.06/100K reads, $0.18/100K writes
- Estimated: $25-100/month for 1K-10K users

**Video Storage (Reels):**
- Firebase Storage: ~$2.60/month per 100GB
- CDN Bandwidth: ~$12/month per 100GB transferred
- Estimated: $50-200/month for active video platform

**Total Monthly Costs:**
- Small (1K users): $50-150
- Medium (10K users): $150-500
- Large (100K users): $500-2000

---

## Performance Optimization

### Video Optimization
```typescript
// Compress video before upload
import { FFmpeg } from '@ffmpeg/ffmpeg';

async function compressVideo(videoBlob: Blob): Promise<Blob> {
  const ffmpeg = new FFmpeg();
  await ffmpeg.load();
  
  // Compress to 720p, 30fps
  // Add compression logic here
  
  return compressedBlob;
}
```

### Lazy Loading
```tsx
// Lazy load heavy components
const ReelsPage = dynamic(() => import('@/components/reels/ReelsPage'), {
  loading: () => <LoadingSpinner />
});

const Marketplace = dynamic(() => import('@/components/marketplace/MarketplaceHome'));
```

### Caching Strategy
```typescript
// Cache frequently accessed data
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const cache = new Map<string, { data: any; timestamp: number }>();

function getCached(key: string) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}
```

---

## Monetization Strategies

### 1. Premium Subscriptions
- Ad-free experience
- Verified badge
- Advanced analytics
- Priority support
- Price: $4.99-9.99/month

### 2. Ads Revenue
- Display ads in feed
- Sponsored content
- Video ads in reels
- Expected: $0.50-2.00 CPM (cost per thousand impressions)

### 3. Marketplace Fees
- Seller listing fees: $0.50/listing
- Transaction fees: 2-5% of sale
- Featured listings: $5-10

### 4. Business Pages
- Basic pages: Free
- Verified business: $9.99/month
- Advanced analytics: $19.99/month

---

## Security Considerations

### Content Moderation
```typescript
// Basic content filtering
const bannedWords = ['word1', 'word2'];

function moderateContent(content: string): boolean {
  const lowerContent = content.toLowerCase();
  return !bannedWords.some(word => lowerContent.includes(word));
}
```

### User Reporting
```typescript
interface Report {
  id: string;
  reporterId: string;
  reportedUserId?: string;
  reportedPostId?: string;
  reportedReelId?: string;
  reason: 'spam' | 'harassment' | 'inappropriate' | 'fake' | 'other';
  description: string;
  status: 'pending' | 'reviewed' | 'actioned';
  createdAt: Date;
}
```

### Rate Limiting
```typescript
// Prevent spam posting
const postLimits = new Map<string, number[]>();

function canUserPost(userId: string): boolean {
  const now = Date.now();
  const userPosts = postLimits.get(userId) || [];
  
  // Remove posts older than 1 hour
  const recentPosts = userPosts.filter(time => now - time < 3600000);
  
  // Max 10 posts per hour
  if (recentPosts.length >= 10) {
    return false;
  }
  
  postLimits.set(userId, [...recentPosts, now]);
  return true;
}
```

---

## Testing Strategy

### Unit Tests
```typescript
// Test ad targeting logic
describe('Ad Targeting', () => {
  it('should show ads matching user interests', () => {
    const user = { interests: ['tech', 'gaming'] };
    const ad = { targeting: { interests: ['gaming'] } };
    expect(isAdEligible(user, ad)).toBe(true);
  });

  it('should hide ads outside age range', () => {
    const user = { age: 25 };
    const ad = { targeting: { ageRange: { min: 30, max: 50 } } };
    expect(isAdEligible(user, ad)).toBe(false);
  });
});
```

### Integration Tests
```typescript
// Test reel creation flow
describe('Reel Creation', () => {
  it('should upload and create reel successfully', async () => {
    const videoBlob = new Blob(['test'], { type: 'video/mp4' });
    const reel = await createReel({
      userId: 'user1',
      videoBlob,
      caption: 'Test reel'
    });
    expect(reel.id).toBeDefined();
    expect(reel.videoUrl).toBeTruthy();
  });
});
```

---

## Analytics Implementation

### Track User Actions
```typescript
interface AnalyticsEvent {
  event: string;
  userId: string;
  properties: Record<string, any>;
  timestamp: Date;
}

function trackEvent(event: string, properties: Record<string, any>) {
  const analyticsEvent: AnalyticsEvent = {
    event,
    userId: getCurrentUser().id,
    properties,
    timestamp: new Date()
  };
  
  // Store in analytics collection
  saveAnalytics(analyticsEvent);
}

// Usage
trackEvent('reel_viewed', { reelId: 'reel123', duration: 15 });
trackEvent('product_viewed', { productId: 'prod456', price: 99.99 });
trackEvent('ad_clicked', { adId: 'ad789', campaignId: 'camp001' });
```

### Admin Analytics Dashboard
```tsx
export function AdminAnalytics() {
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    dailyActiveUsers: 0,
    reelsViewed: 0,
    productsListed: 0,
    adsRevenue: 0
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <MetricCard
        title="Total Users"
        value={metrics.totalUsers}
        trend="+12%"
      />
      <MetricCard
        title="Daily Active Users"
        value={metrics.dailyActiveUsers}
        trend="+8%"
      />
      <MetricCard
        title="Reels Viewed"
        value={metrics.reelsViewed}
        trend="+45%"
      />
    </div>
  );
}
```

---

## Conclusion

This upgrade path will transform your MVP into a full-featured social platform like Instagram. Implement features in phases based on user demand and feedback. Focus on core functionality first (Reels), then expand to community features (Groups, Pages), commerce (Marketplace), and finally monetization (Ads).

**Priority Order:**
1. Video Reels (highest user engagement)
2. Groups (community building)
3. Pages (creator/business features)
4. Marketplace (commerce enablement)
5. Ads System (revenue generation)

Start with one feature, perfect it, gather feedback, then move to the next. This iterative approach ensures quality and reduces development complexity.
