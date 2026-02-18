// LocalStorage Service for Social Media App

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  username: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
  isAdmin?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  image?: string;
  likes: string[]; // Array of user IDs
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'message' | 'follow';
  content: string;
  fromUserId: string;
  postId?: string;
  read: boolean;
  createdAt: string;
}

const USERS_KEY = 'social_users';
const POSTS_KEY = 'social_posts';
const COMMENTS_KEY = 'social_comments';
const MESSAGES_KEY = 'social_messages';
const NOTIFICATIONS_KEY = 'social_notifications';
const CURRENT_USER_KEY = 'social_current_user';

// User Operations
export const userService = {
  getAll: (): User[] => {
    try {
      const item = localStorage.getItem(USERS_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  },

  getById: (id: string): User | undefined => {
    const users = userService.getAll();
    return users.find(user => user.id === id);
  },

  getByEmail: (email: string): User | undefined => {
    const users = userService.getAll();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
  },

  getByUsername: (username: string): User | undefined => {
    const users = userService.getAll();
    return users.find(user => user.username.toLowerCase() === username.toLowerCase());
  },

  create: (user: Omit<User, 'id' | 'createdAt'>): User => {
    const users = userService.getAll();
    const newUser: User = {
      ...user,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
  },

  update: (id: string, updates: Partial<User>): User | null => {
    const users = userService.getAll();
    const index = users.findIndex(user => user.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return users[index];
  },

  delete: (id: string): boolean => {
    const users = userService.getAll();
    const filtered = users.filter(user => user.id !== id);
    if (filtered.length === users.length) return false;
    localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
    return true;
  },

  getCurrentUser: (): User | null => {
    try {
      const item = localStorage.getItem(CURRENT_USER_KEY);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },
};

// Post Operations
export const postService = {
  getAll: (): Post[] => {
    try {
      const item = localStorage.getItem(POSTS_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  },

  getById: (id: string): Post | undefined => {
    const posts = postService.getAll();
    return posts.find(post => post.id === id);
  },

  getByUserId: (userId: string): Post[] => {
    const posts = postService.getAll();
    return posts.filter(post => post.userId === userId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  create: (post: Omit<Post, 'id' | 'createdAt' | 'likes'>): Post => {
    const posts = postService.getAll();
    const newPost: Post = {
      ...post,
      id: crypto.randomUUID(),
      likes: [],
      createdAt: new Date().toISOString(),
    };
    posts.push(newPost);
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    return newPost;
  },

  update: (id: string, updates: Partial<Post>): Post | null => {
    const posts = postService.getAll();
    const index = posts.findIndex(post => post.id === id);
    if (index === -1) return null;
    
    posts[index] = { ...posts[index], ...updates };
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    return posts[index];
  },

  delete: (id: string): boolean => {
    const posts = postService.getAll();
    const filtered = posts.filter(post => post.id !== id);
    if (filtered.length === posts.length) return false;
    localStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
    return true;
  },

  toggleLike: (postId: string, userId: string): Post | null => {
    const post = postService.getById(postId);
    if (!post) return null;

    const likes = post.likes.includes(userId)
      ? post.likes.filter(id => id !== userId)
      : [...post.likes, userId];

    return postService.update(postId, { likes });
  },
};

// Comment Operations
export const commentService = {
  getAll: (): Comment[] => {
    try {
      const item = localStorage.getItem(COMMENTS_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  },

  getByPostId: (postId: string): Comment[] => {
    const comments = commentService.getAll();
    return comments.filter(comment => comment.postId === postId).sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  },

  create: (comment: Omit<Comment, 'id' | 'createdAt'>): Comment => {
    const comments = commentService.getAll();
    const newComment: Comment = {
      ...comment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    comments.push(newComment);
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
    return newComment;
  },

  delete: (id: string): boolean => {
    const comments = commentService.getAll();
    const filtered = comments.filter(comment => comment.id !== id);
    if (filtered.length === comments.length) return false;
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(filtered));
    return true;
  },
};

// Message Operations
export const messageService = {
  getAll: (): ChatMessage[] => {
    try {
      const item = localStorage.getItem(MESSAGES_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  },

  getConversation: (userId1: string, userId2: string): ChatMessage[] => {
    const messages = messageService.getAll();
    return messages.filter(msg => 
      (msg.senderId === userId1 && msg.receiverId === userId2) ||
      (msg.senderId === userId2 && msg.receiverId === userId1)
    ).sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  },

  getConversations: (userId: string): { user: User; lastMessage: ChatMessage }[] => {
    const messages = messageService.getAll();
    const userMessages = messages.filter(msg => 
      msg.senderId === userId || msg.receiverId === userId
    );

    const conversationMap = new Map<string, ChatMessage>();
    
    userMessages.forEach(msg => {
      const otherUserId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const existing = conversationMap.get(otherUserId);
      
      if (!existing || new Date(msg.createdAt) > new Date(existing.createdAt)) {
        conversationMap.set(otherUserId, msg);
      }
    });

    const conversations: { user: User; lastMessage: ChatMessage }[] = [];
    conversationMap.forEach((lastMessage, otherUserId) => {
      const user = userService.getById(otherUserId);
      if (user) {
        conversations.push({ user, lastMessage });
      }
    });

    return conversations.sort((a, b) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  },

  create: (message: Omit<ChatMessage, 'id' | 'createdAt' | 'read'>): ChatMessage => {
    const messages = messageService.getAll();
    const newMessage: ChatMessage = {
      ...message,
      id: crypto.randomUUID(),
      read: false,
      createdAt: new Date().toISOString(),
    };
    messages.push(newMessage);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    return newMessage;
  },

  markAsRead: (userId: string, otherUserId: string): void => {
    const messages = messageService.getAll();
    const updated = messages.map(msg => {
      if (msg.receiverId === userId && msg.senderId === otherUserId && !msg.read) {
        return { ...msg, read: true };
      }
      return msg;
    });
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
  },

  getUnreadCount: (userId: string): number => {
    const messages = messageService.getAll();
    return messages.filter(msg => msg.receiverId === userId && !msg.read).length;
  },
};

// Notification Operations
export const notificationService = {
  getAll: (): Notification[] => {
    try {
      const item = localStorage.getItem(NOTIFICATIONS_KEY);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  },

  getByUserId: (userId: string): Notification[] => {
    const notifications = notificationService.getAll();
    return notifications.filter(notif => notif.userId === userId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  create: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification => {
    const notifications = notificationService.getAll();
    const newNotification: Notification = {
      ...notification,
      id: crypto.randomUUID(),
      read: false,
      createdAt: new Date().toISOString(),
    };
    notifications.push(newNotification);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    return newNotification;
  },

  markAsRead: (id: string): void => {
    const notifications = notificationService.getAll();
    const updated = notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    );
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  markAllAsRead: (userId: string): void => {
    const notifications = notificationService.getAll();
    const updated = notifications.map(notif => 
      notif.userId === userId ? { ...notif, read: true } : notif
    );
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  getUnreadCount: (userId: string): number => {
    const notifications = notificationService.getAll();
    return notifications.filter(notif => notif.userId === userId && !notif.read).length;
  },

  delete: (id: string): boolean => {
    const notifications = notificationService.getAll();
    const filtered = notifications.filter(notif => notif.id !== id);
    if (filtered.length === notifications.length) return false;
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filtered));
    return true;
  },
};

// Initialize with demo admin user if no users exist
export const initializeStorage = () => {
  const users = userService.getAll();
  if (users.length === 0) {
    userService.create({
      email: 'admin@social.com',
      password: 'admin123',
      name: 'Admin User',
      username: 'admin',
      bio: 'System Administrator',
      isAdmin: true,
    });
  }
};
