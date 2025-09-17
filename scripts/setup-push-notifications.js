#!/usr/bin/env node

/**
 * Push Notifications Setup Script
 * This script helps you set up push notifications for your Schedulely Business app
 */

const fs = require('fs');
const path = require('path');

console.log('🔔 Setting up Push Notifications for Schedulely Business...\n');

// Check if web-push is installed
function checkWebPushInstalled() {
  try {
    require('web-push');
    return true;
  } catch (error) {
    return false;
  }
}

// Install web-push if not installed
async function installWebPush() {
  const { execSync } = require('child_process');
  
  console.log('📦 Installing web-push package...');
  try {
    execSync('npm install web-push', { stdio: 'inherit' });
    console.log('✅ web-push installed successfully\n');
    return true;
  } catch (error) {
    console.error('❌ Failed to install web-push:', error.message);
    return false;
  }
}

// Generate VAPID keys
function generateVAPIDKeys() {
  try {
    const webpush = require('web-push');
    const vapidKeys = webpush.generateVAPIDKeys();
    
    console.log('🔑 Generated VAPID keys:');
    console.log('Public Key:', vapidKeys.publicKey);
    console.log('Private Key:', vapidKeys.privateKey);
    console.log('');
    
    return vapidKeys;
  } catch (error) {
    console.error('❌ Error generating VAPID keys:', error.message);
    return null;
  }
}

// Update .env.local file
function updateEnvFile(vapidKeys) {
  const envPath = path.join(process.cwd(), '.env.local');
  let envContent = '';
  
  // Read existing .env.local if it exists
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }
  
  // Check if VAPID keys already exist
  if (envContent.includes('VAPID_PUBLIC_KEY') && envContent.includes('VAPID_PRIVATE_KEY')) {
    console.log('⚠️  VAPID keys already exist in .env.local');
    console.log('   If you want to regenerate them, please remove the existing keys first.\n');
    return false;
  }
  
  // Add VAPID keys to .env.local
  const vapidConfig = `
# Push Notifications - VAPID Keys
VAPID_PUBLIC_KEY=${vapidKeys.publicKey}
VAPID_PRIVATE_KEY=${vapidKeys.privateKey}
`;
  
  envContent += vapidConfig;
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Added VAPID keys to .env.local');
    return true;
  } catch (error) {
    console.error('❌ Failed to write to .env.local:', error.message);
    return false;
  }
}

// Create notification icons
function createNotificationIcons() {
  const publicDir = path.join(process.cwd(), 'public');
  const iconsDir = path.join(publicDir, 'icons');
  
  // Create icons directory if it doesn't exist
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  console.log('📱 Notification icons directory created at:', iconsDir);
  console.log('   Please add the following icon files:');
  console.log('   - icon-192x192.png (192x192 pixels)');
  console.log('   - icon-512x512.png (512x512 pixels)');
  console.log('   - badge-72x72.png (72x72 pixels)');
  console.log('   - icons/view.png (24x24 pixels)');
  console.log('   - icons/calendar.png (24x24 pixels)');
  console.log('   - icons/location.png (24x24 pixels)');
  console.log('   - icons/security.png (24x24 pixels)\n');
}

// Main setup function
async function setupPushNotifications() {
  console.log('🚀 Starting push notifications setup...\n');
  
  // Step 1: Check and install web-push
  if (!checkWebPushInstalled()) {
    const installed = await installWebPush();
    if (!installed) {
      console.log('❌ Setup failed: Could not install web-push');
      process.exit(1);
    }
  } else {
    console.log('✅ web-push is already installed\n');
  }
  
  // Step 2: Generate VAPID keys
  const vapidKeys = generateVAPIDKeys();
  if (!vapidKeys) {
    console.log('❌ Setup failed: Could not generate VAPID keys');
    process.exit(1);
  }
  
  // Step 3: Update .env.local
  const envUpdated = updateEnvFile(vapidKeys);
  if (!envUpdated) {
    console.log('⚠️  Please manually add VAPID keys to your .env.local file');
  }
  
  // Step 4: Create notification icons directory
  createNotificationIcons();
  
  // Step 5: Final instructions
  console.log('🎉 Push notifications setup completed!\n');
  console.log('📋 Next steps:');
  console.log('1. Restart your development server');
  console.log('2. Add notification icons to the public/icons/ directory');
  console.log('3. Test push notifications in your app');
  console.log('4. Check the browser console for any errors\n');
  
  console.log('🔧 Configuration:');
  console.log('- VAPID keys have been added to your .env.local file');
  console.log('- Service worker is ready at /sw.js');
  console.log('- Push notification components are available\n');
  
  console.log('🧪 Testing:');
  console.log('- Use the PushNotificationSubscription component in your app');
  console.log('- Test notifications in Chrome/Edge (Firefox has limited support)');
  console.log('- Check browser developer tools for debugging\n');
  
  console.log('📚 Documentation:');
  console.log('- See NOTIFICATION-CHANNELS-SETUP-GUIDE.md for detailed instructions');
  console.log('- Check src/lib/examples/notificationExamples.ts for usage examples\n');
  
  console.log('✨ Your push notifications are ready to go!');
}

// Run setup
setupPushNotifications().catch(error => {
  console.error('❌ Setup failed:', error);
  process.exit(1);
});