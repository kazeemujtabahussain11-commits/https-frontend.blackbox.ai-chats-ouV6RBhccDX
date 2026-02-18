'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/layout/Navbar';
import NewsFeed from '@/components/feed/NewsFeed';
import ProfilePage from '@/components/profile/ProfilePage';
import ChatPage from '@/components/chat/ChatPage';
import NotificationsPage from '@/components/notifications/NotificationsPage';
import AdminPanel from '@/components/admin/AdminPanel';

type TabType = 'feed' | 'profile' | 'chat' | 'notifications' | 'admin';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabType>('feed');
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="pt-16">
        {activeTab === 'feed' && <NewsFeed />}
        {activeTab === 'profile' && <ProfilePage />}
        {activeTab === 'chat' && <ChatPage />}
        {activeTab === 'notifications' && <NotificationsPage />}
        {activeTab === 'admin' && user?.isAdmin && <AdminPanel />}
      </main>
    </div>
  );
}
