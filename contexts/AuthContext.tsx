'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, userService, initializeStorage } from '@/lib/storage';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  signup: (email: string, password: string, name: string, username: string) => { success: boolean; error?: string };
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize storage and check for current user
    initializeStorage();
    const currentUser = userService.getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = (email: string, password: string): boolean => {
    const user = userService.getByEmail(email);
    if (user && user.password === password) {
      setUser(user);
      userService.setCurrentUser(user);
      return true;
    }
    return false;
  };

  const signup = (email: string, password: string, name: string, username: string): { success: boolean; error?: string } => {
    // Validate email
    if (userService.getByEmail(email)) {
      return { success: false, error: 'Email already exists' };
    }

    // Validate username
    if (userService.getByUsername(username)) {
      return { success: false, error: 'Username already taken' };
    }

    const newUser = userService.create({
      email,
      password,
      name,
      username,
      isAdmin: false,
    });

    setUser(newUser);
    userService.setCurrentUser(newUser);
    return { success: true };
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      // DEVELOPMENT MODE: Mock Google login
      // TODO: Replace with real Google OAuth when ready for production
      // See GOOGLE_AUTH_SETUP.md for production implementation
      
      // Simulate Google OAuth response
      const mockGoogleUser = {
        email: 'demo.google@example.com',
        name: 'Google User',
        googleId: 'google_' + Date.now(),
        avatar: 'https://placehold.co/100x100?text=G',
      };

      // Check if user already exists
      let existingUser = userService.getByEmail(mockGoogleUser.email);
      
      if (existingUser) {
        // Login existing user
        setUser(existingUser);
        userService.setCurrentUser(existingUser);
        return { success: true };
      } else {
        // Create new user from Google data
        const username = mockGoogleUser.email.split('@')[0] + '_' + Math.floor(Math.random() * 1000);
        const newUser = userService.create({
          email: mockGoogleUser.email,
          password: crypto.randomUUID(), // Random password for Google users
          name: mockGoogleUser.name,
          username,
          avatar: mockGoogleUser.avatar,
          isAdmin: false,
        });

        setUser(newUser);
        userService.setCurrentUser(newUser);
        return { success: true };
      }
    } catch (error) {
      console.error('[v0] Google login error:', error);
      return { success: false, error: 'Failed to login with Google' };
    }
  };

  const logout = () => {
    setUser(null);
    userService.setCurrentUser(null);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = userService.update(user.id, updates);
      if (updatedUser) {
        setUser(updatedUser);
        userService.setCurrentUser(updatedUser);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, loginWithGoogle, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
