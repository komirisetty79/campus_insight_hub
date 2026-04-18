# Discussion Hub Implementation Guide

## ✅ Completed Features

### Frontend (React + TypeScript)
- **Location**: `frontend/src/pages/DiscussionHub.tsx`
- **Components**:
  - Create Discussion Form (with subject selector)
  - Discussion Thread List with Search & Filtering
  - Upvote/Downvote System with Vote Tracking
  - Expandable Thread Details

**Key Features**:
- Create new discussion posts with title, body, and subject
- Filter discussions by subject (All, DSA, DBMS, CN, SE, ML, OS)
- Search discussions by title or content
- Upvote posts (toggle-based - repeated click removes vote)
- Display upvote count per post
- Show author name, role, and creation date

### Backend (Node.js/Express)
- **Location**: `backend/server.js`
- **API Endpoints**:
  1. `GET /api/discussion?loginId=<loginId>` - Fetch all discussions with vote counts
  2. `POST /api/discussion` - Create new discussion post
  3. `POST /api/discussion/:postId/vote` - Toggle upvote on post

**Key Features**:
- Validates user exists before creating posts
- Tracks upvotes per user using unique constraint (post_id, user_login_id)
- Returns `userHasVoted` flag for current user
- Automatic table creation on app startup

### MySQL Database Schema

#### Table 1: `discussion_posts`
```sql
CREATE TABLE discussion_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  login_id VARCHAR(80) NOT NULL,
  author_name VARCHAR(120) NOT NULL,
  role ENUM('student','admin') NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  subject VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

#### Table 2: `discussion_votes`
```sql
CREATE TABLE discussion_votes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_login_id VARCHAR(80) NOT NULL,
  vote_type ENUM('upvote','downvote') NOT NULL DEFAULT 'upvote',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_post (post_id, user_login_id),
  FOREIGN KEY (post_id) REFERENCES discussion_posts(id) ON DELETE CASCADE
)
```

## 🚀 How to Use

### For Students:
1. Navigate to Discussion Hub in the app
2. Click "Start a Discussion" 
3. Select a subject, add title and details
4. Click "Post Discussion"
5. View all posts from the entire class
6. Upvote helpful discussions by clicking the thumbs-up button

### For Admins:
- Same features as students
- Can post discussions for the class

## 📝 API Request/Response Examples

### Create Discussion
```bash
POST /api/discussion
Content-Type: application/json

{
  "loginId": "CS20525001",
  "role": "student",
  "fullName": "John Doe",
  "title": "Best Approach to Binary Search?",
  "body": "I'm having trouble with binary search implementation...",
  "subject": "DSA"
}

Response (201):
{
  "message": "Discussion posted",
  "postId": 1
}
```

### Fetch Discussions
```bash
GET /api/discussion?loginId=CS20525001

Response (200):
{
  "discussions": [
    {
      "id": 1,
      "login_id": "CS20525001",
      "author_name": "John Doe",
      "role": "student",
      "title": "Binary Search Help",
      "body": "...",
      "subject": "DSA",
      "upvotes": 5,
      "userHasVoted": true,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Vote on Discussion
```bash
POST /api/discussion/1/vote
Content-Type: application/json

{
  "loginId": "CS20525001",
  "voteType": "upvote"
}

Response (200):
{
  "upvotes": 6
}
```

## ⚙️ Database Setup

The backend automatically creates the required tables when starting up. No manual SQL setup needed!

## 🔧 Technical Details

- **Frontend Build**: `npm run build` (Vite)
- **Frontend Development**: `npm run dev`
- **Backend**: Runs on `http://localhost:5000`
- **Frontend**: Runs on `http://localhost:5173`
- **Authentication**: Uses current user from App.tsx context
- **Vote Persistence**: SQLite/MySQL with unique constraints

## ⚠️ Important Notes

1. **User Validation**: Posts can only be created by authenticated users (validated against users table)
2. **Vote Toggle**: Clicking upvote again removes the vote
3. **Unique Votes**: Each user can only vote once per post (handled by unique constraint)
4. **Cascade Delete**: Deleting a post automatically removes all associated votes
5. **Vote Display**: Current user's vote state is tracked in frontend to show immediate feedback

## 🐛 Troubleshooting

### "User not found" error:
- Make sure the user exists in the `users` table with the correct `login_id`

### Upvotes not showing:
- Ensure MySQL `discussion_votes` table was created (check backend console on startup)
- Verify the `discussion_posts` table exists

### Discussion posts not persisting:
- Check MySQL connection in `.env` file
- Verify database name matches `process.env.DB_NAME`

## 📊 Database Relationships

```
users (1)
  ├── many-to-one
  │
discussion_posts
  ├── many-to-many (through discussion_votes)
  │
discussion_votes
  └── many-to-one (back to discussion_posts)
```
