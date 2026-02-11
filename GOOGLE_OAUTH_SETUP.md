# Google OAuth Setup Guide

This guide walks you through setting up Google OAuth for the Sentry POC Success Tracker.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select a project** → **New Project**
3. Name your project (e.g., "Sentry POC Tracker")
4. Click **Create**

## Step 2: Enable Google+ API

1. In your project, go to **APIs & Services** → **Library**
2. Search for "Google+ API"
3. Click on it and press **Enable**

## Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (unless you have a Google Workspace)
3. Click **Create**

### Fill in the required fields:

- **App name**: Sentry POC Success Tracker
- **User support email**: Your email
- **Developer contact email**: Your email
- **Authorized domains** (optional): Add your domain if you have one

4. Click **Save and Continue**
5. Skip **Scopes** → Click **Save and Continue**
6. Skip **Test users** for now → Click **Save and Continue**
7. Review and click **Back to Dashboard**

## Step 4: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **+ Create Credentials** → **OAuth client ID**
3. Choose **Application type**: **Web application**
4. Name it: "Sentry POC Tracker Web Client"

### Add Authorized redirect URIs:

For local development:
```
http://localhost:3000/api/auth/callback/google
```

For production (replace with your domain):
```
https://yourdomain.com/api/auth/callback/google
```

5. Click **Create**

## Step 5: Copy Credentials

You'll see a popup with:
- **Client ID**: Copy this
- **Client Secret**: Copy this

⚠️ **Keep these secure! Never commit them to version control.**

## Step 6: Update Environment Variables

Add to your `.env` file:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
```

### Generate NEXTAUTH_SECRET:

Run this command in your terminal:

```bash
openssl rand -base64 32
```

Copy the output and paste it as your `NEXTAUTH_SECRET`.

## Step 7: Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to: `http://localhost:3000/auth/signin`

3. Click **Sign in with Google**

4. You should see Google's OAuth consent screen

5. After signing in, you'll be redirected back to your app

## Troubleshooting

### Error: "redirect_uri_mismatch"

**Solution**: Make sure your redirect URI in Google Cloud Console exactly matches:
```
http://localhost:3000/api/auth/callback/google
```

Note: No trailing slash!

### Error: "Access blocked: This app's request is invalid"

**Solution**:
1. Make sure you've enabled the Google+ API
2. Check that your OAuth consent screen is configured
3. Verify your authorized redirect URIs are correct

### Error: "invalid_client"

**Solution**: Double-check your `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`

### Can't sign in as a customer

**Solution**: After signing in with your first Google account, you'll be assigned the "customer" role by default. To test as a Sentry team member:

1. Sign in with a Google account that has an `@sentry.io` email
2. OR manually update the user role in the database:
   ```sql
   UPDATE users SET role = 'sentry_team' WHERE email = 'your-email@example.com';
   ```

## Production Deployment

When deploying to production:

1. Update `NEXTAUTH_URL` in `.env` to your production domain:
   ```
   NEXTAUTH_URL=https://yourdomain.com
   ```

2. Add your production domain to **Authorized redirect URIs** in Google Cloud Console:
   ```
   https://yourdomain.com/api/auth/callback/google
   ```

3. If using Vercel/Netlify, set environment variables in your deployment platform

## Security Best Practices

- ✅ Keep `GOOGLE_CLIENT_SECRET` and `NEXTAUTH_SECRET` private
- ✅ Add `.env` to `.gitignore` (already done)
- ✅ Use different OAuth credentials for development and production
- ✅ Rotate secrets periodically
- ✅ Monitor OAuth consent screen for suspicious activity

## Verifying Setup

After completing setup, test the following:

1. ✅ Can sign in with Google
2. ✅ Session persists after refresh
3. ✅ Can sign out
4. ✅ Redirected correctly based on role (Sentry team vs customer)

## Need Help?

- [NextAuth.js Google Provider Docs](https://next-auth.js.org/providers/google)
- [Google OAuth 2.0 Docs](https://developers.google.com/identity/protocols/oauth2)
