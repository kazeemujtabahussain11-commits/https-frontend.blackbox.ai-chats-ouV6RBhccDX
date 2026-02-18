# Google Authentication Setup Guide for Connectra

## Current Implementation Status

The app currently uses a **mock Google authentication** for development purposes. When users click "Sign in with Google", it creates a demo Google user account locally.

## Production Implementation

To enable real Google Sign-In for production, follow these steps:

---

## Step 1: Create Google OAuth 2.0 Credentials

### 1.1 Go to Google Cloud Console
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Name it "Connectra" or your preferred name

### 1.2 Enable Google+ API
1. Go to **APIs & Services** > **Library**
2. Search for "Google+ API"
3. Click **Enable**

### 1.3 Configure OAuth Consent Screen
1. Go to **APIs & Services** > **OAuth consent screen**
2. Select **External** user type (unless you have Google Workspace)
3. Fill in the required information:
   - **App name**: Connectra
   - **User support email**: Your email
   - **App logo**: Upload your app logo (optional)
   - **Developer contact**: Your email
4. Add scopes:
   - `openid`
   - `profile`
   - `email`
5. Add test users (for testing mode)
6. Click **Save and Continue**

### 1.4 Create OAuth 2.0 Credentials
1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Select **Web application**
4. Configure:
   - **Name**: Connectra Web Client
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (for development)
     - `https://yourdomain.com` (for production)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google` (for development)
     - `https://yourdomain.com/api/auth/callback/google` (for production)
5. Click **Create**
6. **Save your Client ID and Client Secret** (you'll need these)

---

## Step 2: Install Required Dependencies

```bash
npm install @react-oauth/google
# or
yarn add @react-oauth/google
# or
pnpm add @react-oauth/google
```

---

## Step 3: Add Environment Variables

Create or update `.env.local` file in your project root:

```env
# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret_here
```

**Important**: Never commit `.env.local` to version control. Add it to `.gitignore`.

---

## Step 4: Update the Layout

Replace the mock implementation with the real Google OAuth provider.

**File: `/app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { GoogleOAuthProvider } from '@react-oauth/google'

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Connectra - Connect with Friends',
  description: 'A simple social media app to connect with friends and share moments',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''}>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </GoogleOAuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
```

---

## Step 5: Update Auth Context

Replace the mock Google login with real OAuth implementation.

**File: `/contexts/AuthContext.tsx`**

```tsx
const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    // This will be triggered by the GoogleLogin component
    // The actual OAuth flow is handled by @react-oauth/google
    return { success: true };
  } catch (error) {
    console.error('Google login error:', error);
    return { success: false, error: 'Failed to login with Google' };
  }
};

// Add a new function to handle the credential response
const handleGoogleCredentialResponse = async (credentialResponse: any): Promise<{ success: boolean; error?: string }> => {
  try {
    // Decode the JWT token to get user info
    const decoded = JSON.parse(atob(credentialResponse.credential.split('.')[1]));
    
    const googleUser = {
      email: decoded.email,
      name: decoded.name,
      googleId: decoded.sub,
      avatar: decoded.picture,
    };

    // Check if user already exists
    let existingUser = userService.getByEmail(googleUser.email);
    
    if (existingUser) {
      // Login existing user
      setUser(existingUser);
      userService.setCurrentUser(existingUser);
      return { success: true };
    } else {
      // Create new user from Google data
      const username = googleUser.email.split('@')[0] + '_' + Math.floor(Math.random() * 1000);
      const newUser = userService.create({
        email: googleUser.email,
        password: crypto.randomUUID(), // Random password for Google users
        name: googleUser.name,
        username,
        avatar: googleUser.avatar,
        isAdmin: false,
      });

      setUser(newUser);
      userService.setCurrentUser(newUser);
      return { success: true };
    }
  } catch (error) {
    console.error('Google credential processing error:', error);
    return { success: false, error: 'Failed to process Google credentials' };
  }
};
```

---

## Step 6: Update Login Page

Replace the mock button with the real Google Login button.

**File: `/components/auth/LoginPage.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Users, Mail, Lock, User as UserIcon } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const { login, signup, handleGoogleCredentialResponse } = useAuth();
  const { toast } = useToast();

  // ... existing handleSubmit code ...

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-950 dark:to-indigo-950 flex items-center justify-center p-4">
      {/* ... existing JSX ... */}
      
      <Card className="shadow-2xl border-0">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">{isLogin ? 'Welcome back' : 'Create account'}</CardTitle>
          <CardDescription>
            {isLogin ? 'Enter your credentials to login' : 'Fill in your details to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ... existing form fields ... */}
            
            <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              {isLogin ? 'Login' : 'Create Account'}
            </Button>
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-background text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={async (credentialResponse) => {
                const result = await handleGoogleCredentialResponse(credentialResponse);
                if (result.success) {
                  toast({
                    title: 'Welcome!',
                    description: 'Successfully signed in with Google',
                  });
                } else {
                  toast({
                    title: 'Google Sign-In failed',
                    description: result.error || 'Please try again',
                    variant: 'destructive',
                  });
                }
              }}
              onError={() => {
                toast({
                  title: 'Error',
                  description: 'Failed to sign in with Google',
                  variant: 'destructive',
                });
              }}
              useOneTap
              theme={/* isDarkMode ? 'filled_black' : */ 'outline'}
              size="large"
              text="continue_with"
              shape="rectangular"
            />
          </div>

          {/* ... rest of the component ... */}
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## Step 7: Security Considerations

### 7.1 Update User Model
Consider adding a field to track authentication method:

```tsx
export interface User {
  id: string;
  email: string;
  password: string; // Empty or random for Google users
  name: string;
  username: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
  isAdmin?: boolean;
  authProvider?: 'email' | 'google'; // New field
  googleId?: string; // New field for Google users
}
```

### 7.2 Validate Tokens on Backend (Recommended for Production)
For better security, validate Google tokens on the backend:

1. Create an API route: `/app/api/auth/google/route.ts`
2. Use `google-auth-library` to verify tokens server-side
3. Create/update user in your database
4. Return a session token

```bash
npm install google-auth-library
```

**Example API route:**

```tsx
// app/api/auth/google/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function POST(req: NextRequest) {
  try {
    const { credential } = await req.json();
    
    // Verify the token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Process user data
    const userData = {
      email: payload.email,
      name: payload.name,
      googleId: payload.sub,
      avatar: payload.picture,
    };

    // Here you would create/update user in your database
    // For now, we return the user data
    return NextResponse.json({ success: true, user: userData });
  } catch (error) {
    console.error('Google auth error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
```

---

## Step 8: Testing

### Development Testing
1. Start your development server: `npm run dev`
2. Go to `http://localhost:3000`
3. Click "Sign in with Google"
4. Use a test Google account (added in OAuth consent screen)

### Production Testing
1. Deploy your app to production
2. Update the authorized redirect URIs in Google Cloud Console
3. Test with real Google accounts

---

## Step 9: Publish to Production (Google OAuth)

### 9.1 Verify Your App
1. Go to **OAuth consent screen**
2. Click **Publish App**
3. Fill in the verification questionnaire (if required)
4. Submit for verification

**Note**: For apps with fewer than 100 users, verification is optional but recommended.

### 9.2 Remove Test Restrictions
Once published, your app can be used by any Google user.

---

## Troubleshooting

### Issue: "Access blocked: This app's request is invalid"
**Solution**: Check that your redirect URI in Google Console exactly matches your app URL.

### Issue: "popup_closed_by_user"
**Solution**: This happens when users close the popup. Handle this gracefully with a toast notification.

### Issue: Token validation fails
**Solution**: Ensure your server time is synchronized. JWT tokens are time-sensitive.

---

## Cost Analysis

| Service | Free Tier | Pricing |
|---------|-----------|---------|
| Google OAuth | Unlimited | Free |
| API Requests | 1M requests/month | Free for most apps |

**Estimated Cost**: $0/month for most small to medium apps.

---

## Migration from Mock to Real OAuth

When ready to switch from mock to production:

1. Follow Steps 1-7 above
2. Remove or comment out mock implementation code
3. Test thoroughly with test accounts
4. Deploy to production
5. Monitor for any authentication errors

---

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [React OAuth Google Library](https://www.npmjs.com/package/@react-oauth/google)
- [Next.js Authentication Guide](https://nextjs.org/docs/authentication)

---

## Support

For issues or questions:
1. Check Google Cloud Console logs
2. Review browser console for client-side errors
3. Test with multiple Google accounts
4. Verify all environment variables are set correctly

---

**Last Updated**: 2024
**Version**: 1.0
**Status**: Ready for Production Implementation
