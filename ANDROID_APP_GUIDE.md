# Simple Social Media Android App - Complete Development Guide

## Table of Contents
1. [Tech Stack Recommendation](#tech-stack-recommendation)
2. [App Architecture](#app-architecture)
3. [Database Structure](#database-structure)
4. [Folder Structure](#folder-structure)
5. [Feature Implementation Guide](#feature-implementation-guide)
6. [Firebase Setup](#firebase-setup)
7. [APK/AAB Generation](#apkaab-generation)
8. [Play Store Publishing](#play-store-publishing)
9. [Cost Analysis](#cost-analysis)
10. [Alternative: PWA Approach](#alternative-pwa-approach)

---

## Tech Stack Recommendation

### Primary Stack (Native Android)
```
Frontend: Kotlin + Jetpack Compose
Backend: Firebase (Auth, Firestore, Storage, Cloud Messaging)
State Management: ViewModel + Flow
Image Loading: Coil
Dependency Injection: Hilt
Build Tool: Gradle
```

### Why This Stack?
- **Low Cost**: Firebase free tier is generous (1GB storage, 10GB transfer/month)
- **Scalable**: Auto-scales with Firebase
- **Beginner Friendly**: Firebase handles backend complexity
- **Modern**: Jetpack Compose is the future of Android UI
- **Fast Development**: Pre-built authentication and database

---

## App Architecture

### MVVM (Model-View-ViewModel) Pattern

```
┌─────────────────────────────────────────┐
│           Jetpack Compose UI            │
│         (Screens/Composables)           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│            ViewModels                    │
│      (Business Logic & State)           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│          Repositories                    │
│      (Data Source Abstraction)          │
└──────────────┬──────────────────────────┘
               │
      ┌────────┴────────┐
      ▼                 ▼
┌──────────┐    ┌──────────────┐
│ Firebase │    │ Local Cache  │
│ Services │    │ (Room DB)    │
└──────────┘    └──────────────┘
```

---

## Database Structure

### Firebase Firestore Collections

#### 1. **users** Collection
```javascript
users/{userId}
{
  userId: "string",
  email: "string",
  displayName: "string",
  username: "string",
  bio: "string",
  profileImageUrl: "string",
  createdAt: timestamp,
  lastSeen: timestamp,
  fcmToken: "string", // For push notifications
  isAdmin: boolean
}
```

#### 2. **posts** Collection
```javascript
posts/{postId}
{
  postId: "string",
  userId: "string",
  userName: "string",
  userImage: "string",
  content: "string",
  imageUrl: "string", // Optional
  likesCount: number,
  commentsCount: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### 3. **likes** Collection
```javascript
likes/{likeId}
{
  likeId: "string",
  postId: "string",
  userId: "string",
  createdAt: timestamp
}

// Index: postId + userId (for quick lookup)
```

#### 4. **comments** Collection
```javascript
comments/{commentId}
{
  commentId: "string",
  postId: "string",
  userId: "string",
  userName: "string",
  userImage: "string",
  content: "string",
  createdAt: timestamp
}
```

#### 5. **chats** Collection
```javascript
chats/{chatId}
{
  chatId: "string",
  participants: ["userId1", "userId2"],
  lastMessage: "string",
  lastMessageTime: timestamp,
  unreadCount: {
    userId1: number,
    userId2: number
  }
}
```

#### 6. **messages** Subcollection
```javascript
chats/{chatId}/messages/{messageId}
{
  messageId: "string",
  senderId: "string",
  receiverId: "string",
  content: "string",
  createdAt: timestamp,
  isRead: boolean
}
```

#### 7. **notifications** Collection
```javascript
notifications/{notificationId}
{
  notificationId: "string",
  userId: "string", // Recipient
  type: "like" | "comment" | "message",
  fromUserId: "string",
  fromUserName: "string",
  fromUserImage: "string",
  postId: "string", // Optional
  message: "string",
  isRead: boolean,
  createdAt: timestamp
}
```

### Firebase Storage Structure
```
/profile-images/{userId}/{imageFile}
/post-images/{postId}/{imageFile}
```

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read all users but only write their own
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Posts - anyone can read, only owner can delete
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId 
                            || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Likes
    match /likes/{likeId} {
      allow read: if request.auth != null;
      allow create, delete: if request.auth.uid == request.resource.data.userId;
    }
    
    // Comments
    match /comments/{commentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow delete: if request.auth.uid == resource.data.userId;
    }
    
    // Chats - only participants can access
    match /chats/{chatId} {
      allow read, write: if request.auth.uid in resource.data.participants;
      
      match /messages/{messageId} {
        allow read, write: if request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.participants;
      }
    }
    
    // Notifications - only recipient can read
    match /notifications/{notificationId} {
      allow read, update: if request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

---

## Folder Structure

```
app/
├── src/
│   ├── main/
│   │   ├── java/com/yourcompany/socialapp/
│   │   │   ├── MainActivity.kt
│   │   │   │
│   │   │   ├── di/                          # Dependency Injection
│   │   │   │   ├── AppModule.kt
│   │   │   │   └── NetworkModule.kt
│   │   │   │
│   │   │   ├── data/                        # Data Layer
│   │   │   │   ├── model/
│   │   │   │   │   ├── User.kt
│   │   │   │   │   ├── Post.kt
│   │   │   │   │   ├── Comment.kt
│   │   │   │   │   ├── Like.kt
│   │   │   │   │   ├── Chat.kt
│   │   │   │   │   ├── Message.kt
│   │   │   │   │   └── Notification.kt
│   │   │   │   │
│   │   │   │   ├── repository/
│   │   │   │   │   ├── AuthRepository.kt
│   │   │   │   │   ├── UserRepository.kt
│   │   │   │   │   ├── PostRepository.kt
│   │   │   │   │   ├── ChatRepository.kt
│   │   │   │   │   └── NotificationRepository.kt
│   │   │   │   │
│   │   │   │   └── remote/
│   │   │   │       ├── FirebaseAuthService.kt
│   │   │   │       ├── FirestoreService.kt
│   │   │   │       └── FirebaseStorageService.kt
│   │   │   │
│   │   │   ├── domain/                      # Business Logic
│   │   │   │   ├── usecase/
│   │   │   │   │   ├── auth/
│   │   │   │   │   ├── post/
│   │   │   │   │   ├── chat/
│   │   │   │   │   └── notification/
│   │   │   │   │
│   │   │   │   └── util/
│   │   │   │       ├── Resource.kt
│   │   │   │       └── Constants.kt
│   │   │   │
│   │   │   ├── presentation/                # UI Layer
│   │   │   │   ├── navigation/
│   │   │   │   │   ├── NavGraph.kt
│   │   │   │   │   └── Screen.kt
│   │   │   │   │
│   │   │   │   ├── auth/
│   │   │   │   │   ├── LoginScreen.kt
│   │   │   │   │   ├── SignupScreen.kt
│   │   │   │   │   └── AuthViewModel.kt
│   │   │   │   │
│   │   │   │   ├── home/
│   │   │   │   │   ├── HomeScreen.kt
│   │   │   │   │   ├── NewsFeedScreen.kt
│   │   │   │   │   └── HomeViewModel.kt
│   │   │   │   │
│   │   │   │   ├── profile/
│   │   │   │   │   ├── ProfileScreen.kt
│   │   │   │   │   ├── EditProfileScreen.kt
│   │   │   │   │   └── ProfileViewModel.kt
│   │   │   │   │
│   │   │   │   ├── post/
│   │   │   │   │   ├── CreatePostScreen.kt
│   │   │   │   │   ├── PostDetailScreen.kt
│   │   │   │   │   ├── PostCard.kt
│   │   │   │   │   └── PostViewModel.kt
│   │   │   │   │
│   │   │   │   ├── chat/
│   │   │   │   │   ├── ChatListScreen.kt
│   │   │   │   │   ├── ChatScreen.kt
│   │   │   │   │   └── ChatViewModel.kt
│   │   │   │   │
│   │   │   │   ├── notification/
│   │   │   │   │   ├── NotificationScreen.kt
│   │   │   │   │   └── NotificationViewModel.kt
│   │   │   │   │
│   │   │   │   ├── admin/
│   │   │   │   │   ├── AdminDashboardScreen.kt
│   │   │   │   │   └── AdminViewModel.kt
│   │   │   │   │
│   │   │   │   ├── components/              # Reusable UI Components
│   │   │   │   │   ├── CustomButton.kt
│   │   │   │   │   ├── CustomTextField.kt
│   │   │   │   │   ├── LoadingDialog.kt
│   │   │   │   │   └── UserAvatar.kt
│   │   │   │   │
│   │   │   │   └── theme/
│   │   │   │       ├── Color.kt
│   │   │   │       ├── Theme.kt
│   │   │   │       └── Type.kt
│   │   │   │
│   │   │   └── util/
│   │   │       ├── Extensions.kt
│   │   │       └── ImageUtil.kt
│   │   │
│   │   ├── res/
│   │   │   ├── drawable/
│   │   │   ├── mipmap/
│   │   │   ├── values/
│   │   │   │   ├── colors.xml
│   │   │   │   ├── strings.xml
│   │   │   │   └── themes.xml
│   │   │   └── xml/
│   │   │
│   │   └── AndroidManifest.xml
│   │
│   └── test/                               # Unit Tests
│
├── build.gradle.kts (Project)
├── build.gradle.kts (App)
├── google-services.json                    # Firebase config
└── gradle.properties
```

---

## Feature Implementation Guide

### 1. User Authentication (Email + Google)

**build.gradle.kts (app level)**
```kotlin
dependencies {
    // Firebase
    implementation(platform("com.google.firebase:firebase-bom:32.7.0"))
    implementation("com.google.firebase:firebase-auth-ktx")
    implementation("com.google.firebase:firebase-firestore-ktx")
    implementation("com.google.firebase:firebase-storage-ktx")
    implementation("com.google.firebase:firebase-messaging-ktx")
    
    // Google Sign-In
    implementation("com.google.android.gms:play-services-auth:20.7.0")
    
    // Jetpack Compose
    implementation("androidx.compose.ui:ui:1.5.4")
    implementation("androidx.compose.material3:material3:1.1.2")
    implementation("androidx.compose.ui:ui-tooling-preview:1.5.4")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.6.2")
    implementation("androidx.activity:activity-compose:1.8.2")
    
    // Navigation
    implementation("androidx.navigation:navigation-compose:2.7.6")
    
    // Hilt
    implementation("com.google.dagger:hilt-android:2.48")
    kapt("com.google.dagger:hilt-compiler:2.48")
    implementation("androidx.hilt:hilt-navigation-compose:1.1.0")
    
    // Coil for images
    implementation("io.coil-kt:coil-compose:2.5.0")
    
    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.7.3")
}
```

**AuthRepository.kt**
```kotlin
class AuthRepository @Inject constructor(
    private val auth: FirebaseAuth,
    private val firestore: FirebaseFirestore
) {
    suspend fun signUpWithEmail(email: String, password: String, displayName: String): Resource<User> {
        return try {
            val result = auth.createUserWithEmailAndPassword(email, password).await()
            val user = User(
                userId = result.user?.uid ?: "",
                email = email,
                displayName = displayName,
                username = email.substringBefore("@"),
                createdAt = Timestamp.now()
            )
            firestore.collection("users").document(user.userId).set(user).await()
            Resource.Success(user)
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Sign up failed")
        }
    }
    
    suspend fun signInWithEmail(email: String, password: String): Resource<User> {
        return try {
            val result = auth.signInWithEmailAndPassword(email, password).await()
            val userId = result.user?.uid ?: return Resource.Error("User not found")
            val userDoc = firestore.collection("users").document(userId).get().await()
            val user = userDoc.toObject(User::class.java)
            Resource.Success(user ?: throw Exception("User data not found"))
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Sign in failed")
        }
    }
    
    suspend fun signInWithGoogle(idToken: String): Resource<User> {
        return try {
            val credential = GoogleAuthProvider.getCredential(idToken, null)
            val result = auth.signInWithCredential(credential).await()
            val userId = result.user?.uid ?: return Resource.Error("User not found")
            
            // Check if user exists
            val userDoc = firestore.collection("users").document(userId).get().await()
            
            if (!userDoc.exists()) {
                // Create new user
                val user = User(
                    userId = userId,
                    email = result.user?.email ?: "",
                    displayName = result.user?.displayName ?: "",
                    username = result.user?.email?.substringBefore("@") ?: "",
                    profileImageUrl = result.user?.photoUrl?.toString() ?: "",
                    createdAt = Timestamp.now()
                )
                firestore.collection("users").document(userId).set(user).await()
                Resource.Success(user)
            } else {
                Resource.Success(userDoc.toObject(User::class.java)!!)
            }
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Google sign in failed")
        }
    }
}
```

### 2. Create Post with Image Upload

**PostRepository.kt**
```kotlin
class PostRepository @Inject constructor(
    private val firestore: FirebaseFirestore,
    private val storage: FirebaseStorage,
    private val auth: FirebaseAuth
) {
    suspend fun createPost(content: String, imageUri: Uri?): Resource<Post> {
        return try {
            val userId = auth.currentUser?.uid ?: return Resource.Error("Not authenticated")
            val userDoc = firestore.collection("users").document(userId).get().await()
            val user = userDoc.toObject(User::class.java) ?: return Resource.Error("User not found")
            
            val postId = firestore.collection("posts").document().id
            var imageUrl = ""
            
            // Upload image if present
            if (imageUri != null) {
                val imageRef = storage.reference.child("post-images/$postId/${UUID.randomUUID()}")
                imageRef.putFile(imageUri).await()
                imageUrl = imageRef.downloadUrl.await().toString()
            }
            
            val post = Post(
                postId = postId,
                userId = userId,
                userName = user.displayName,
                userImage = user.profileImageUrl,
                content = content,
                imageUrl = imageUrl,
                createdAt = Timestamp.now()
            )
            
            firestore.collection("posts").document(postId).set(post).await()
            Resource.Success(post)
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Failed to create post")
        }
    }
    
    fun getNewsFeed(): Flow<Resource<List<Post>>> = callbackFlow {
        val listener = firestore.collection("posts")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(50)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(Resource.Error(error.message ?: "Failed to load posts"))
                    return@addSnapshotListener
                }
                
                val posts = snapshot?.toObjects(Post::class.java) ?: emptyList()
                trySend(Resource.Success(posts))
            }
        
        awaitClose { listener.remove() }
    }
}
```

### 3. Like & Comment System

**PostRepository.kt (continued)**
```kotlin
suspend fun likePost(postId: String): Resource<Unit> {
    return try {
        val userId = auth.currentUser?.uid ?: return Resource.Error("Not authenticated")
        val likeId = "${postId}_$userId"
        
        val likeDoc = firestore.collection("likes").document(likeId).get().await()
        
        if (likeDoc.exists()) {
            // Unlike
            firestore.collection("likes").document(likeId).delete().await()
            firestore.collection("posts").document(postId)
                .update("likesCount", FieldValue.increment(-1)).await()
        } else {
            // Like
            val like = Like(likeId, postId, userId, Timestamp.now())
            firestore.collection("likes").document(likeId).set(like).await()
            firestore.collection("posts").document(postId)
                .update("likesCount", FieldValue.increment(1)).await()
            
            // Create notification
            createLikeNotification(postId, userId)
        }
        
        Resource.Success(Unit)
    } catch (e: Exception) {
        Resource.Error(e.message ?: "Failed to like post")
    }
}

suspend fun addComment(postId: String, content: String): Resource<Comment> {
    return try {
        val userId = auth.currentUser?.uid ?: return Resource.Error("Not authenticated")
        val userDoc = firestore.collection("users").document(userId).get().await()
        val user = userDoc.toObject(User::class.java) ?: return Resource.Error("User not found")
        
        val commentId = firestore.collection("comments").document().id
        val comment = Comment(
            commentId = commentId,
            postId = postId,
            userId = userId,
            userName = user.displayName,
            userImage = user.profileImageUrl,
            content = content,
            createdAt = Timestamp.now()
        )
        
        firestore.collection("comments").document(commentId).set(comment).await()
        firestore.collection("posts").document(postId)
            .update("commentsCount", FieldValue.increment(1)).await()
        
        // Create notification
        createCommentNotification(postId, userId, content)
        
        Resource.Success(comment)
    } catch (e: Exception) {
        Resource.Error(e.message ?: "Failed to add comment")
    }
}
```

### 4. Simple Chat System

**ChatRepository.kt**
```kotlin
class ChatRepository @Inject constructor(
    private val firestore: FirebaseFirestore,
    private val auth: FirebaseAuth
) {
    suspend fun createOrGetChat(otherUserId: String): Resource<String> {
        return try {
            val currentUserId = auth.currentUser?.uid ?: return Resource.Error("Not authenticated")
            val participants = listOf(currentUserId, otherUserId).sorted()
            val chatId = participants.joinToString("_")
            
            val chatDoc = firestore.collection("chats").document(chatId).get().await()
            
            if (!chatDoc.exists()) {
                val chat = Chat(
                    chatId = chatId,
                    participants = participants,
                    lastMessage = "",
                    lastMessageTime = Timestamp.now(),
                    unreadCount = mapOf(currentUserId to 0, otherUserId to 0)
                )
                firestore.collection("chats").document(chatId).set(chat).await()
            }
            
            Resource.Success(chatId)
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Failed to create chat")
        }
    }
    
    suspend fun sendMessage(chatId: String, receiverId: String, content: String): Resource<Message> {
        return try {
            val senderId = auth.currentUser?.uid ?: return Resource.Error("Not authenticated")
            
            val messageId = UUID.randomUUID().toString()
            val message = Message(
                messageId = messageId,
                senderId = senderId,
                receiverId = receiverId,
                content = content,
                createdAt = Timestamp.now(),
                isRead = false
            )
            
            firestore.collection("chats").document(chatId)
                .collection("messages").document(messageId).set(message).await()
            
            // Update chat
            firestore.collection("chats").document(chatId).update(
                mapOf(
                    "lastMessage" to content,
                    "lastMessageTime" to Timestamp.now(),
                    "unreadCount.$receiverId" to FieldValue.increment(1)
                )
            ).await()
            
            // Send notification
            sendMessageNotification(receiverId, content)
            
            Resource.Success(message)
        } catch (e: Exception) {
            Resource.Error(e.message ?: "Failed to send message")
        }
    }
    
    fun getMessages(chatId: String): Flow<Resource<List<Message>>> = callbackFlow {
        val listener = firestore.collection("chats").document(chatId)
            .collection("messages")
            .orderBy("createdAt", Query.Direction.ASCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(Resource.Error(error.message ?: "Failed to load messages"))
                    return@addSnapshotListener
                }
                
                val messages = snapshot?.toObjects(Message::class.java) ?: emptyList()
                trySend(Resource.Success(messages))
            }
        
        awaitClose { listener.remove() }
    }
}
```

### 5. Push Notifications

**MyFirebaseMessagingService.kt**
```kotlin
class MyFirebaseMessagingService : FirebaseMessagingService() {
    
    override fun onNewToken(token: String) {
        super.onNewToken(token)
        // Save token to Firestore
        val userId = FirebaseAuth.getInstance().currentUser?.uid ?: return
        FirebaseFirestore.getInstance().collection("users").document(userId)
            .update("fcmToken", token)
    }
    
    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        
        val title = message.notification?.title ?: "New Notification"
        val body = message.notification?.body ?: ""
        
        showNotification(title, body)
    }
    
    private fun showNotification(title: String, body: String) {
        val channelId = "social_app_notifications"
        val notificationId = System.currentTimeMillis().toInt()
        
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent, PendingIntent.FLAG_IMMUTABLE
        )
        
        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Social App Notifications",
                NotificationManager.IMPORTANCE_HIGH
            )
            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
        
        NotificationManagerCompat.from(this).notify(notificationId, notification)
    }
}
```

**AndroidManifest.xml**
```xml
<manifest>
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    
    <application>
        <service
            android:name=".MyFirebaseMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
    </application>
</manifest>
```

---

## Firebase Setup

### Step-by-Step Firebase Configuration

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project"
   - Enter project name: "SocialApp"
   - Disable Google Analytics (optional for MVP)
   - Click "Create Project"

2. **Add Android App**
   - In Firebase Console, click Android icon
   - Package name: `com.yourcompany.socialapp` (use exact package name from your app)
   - App nickname: "Social App"
   - Debug signing certificate (optional for now)
   - Download `google-services.json`
   - Place it in `app/` directory

3. **Enable Authentication**
   - In Firebase Console → Authentication → Sign-in method
   - Enable "Email/Password"
   - Enable "Google"
     - Configure OAuth consent screen
     - Add SHA-1 fingerprint for Google Sign-In

4. **Setup Firestore Database**
   - In Firebase Console → Firestore Database
   - Click "Create Database"
   - Start in "Test Mode" (for development)
   - Choose region closest to your users
   - Later, add the security rules provided above

5. **Setup Firebase Storage**
   - In Firebase Console → Storage
   - Click "Get Started"
   - Start in "Test Mode"
   - Add security rules:
   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /profile-images/{userId}/{allPaths=**} {
         allow read: if request.auth != null;
         allow write: if request.auth.uid == userId;
       }
       match /post-images/{postId}/{allPaths=**} {
         allow read: if request.auth != null;
         allow write: if request.auth != null;
       }
     }
   }
   ```

6. **Enable Cloud Messaging**
   - In Firebase Console → Cloud Messaging
   - No additional setup needed for basic notifications
   - For advanced features, configure Server Key

7. **Get SHA-1 Fingerprint**
   ```bash
   # Debug keystore
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   
   # Release keystore
   keytool -list -v -keystore /path/to/your/keystore.jks -alias your_alias
   ```
   - Copy SHA-1 and add to Firebase Console → Project Settings → Your App

---

## APK/AAB Generation

### 1. Create Keystore (One-time setup)

```bash
keytool -genkey -v -keystore ~/my-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias my-key-alias
```

**Save these credentials securely:**
- Keystore password
- Key alias
- Key password

### 2. Configure Signing in build.gradle.kts

```kotlin
android {
    signingConfigs {
        create("release") {
            storeFile = file("/path/to/my-release-key.jks")
            storePassword = "your_store_password"
            keyAlias = "my-key-alias"
            keyPassword = "your_key_password"
        }
    }
    
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
```

### 3. Build APK

```bash
# Debug APK
./gradlew assembleDebug
# Output: app/build/outputs/apk/debug/app-debug.apk

# Release APK
./gradlew assembleRelease
# Output: app/build/outputs/apk/release/app-release.apk
```

### 4. Build AAB (Recommended for Play Store)

```bash
# Release AAB
./gradlew bundleRelease
# Output: app/build/outputs/bundle/release/app-release.aab
```

### 5. Test APK Locally

```bash
adb install app/build/outputs/apk/release/app-release.apk
```

---

## Play Store Publishing

### 1. Create Google Play Console Account
- Go to [Google Play Console](https://play.google.com/console)
- Pay one-time registration fee: $25
- Fill in account details

### 2. Create App in Play Console

1. **App Details**
   - App name: "Social Connect"
   - Default language: English
   - App or game: App
   - Free or paid: Free

2. **Store Listing**
   - App name (30 chars max)
   - Short description (80 chars)
   - Full description (4000 chars)
   - App icon: 512 x 512 px PNG
   - Feature graphic: 1024 x 500 px
   - Screenshots: At least 2 phone screenshots (16:9 or 9:16)
   - Privacy policy URL (required)

3. **Content Rating**
   - Complete questionnaire
   - Get rating from IARC

4. **Target Audience**
   - Select age groups
   - Confirm app is suitable

5. **Privacy & Security**
   - Data safety form
   - Privacy policy
   - Permissions justification

6. **App Access**
   - Confirm if special access needed
   - Provide demo account if needed

7. **Ads**
   - Declare if app contains ads

### 3. Release Management

**Internal Testing (Recommended First)**
1. Create internal testing release
2. Upload AAB file
3. Add internal testers (up to 100 emails)
4. Test thoroughly

**Closed Testing (Beta)**
1. Create closed testing track
2. Upload AAB
3. Add testers via email list or Google Group
4. Collect feedback

**Production Release**
1. Go to Production → Create Release
2. Upload `app-release.aab`
3. Add release notes
4. Set rollout percentage (start with 5-10%)
5. Review and rollout

### 4. Required Assets Checklist

- [ ] App icon (512x512 px PNG, no transparency)
- [ ] Feature graphic (1024x500 px JPG/PNG)
- [ ] Phone screenshots (2-8 images, 16:9 or 9:16)
- [ ] Tablet screenshots (optional but recommended)
- [ ] Privacy policy (hosted URL)
- [ ] Signed AAB file
- [ ] Store listing description
- [ ] Content rating
- [ ] Target age group

### 5. Review Process
- Initial review: 1-7 days
- Updates: Usually within 24-48 hours
- Be patient and responsive to review feedback

---

## Cost Analysis

### Firebase Free Tier (Generous for MVP)
```
Firestore:
- 50,000 document reads/day
- 20,000 document writes/day
- 1 GB storage
- Perfect for first 100-500 users

Storage:
- 5 GB storage
- 1 GB download/day
- Enough for ~1000 images

Cloud Messaging:
- Unlimited notifications
- Completely free

Authentication:
- 3000 users
- Free forever for email/Google auth

Estimated costs for 1000 active users:
- First 3-6 months: $0 (free tier)
- After scaling: $5-25/month
```

### Play Store
```
One-time: $25 registration fee
Annual: $0 (no annual fee)
```

### Total First Year Cost
```
Development: Free (you're building it)
Play Store: $25 (one-time)
Firebase: $0-300 (depending on growth)
Domain (optional): $10-15/year

Total: $35-340 for first year
```

---

## Alternative: PWA Approach (Recommended for Beginners)

### Why Consider PWA?

**Advantages:**
1. **Single Codebase**: Web + Android + iOS
2. **Easier Development**: Use React/Next.js (simpler than Kotlin)
3. **Instant Updates**: No Play Store review for updates
4. **Lower Costs**: No Play Store fee initially
5. **Faster Development**: 2-3x faster than native
6. **Web Presence**: Users can access via browser too

**Disadvantages:**
1. Limited native features (but push notifications work!)
2. Performance slightly lower (negligible for social apps)
3. Not available in Play Store initially (can be added later via TWA)

### PWA Tech Stack
```
Frontend: Next.js 16 + React 19 + TypeScript
UI: Tailwind CSS + shadcn/ui
Backend: Firebase (same as above)
PWA: next-pwa package
Android Wrapper: Trusted Web Activity (TWA)
```

### PWA Benefits for This App
- News feed, chat, posts work perfectly
- Push notifications supported
- Camera access for images works
- Offline support possible
- Can convert to native later if needed

### Play Store Publishing for PWA
1. Build PWA first
2. Test on Android Chrome (Add to Home Screen)
3. Use TWA Builder to create APK
4. Submit to Play Store (same process)
5. App opens without browser UI

---

## Step-by-Step Development Timeline

### Week 1: Setup & Authentication
- [ ] Create Firebase project
- [ ] Setup Android Studio project with Kotlin + Compose
- [ ] Implement MVVM architecture
- [ ] Build login/signup screens
- [ ] Integrate Firebase Authentication
- [ ] Test email & Google sign-in

### Week 2: Profile & Posts
- [ ] Create user profile screen
- [ ] Implement edit profile
- [ ] Build create post screen
- [ ] Add image upload to Firebase Storage
- [ ] Create post card component
- [ ] Build news feed

### Week 3: Engagement & Chat
- [ ] Implement like system
- [ ] Add comment functionality
- [ ] Build chat list screen
- [ ] Create chat screen with real-time messages
- [ ] Add user search for new chats

### Week 4: Notifications & Admin
- [ ] Setup FCM push notifications
- [ ] Create notifications screen
- [ ] Build admin dashboard
- [ ] Add user management
- [ ] Implement post moderation

### Week 5: Polish & Testing
- [ ] Add loading states
- [ ] Improve error handling
- [ ] Test all features
- [ ] Fix bugs
- [ ] Optimize performance

### Week 6: Deployment
- [ ] Create keystore
- [ ] Build signed AAB
- [ ] Setup Play Console
- [ ] Prepare store listing
- [ ] Submit for review

---

## Deployment Checklist

### Pre-Launch
- [ ] Test on multiple devices (different screen sizes)
- [ ] Test on different Android versions (API 21+)
- [ ] Enable Proguard/R8 for release build
- [ ] Remove all `Log.d()` statements or use Timber
- [ ] Test offline behavior
- [ ] Test with slow internet
- [ ] Create backup/restore functionality
- [ ] Write privacy policy
- [ ] Set up crash reporting (Firebase Crashlytics)
- [ ] Add analytics (Firebase Analytics)

### Launch Day
- [ ] Start with internal testing (1 week)
- [ ] Move to closed testing (2 weeks)
- [ ] Collect and fix beta feedback
- [ ] Release to 10% of users first
- [ ] Monitor crash reports
- [ ] Gradually increase rollout
- [ ] Announce on social media

### Post-Launch
- [ ] Monitor user reviews
- [ ] Respond to feedback
- [ ] Track analytics
- [ ] Plan version 2 features
- [ ] Regular security updates

---

## Additional Resources

### Learning Resources
- [Android Developers](https://developer.android.com/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Jetpack Compose Tutorial](https://developer.android.com/jetpack/compose/tutorial)
- [MVVM Architecture Guide](https://developer.android.com/topic/architecture)

### Useful Tools
- [Android Studio](https://developer.android.com/studio)
- [Firebase Console](https://console.firebase.google.com/)
- [Play Console](https://play.google.com/console)
- [Material Design](https://m3.material.io/)

### Community Support
- Stack Overflow
- Reddit: r/androiddev
- Firebase Community
- Discord: Android Dev

---

## Need Help with PWA Instead?

If you'd prefer the PWA approach (which I highly recommend for beginners), I can build the entire app for you right now using Next.js + Firebase. It would:

1. Work perfectly on Android (and iOS)
2. Be much easier to maintain
3. Cost less to deploy
4. Be ready in minutes instead of weeks
5. Can be converted to Play Store app later via TWA

**Would you like me to build the PWA version instead?** I can have a fully functional social media app ready for you in the next few minutes! 🚀

Just say "Yes, build the PWA version" and I'll get started!
