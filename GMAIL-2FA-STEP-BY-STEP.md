# 🔐 Gmail 2-Step Verification Setup (Step by Step)

## 🚨 **Why You Don't See "App passwords":**
The "App passwords" section only appears **AFTER** you enable 2-Step Verification first.

## 🚀 **Step-by-Step Setup:**

### **Step 1: Go to Google Account Security**
1. **Open this link**: https://myaccount.google.com/security
2. **Sign in** with your Gmail account

### **Step 2: Enable 2-Step Verification**
1. **Look for "2-Step Verification"** section
2. **Click "Get started"** (if not already enabled)
3. **Follow the setup process**:
   - Enter your phone number
   - Choose text message or phone call
   - Enter the verification code you receive
   - Click "Next" and "Turn on"

### **Step 3: Wait for App Passwords to Appear**
1. **After enabling 2-Step Verification**, go back to the security page
2. **Refresh the page** if needed
3. **Look for "App passwords"** section (it should now be visible)

### **Step 4: Generate App Password**
1. **Click on "App passwords"**
2. **You might need to sign in again**
3. **Click "Select app"** → Choose **"Mail"**
4. **Click "Select device"** → Choose **"Other"** → Type **"Schedulely Business"**
5. **Click "Generate"**
6. **Copy the 16-character password** (like: `abcd efgh ijkl mnop`)
7. **Remove spaces**: `abcdefghijklmnop`

## 🔍 **If You Still Don't See "App passwords":**

### **Option 1: Check Your Account Type**
- **Personal Gmail accounts**: App passwords are available
- **Google Workspace accounts**: May need admin approval
- **Some older accounts**: May not have this feature

### **Option 2: Alternative Method**
If you can't find App passwords, you can use:

1. **Go to**: https://myaccount.google.com/apppasswords
2. **Or try**: https://security.google.com/settings/security/apppasswords

### **Option 3: Use "Less Secure Apps" (Not Recommended)**
If App passwords don't work:
1. **Go to**: https://myaccount.google.com/lesssecureapps
2. **Turn on "Allow less secure apps"**
3. **Use your regular Gmail password** (not recommended for security)

## 🎯 **What You Should See:**

### **Before 2-Step Verification:**
- ❌ No "App passwords" section visible

### **After 2-Step Verification:**
- ✅ "App passwords" section appears
- ✅ You can generate app passwords
- ✅ More secure authentication

## 🔧 **Troubleshooting:**

### **"App passwords" still not visible:**
1. **Make sure 2-Step Verification is ON**
2. **Wait a few minutes** after enabling
3. **Refresh the page**
4. **Try a different browser**
5. **Check if you're using a Google Workspace account**

### **Can't enable 2-Step Verification:**
1. **Make sure you have a phone number** on your account
2. **Try using a different phone number**
3. **Check if your account has any restrictions**

## 🚀 **Once You Get the App Password:**

1. **Copy the 16-character password**
2. **Run the setup script**:
   ```bash
   node scripts/update-smtp-config.js
   ```
3. **Enter your Gmail address**
4. **Enter the app password**
5. **Test your email notifications**

## 📞 **Need Help?**

If you're still having trouble:
1. **Try the direct link**: https://myaccount.google.com/apppasswords
2. **Check Google's help**: https://support.google.com/accounts/answer/185833
3. **Make sure you're signed in** to the correct Google account

## 🎉 **Success!**

Once you get the app password, you'll be able to:
- ✅ **Send emails** from your business
- ✅ **Use Gmail SMTP** for free
- ✅ **Send 500 emails per day**
- ✅ **Have professional email notifications**

The key is **enabling 2-Step Verification first** - then the App passwords section will appear! 🔐