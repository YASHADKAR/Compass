# Auth-Gated App Testing Playbook

## Step 1: Create Test User & Session

```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test User',
  picture: 'https://via.placeholder.com/150',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Step 2: Backend API Tests

```bash
# Auth endpoint (Bearer fallback)
curl -X GET "$BACKEND/api/auth/me" -H "Authorization: Bearer YOUR_SESSION_TOKEN"

# Protected endpoint
curl -X GET "$BACKEND/api/decisions?session_id=YOUR_USER_ID"
```

## Step 3: Browser Testing (Playwright)

```python
await page.context.add_cookies([{
    "name": "session_token",
    "value": "YOUR_SESSION_TOKEN",
    "domain": "your-app.com",
    "path": "/",
    "httpOnly": True,
    "secure": True,
    "sameSite": "None"
}])
await page.goto("https://your-app.com/")
```

## Checklist
- [ ] User document has `user_id` field (UUID)
- [ ] Session has matching `user_id`
- [ ] All Mongo queries use `{"_id": 0}` projection
- [ ] `/api/auth/me` returns user data when cookie is set
- [ ] Anonymous session data migrates to user on first login

## Notes
- Frontend axios instance must use `withCredentials: true`.
- After a Google sign-in, the browser's `localStorage.compass_session_id` is replaced with the user's `user_id` so that all subsequent API calls (decisions, compass) read/write against the authenticated user's scope.
- The anonymous session_id used before login is migrated server-side via `POST /api/auth/migrate {anon_session_id}` so no decisions/compass results are lost.
