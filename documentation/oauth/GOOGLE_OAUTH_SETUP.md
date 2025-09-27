# Google OAuth Setup Guide

## Fixing the "redirect_uri_mismatch" Error

The error you're seeing occurs because the redirect URI in your Google OAuth configuration doesn't match what NextAuth.js expects.

### Steps to Fix:

1. **Go to Google Cloud Console**

   - Visit: https://console.cloud.google.com/
   - Select your project or create a new one

2. **Enable Google+ API**

   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it

3. **Configure OAuth Consent Screen**

   - Go to "APIs & Services" > "OAuth consent screen"
   - Choose "External" user type
   - Fill in required fields:
     - App name: "MarcoPolo Campaign Manager"
     - User support email: your email
     - Developer contact: your email
   - Add scopes: `email`, `profile`, `openid`
   - Add test users if in testing mode

4. **Create OAuth 2.0 Credentials**

   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Application type: "Web application"
   - Name: "MarcoPolo Campaign Manager Web Client"

5. **Configure Authorized Redirect URIs**
   Add these URIs (replace `localhost:3000` with your domain in production):

   ```
   http://localhost:3000/api/auth/callback/google
   https://your-domain.com/api/auth/callback/google
   ```

6. **Update Environment Variables**
   Copy your Client ID and Client Secret to your `.env.local` file:

   ```env
   GOOGLE_CLIENT_ID="your-client-id-here"
   GOOGLE_CLIENT_SECRET="your-client-secret-here"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

7. **Restart Your Development Server**
   ```bash
   npm run dev
   ```

### Important Notes:

- The redirect URI must **exactly** match: `http://localhost:3000/api/auth/callback/google`
- For production, use your actual domain: `https://yourdomain.com/api/auth/callback/google`
- Make sure your `NEXTAUTH_URL` environment variable matches your domain
- The OAuth consent screen must be configured before users can sign in

### Testing:

1. Try signing in with Google - it should now work
2. Try the new manual email/password signup
3. Both methods should redirect to `/dashboard` after successful authentication

If you still have issues, check:

- Google Cloud Console logs
- Browser developer console for errors
- NextAuth.js logs in your terminal
