/**
 * Generate VAPID keys for Web Push notifications
 * Run this script to generate your VAPID keys
 */

const webpush = require('web-push');

console.log('🔑 Generating VAPID keys for Web Push notifications...\n');

try {
  const vapidKeys = webpush.generateVAPIDKeys();
  
  console.log('✅ VAPID keys generated successfully!\n');
  console.log('📋 Add these to your .env.local file:\n');
  console.log('VAPID_PUBLIC_KEY=' + vapidKeys.publicKey);
  console.log('VAPID_PRIVATE_KEY=' + vapidKeys.privateKey);
  console.log('\n🔧 Configuration:');
  console.log('1. Copy the keys above to your .env.local file');
  console.log('2. Restart your development server');
  console.log('3. Test push notifications in your app');
  console.log('\n⚠️  Security Note:');
  console.log('- Keep your private key secure');
  console.log('- Never commit private keys to version control');
  console.log('- Use environment variables in production');
  
} catch (error) {
  console.error('❌ Error generating VAPID keys:', error.message);
  console.log('\n💡 Make sure you have web-push installed:');
  console.log('npm install web-push');
}