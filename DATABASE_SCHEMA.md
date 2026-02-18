# Complete Database Schema - Social Media Platform

## Overview
This document provides the complete database structure for both localStorage (current) and Firebase (future upgrade) implementations.

---

## Current Implementation: localStorage

### Storage Keys
```typescript
const STORAGE_KEYS = {
  // Core features
  USERS: 'social_users',
  POSTS: 'social_posts',
  COMMENTS: 'social_comments',
  NOTIFICATIONS: 'social_notifications',
  MESSAGES: 'social_messages',
  CONVERSATIONS: 'social_conversations',
  
  // Future features
  REELS: 'social_reels',
  GROUPS: 'social_groups',
  GROUP_POSTS: 'social_group_posts',
  PAGES: 'social_pages',
  PAGE_POSTS: 'social_page_posts',
  PRODUCTS: 'social_products',
  ADS: 'social_ads',
  AD_CAMPAIGNS: 'social_ad_campaigns',
  
  // Metadata
  CURRENT_USER: 'social_current_user',
  SETTINGS: 'social_settings'
};
```

### Core Schemas (Current MVP)

#### 1. User Schema
```typescript
interface User {
  id: string;                    // Unique user ID
  email: string;                 // Email (unique)
  password: string;              // Hashed password
  name: string;                  // Full name
  username: string;              // Username (unique)
  bio: string;                   // Profile bio
  profileImage: string;          // Profile picture URL
  coverImage: string;            // Cover photo URL
  isAdmin: boolean;              // Admin flag
  followers: string[];           // Array of user IDs
  following: string[];           // Array of user IDs
  createdAt: string;             // ISO date string
  updatedAt: string;             // ISO date string
  lastSeen: string;              // ISO date string
  isOnline: boolean;             // Online status
  
  // Optional fields for future features
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  location?: string;
  interests?: string[];
  verified?: boolean;
}

// Example
{
  "id": "user_123",
  "email": "john@example.com",
  "password": "hashed_password",
  "name": "John Doe",
  "username": "johndoe",
  "bio": "Software developer | Coffee lover",
  "profileImage": "https://placehold.co/200x200",
  "coverImage": "https://placehold.co/1200x300",
  "isAdmin": false,
  "followers": ["user_456", "user_789"],
  "following": ["user_456"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-02-17T14:20:00Z",
  "lastSeen": "2024-02-17T14:20:00Z",
  "isOnline": true
}
```

#### 2. Post Schema
```typescript
interface Post {
  id: string;                    // Unique post ID
  userId: string;                // Author user ID
  content: string;               // Post text content
  imageUrl?: string;             // Optional image URL
  likes: string[];               // Array of user IDs who liked
  comments: Comment[];           // Array of comments
  shares: number;                // Share count
  createdAt: string;             // ISO date string
  updatedAt: string;             // ISO date string
  
  // Optional fields
  location?: string;
  feeling?: string;
  taggedUsers?: string[];
  visibility?: 'public' | 'friends' | 'private';
}

interface Comment {
  id: string;
  userId: string;
  content: string;
  likes: string[];
  createdAt: string;
}

// Example
{
  "id": "post_001",
  "userId": "user_123",
  "content": "Beautiful sunset today! 🌅",
  "imageUrl": "https://placehold.co/800x600",
  "likes": ["user_456", "user_789", "user_012"],
  "comments": [
    {
      "id": "comment_001",
      "userId": "user_456",
      "content": "Stunning view!",
      "likes": ["user_123"],
      "createdAt": "2024-02-17T15:00:00Z"
    }
  ],
  "shares": 2,
  "createdAt": "2024-02-17T14:00:00Z",
  "updatedAt": "2024-02-17T15:00:00Z",
  "visibility": "public"
}
```

#### 3. Conversation Schema
```typescript
interface Conversation {
  id: string;                    // Unique conversation ID
  participants: string[];        // Array of user IDs (always 2 for 1-on-1)
  lastMessage: string;           // Last message text
  lastMessageTime: string;       // ISO date string
  unreadCount: Record<string, number>; // Unread count per user
  createdAt: string;
}

// Example
{
  "id": "conv_001",
  "participants": ["user_123", "user_456"],
  "lastMessage": "See you tomorrow!",
  "lastMessageTime": "2024-02-17T16:30:00Z",
  "unreadCount": {
    "user_123": 0,
    "user_456": 3
  },
  "createdAt": "2024-02-15T10:00:00Z"
}
```

#### 4. Message Schema
```typescript
interface Message {
  id: string;                    // Unique message ID
  conversationId: string;        // Parent conversation ID
  senderId: string;              // Sender user ID
  receiverId: string;            // Receiver user ID
  content: string;               // Message text
  isRead: boolean;               // Read status
  createdAt: string;             // ISO date string
  
  // Optional fields
  imageUrl?: string;
  replyTo?: string;              // ID of message being replied to
}

// Example
{
  "id": "msg_001",
  "conversationId": "conv_001",
  "senderId": "user_123",
  "receiverId": "user_456",
  "content": "Hey! How are you?",
  "isRead": true,
  "createdAt": "2024-02-17T16:00:00Z"
}
```

#### 5. Notification Schema
```typescript
interface Notification {
  id: string;                    // Unique notification ID
  userId: string;                // Recipient user ID
  type: 'like' | 'comment' | 'follow' | 'message';
  fromUserId: string;            // User who triggered notification
  postId?: string;               // Related post ID (for likes/comments)
  message: string;               // Notification message
  isRead: boolean;               // Read status
  createdAt: string;             // ISO date string
}

// Example
{
  "id": "notif_001",
  "userId": "user_123",
  "type": "like",
  "fromUserId": "user_456",
  "postId": "post_001",
  "message": "Sarah liked your post",
  "isRead": false,
  "createdAt": "2024-02-17T15:30:00Z"
}
```

---

## Future Implementation: Firebase Firestore

### Collection Structure

```
/users/{userId}
/posts/{postId}
/posts/{postId}/comments/{commentId}
/conversations/{conversationId}
/conversations/{conversationId}/messages/{messageId}
/notifications/{notificationId}
/reels/{reelId}
/groups/{groupId}
/groups/{groupId}/posts/{postId}
/groups/{groupId}/members/{memberId}
/pages/{pageId}
/pages/{pageId}/posts/{postId}
/products/{productId}
/adCampaigns/{campaignId}
/adCampaigns/{campaignId}/ads/{adId}
```

### Firebase Schema Examples

#### Users Collection
```typescript
// Firestore: /users/{userId}
interface FirestoreUser {
  email: string;
  name: string;
  username: string;
  bio: string;
  profileImageUrl: string;
  coverImageUrl: string;
  isAdmin: boolean;
  followerCount: number;
  followingCount: number;
  postCount: number;
  verified: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastSeen: Timestamp;
  isOnline: boolean;
  
  // Additional fields
  dateOfBirth: string;
  gender: string;
  location: string;
  interests: string[];
  settings: {
    privacy: 'public' | 'friends' | 'private';
    emailNotifications: boolean;
    pushNotifications: boolean;
  };
}

// Subcollection: /users/{userId}/followers/{followerId}
interface Follower {
  userId: string;
  followedAt: Timestamp;
}

// Subcollection: /users/{userId}/following/{followingId}
interface Following {
  userId: string;
  followedAt: Timestamp;
}
```

#### Posts Collection
```typescript
// Firestore: /posts/{postId}
interface FirestorePost {
  userId: string;
  userName: string;
  userImage: string;
  content: string;
  imageUrls: string[];
  videoUrl?: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  viewCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  location?: string;
  feeling?: string;
  taggedUsers: string[];
  visibility: 'public' | 'friends' | 'private';
  isActive: boolean;
}

// Subcollection: /posts/{postId}/likes/{userId}
interface Like {
  userId: string;
  likedAt: Timestamp;
}

// Subcollection: /posts/{postId}/comments/{commentId}
interface FirestoreComment {
  userId: string;
  userName: string;
  userImage: string;
  content: string;
  likeCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  parentCommentId?: string; // For nested replies
}
```

#### Reels Collection (Future)
```typescript
// Firestore: /reels/{reelId}
interface FirestoreReel {
  userId: string;
  userName: string;
  userImage: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  duration: number;
  audioId?: string;
  audioName?: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  viewCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  hashtags: string[];
  location?: string;
  isActive: boolean;
}

// Subcollection: /reels/{reelId}/views/{viewId}
interface ReelView {
  userId: string;
  watchDuration: number;
  completionRate: number;
  viewedAt: Timestamp;
}
```

#### Groups Collection (Future)
```typescript
// Firestore: /groups/{groupId}
interface FirestoreGroup {
  name: string;
  description: string;
  coverImageUrl: string;
  privacy: 'public' | 'private';
  createdBy: string;
  adminIds: string[];
  moderatorIds: string[];
  memberCount: number;
  postCount: number;
  rules: string[];
  category: string;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Subcollection: /groups/{groupId}/members/{memberId}
interface GroupMember {
  userId: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: Timestamp;
  invitedBy?: string;
}

// Subcollection: /groups/{groupId}/posts/{postId}
interface GroupPost {
  userId: string;
  content: string;
  imageUrls: string[];
  likeCount: number;
  commentCount: number;
  isPinned: boolean;
  createdAt: Timestamp;
}
```

#### Marketplace Collection (Future)
```typescript
// Firestore: /products/{productId}
interface FirestoreProduct {
  sellerId: string;
  sellerName: string;
  sellerImage: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  subcategory: string;
  condition: 'new' | 'used' | 'refurbished';
  imageUrls: string[];
  location: {
    city: string;
    state: string;
    country: string;
    coordinates: GeoPoint;
  };
  status: 'available' | 'sold' | 'pending';
  viewCount: number;
  saveCount: number;
  tags: string[];
  shippingAvailable: boolean;
  meetupOnly: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Subcollection: /products/{productId}/reviews/{reviewId}
interface ProductReview {
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  images: string[];
  createdAt: Timestamp;
}
```

#### Ads Collection (Future)
```typescript
// Firestore: /adCampaigns/{campaignId}
interface FirestoreAdCampaign {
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
    startDate: Timestamp;
    endDate?: Timestamp;
  };
  targeting: {
    locations: string[];
    ageRange: { min: number; max: number };
    gender: string;
    interests: string[];
    behaviors: string[];
  };
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Subcollection: /adCampaigns/{campaignId}/ads/{adId}
interface FirestoreAd {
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
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  createdAt: Timestamp;
}
```

---

## Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }
    
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if isAdmin();
      
      match /followers/{followerId} {
        allow read: if isSignedIn();
        allow write: if isSignedIn();
      }
      
      match /following/{followingId} {
        allow read: if isSignedIn();
        allow write: if isSignedIn();
      }
    }
    
    // Posts collection
    match /posts/{postId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isOwner(resource.data.userId) || isAdmin();
      allow delete: if isOwner(resource.data.userId) || isAdmin();
      
      match /comments/{commentId} {
        allow read: if isSignedIn();
        allow create: if isSignedIn();
        allow update: if isOwner(resource.data.userId);
        allow delete: if isOwner(resource.data.userId) || isAdmin();
      }
      
      match /likes/{likeId} {
        allow read: if isSignedIn();
        allow write: if isSignedIn();
      }
    }
    
    // Conversations
    match /conversations/{conversationId} {
      allow read: if isSignedIn() && 
                     request.auth.uid in resource.data.participants;
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       request.auth.uid in resource.data.participants;
      
      match /messages/{messageId} {
        allow read: if isSignedIn() && 
                       request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants;
        allow create: if isSignedIn();
      }
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read: if isSignedIn() && 
                     request.auth.uid == resource.data.userId;
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       request.auth.uid == resource.data.userId;
      allow delete: if isSignedIn() && 
                       request.auth.uid == resource.data.userId;
    }
    
    // Reels
    match /reels/{reelId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isOwner(resource.data.userId) || isAdmin();
      allow delete: if isOwner(resource.data.userId) || isAdmin();
    }
    
    // Groups
    match /groups/{groupId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       (request.auth.uid in resource.data.adminIds || isAdmin());
      allow delete: if isAdmin();
      
      match /members/{memberId} {
        allow read: if isSignedIn();
        allow write: if isSignedIn();
      }
      
      match /posts/{postId} {
        allow read: if isSignedIn();
        allow create: if isSignedIn();
        allow update: if isOwner(resource.data.userId);
        allow delete: if isOwner(resource.data.userId) || isAdmin();
      }
    }
    
    // Products (Marketplace)
    match /products/{productId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isOwner(resource.data.sellerId) || isAdmin();
      allow delete: if isOwner(resource.data.sellerId) || isAdmin();
    }
    
    // Ad Campaigns
    match /adCampaigns/{campaignId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isOwner(resource.data.advertiserId) || isAdmin();
      allow delete: if isOwner(resource.data.advertiserId) || isAdmin();
      
      match /ads/{adId} {
        allow read: if isSignedIn();
        allow write: if isSignedIn();
      }
    }
  }
}
```

---

## Firebase Storage Structure

```
/users/{userId}/
  - profile.jpg
  - cover.jpg

/posts/{postId}/
  - image_1.jpg
  - image_2.jpg

/reels/{reelId}/
  - video.mp4
  - thumbnail.jpg

/products/{productId}/
  - image_1.jpg
  - image_2.jpg
  - image_3.jpg

/ads/{adId}/
  - creative_image.jpg
  - creative_video.mp4
```

---

## Indexes Required

### Firestore Composite Indexes

```javascript
// Posts ordered by creation date
Collection: posts
Fields: createdAt (Descending)

// User's posts
Collection: posts
Fields: userId (Ascending), createdAt (Descending)

// Posts by visibility
Collection: posts
Fields: visibility (Ascending), createdAt (Descending)

// Reels by hashtag
Collection: reels
Fields: hashtags (Array), createdAt (Descending)

// Products by category and price
Collection: products
Fields: category (Ascending), price (Ascending)

// Products by location
Collection: products
Fields: location.city (Ascending), createdAt (Descending)

// Group posts
Collection: groups/{groupId}/posts
Fields: isPinned (Descending), createdAt (Descending)

// Ad campaigns by status
Collection: adCampaigns
Fields: status (Ascending), createdAt (Descending)
```

---

## Migration Strategy (localStorage to Firebase)

### Step 1: Export localStorage Data
```typescript
function exportData() {
  const data = {
    users: JSON.parse(localStorage.getItem('social_users') || '[]'),
    posts: JSON.parse(localStorage.getItem('social_posts') || '[]'),
    messages: JSON.parse(localStorage.getItem('social_messages') || '[]'),
    // ... other collections
  };
  
  return data;
}
```

### Step 2: Import to Firebase
```typescript
import { collection, doc, setDoc } from 'firebase/firestore';

async function migrateToFirebase(data: any) {
  const db = getFirestore();
  
  // Migrate users
  for (const user of data.users) {
    await setDoc(doc(db, 'users', user.id), {
      ...user,
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt)
    });
  }
  
  // Migrate posts
  for (const post of data.posts) {
    await setDoc(doc(db, 'posts', post.id), {
      ...post,
      createdAt: new Date(post.createdAt),
      updatedAt: new Date(post.updatedAt)
    });
  }
  
  // ... migrate other collections
}
```

---

## Query Examples

### localStorage Queries
```typescript
// Get user's posts
function getUserPosts(userId: string): Post[] {
  const posts = JSON.parse(localStorage.getItem('social_posts') || '[]');
  return posts
    .filter((post: Post) => post.userId === userId)
    .sort((a: Post, b: Post) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

// Get news feed (following users' posts)
function getNewsFeed(currentUserId: string): Post[] {
  const users = JSON.parse(localStorage.getItem('social_users') || '[]');
  const currentUser = users.find((u: User) => u.id === currentUserId);
  const posts = JSON.parse(localStorage.getItem('social_posts') || '[]');
  
  return posts
    .filter((post: Post) => 
      currentUser.following.includes(post.userId) || 
      post.userId === currentUserId
    )
    .sort((a: Post, b: Post) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}
```

### Firebase Queries
```typescript
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

// Get user's posts
async function getUserPosts(userId: string) {
  const q = query(
    collection(db, 'posts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// Get news feed (requires separate queries)
async function getNewsFeed(currentUserId: string) {
  // Get user's following list
  const userDoc = await getDoc(doc(db, 'users', currentUserId));
  const followingIds = userDoc.data()?.following || [];
  
  // Get posts from followed users (batch queries)
  const posts = [];
  for (const followedId of followingIds) {
    const q = query(
      collection(db, 'posts'),
      where('userId', '==', followedId),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    const snapshot = await getDocs(q);
    posts.push(...snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }
  
  // Sort all posts by date
  return posts.sort((a, b) => b.createdAt - a.createdAt);
}
```

---

## Performance Optimization

### Denormalization Strategy
```typescript
// Instead of storing only userId in posts,
// also store user's name and image to avoid extra lookups

interface OptimizedPost {
  id: string;
  userId: string;
  userName: string;        // Denormalized
  userImage: string;       // Denormalized
  content: string;
  // ... other fields
}

// Update denormalized data when user profile changes
async function updateUserProfile(userId: string, updates: any) {
  // Update user document
  await updateDoc(doc(db, 'users', userId), updates);
  
  // Update all posts by this user
  const postsQuery = query(
    collection(db, 'posts'),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(postsQuery);
  
  const batch = writeBatch(db);
  snapshot.docs.forEach(doc => {
    batch.update(doc.ref, {
      userName: updates.name,
      userImage: updates.profileImageUrl
    });
  });
  await batch.commit();
}
```

This database schema provides a complete foundation for both current MVP (localStorage) and future scalable implementation (Firebase). The structure is designed to be flexible and extensible as new features are added.
