# 🗄️ Supabase Setup Guide

## ❌ Current Issue

Your app is showing a **Runtime Error** because Supabase is not configured properly. The environment variables are set to placeholder values instead of actual Supabase credentials.

## 🚀 Quick Fix

### Option 1: Use Existing Supabase Project (Recommended)

If you already have a Supabase project, update your `.env.local` file:

```bash
# Replace these placeholder values with your actual Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
```

### Option 2: Create New Supabase Project

1. **Go to [Supabase](https://supabase.com/)**
2. **Sign up/Login** to your account
3. **Create New Project**:
   - Click "New Project"
   - Choose your organization
   - Enter project name (e.g., "schedulely-biz")
   - Enter database password
   - Choose region
   - Click "Create new project"

4. **Get Your Credentials**:
   - Go to **Settings** → **API**
   - Copy the **Project URL** and **anon public** key
   - Copy the **service_role** key (keep this secret!)

5. **Update .env.local**:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## 🔧 Database Setup

After configuring Supabase, you'll need to set up the database tables. The app includes several SQL migration files:

### 1. Run Database Migrations

```bash
# Check what migrations are available
ls sql-migrations/

# Run the main database setup
node run-simple-migration.js
```

### 2. Key Tables Needed

The app expects these main tables:
- `businesses` - Business information
- `service_categories` - Service categories
- `bookings` - Appointment bookings
- `users` - User accounts
- `notifications` - Notification settings

## 🧪 Test Connection

After updating your `.env.local` file:

1. **Restart your development server**:
   ```bash
   npm run dev
   ```

2. **Check the console** for success messages:
   ```
   ✅ Initializing Supabase client with URL: https://your-project.supabase.co
   ✅ Supabase anon key available: true
   ```

3. **Test the connection** by visiting any page that uses Supabase

## 📋 Environment Variables Checklist

Make sure these are set in your `.env.local`:

```bash
# ✅ Required for Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# ✅ Required for Push Notifications (Already configured)
VAPID_PUBLIC_KEY=BDlCxfPqmsh4R7FQW-fEvrHLnKHltZzh3aqtvCAlw27vFHEM-ifL6K1dtqE8lNtGEFSE5wxe0ufSzgcAgkDPuTU
VAPID_PRIVATE_KEY=7yR3qg99R3qdjLBmjAQp1PEtgPl_s6_W_wGlZJSuW0k

# ✅ App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# 📧 Email (Optional - for notifications)
# SENDGRID_API_KEY=your_sendgrid_key
# OR
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your_email@gmail.com
# SMTP_PASS=your_app_password

# 📱 SMS (Optional - for notifications)
# TWILIO_ACCOUNT_SID=your_twilio_sid
# TWILIO_AUTH_TOKEN=your_twilio_token
# TWILIO_PHONE_NUMBER=+1234567890
```

## 🔍 Troubleshooting

### Error: "Invalid URL"
- Check that your Supabase URL starts with `https://`
- Make sure there are no extra spaces or characters
- Verify the URL format: `https://your-project-id.supabase.co`

### Error: "NEXT_PUBLIC_SUPABASE_ANON_KEY is required"
- Make sure you copied the **anon public** key (not the service role key)
- Check for any extra spaces or line breaks
- The key should start with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9`

### Error: "Failed to construct 'URL'"
- This means the URL is malformed
- Double-check the URL format and ensure it's a valid HTTPS URL

### Still Getting Errors?
1. **Restart your development server** after making changes
2. **Clear browser cache** and refresh
3. **Check the browser console** for detailed error messages
4. **Verify environment variables** are loaded correctly

## 🎯 Next Steps

Once Supabase is configured:

1. **Database will be ready** for storing business data
2. **Push notifications will work** (already configured)
3. **Email/SMS notifications** can be set up (optional)
4. **User authentication** will be available
5. **Booking system** will be fully functional

## 📞 Need Help?

If you're still having issues:

1. **Check the Supabase dashboard** to ensure your project is active
2. **Verify your credentials** in the Supabase API settings
3. **Test the connection** using the Supabase dashboard
4. **Check the browser console** for specific error messages

Your app should work perfectly once Supabase is properly configured! 🚀