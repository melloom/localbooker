/**
 * Setup TextBee SMS Service
 * Free SMS gateway using your Android device
 */

const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function setupTextBeeSMS() {
  console.log('🚀 Setting up TextBee SMS Service (FREE!)');
  console.log('==========================================\n');

  console.log('📱 TextBee turns your Android phone into a free SMS gateway!');
  console.log('✅ FREE plan: 50 messages/day, 300 messages/month');
  console.log('✅ No credit card required');
  console.log('✅ Easy setup in minutes\n');

  console.log('📋 Setup Steps:');
  console.log('1. Go to https://textbee.dev');
  console.log('2. Create a FREE account');
  console.log('3. Download the TextBee Android app');
  console.log('4. Generate an API key in your dashboard');
  console.log('5. Scan QR code with the app to connect your device');
  console.log('6. Get your Device ID from the dashboard\n');

  const hasAccount = await askQuestion('Do you already have a TextBee account? (y/n): ');
  
  if (hasAccount.toLowerCase() !== 'y') {
    console.log('\n🌐 Please visit https://textbee.dev to create your FREE account');
    console.log('📱 Download the Android app from Google Play Store');
    console.log('🔄 Come back here when you have your API key and Device ID\n');
  }

  const apiKey = await askQuestion('Enter your TextBee API Key: ');
  const deviceId = await askQuestion('Enter your TextBee Device ID: ');

  if (!apiKey || !deviceId) {
    console.log('\n❌ API Key and Device ID are required');
    process.exit(1);
  }

  console.log('\n🔧 Adding TextBee configuration to your .env.local file...');

  // Read current .env.local file
  const fs = require('fs');
  const path = require('path');
  const envPath = path.join(process.cwd(), '.env.local');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Remove existing TextBee configuration
  envContent = envContent.replace(/TEXTBEE_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/TEXTBEE_DEVICE_ID=.*\n/g, '');

  // Add new TextBee configuration
  envContent += `\n# TextBee SMS Configuration (FREE)\n`;
  envContent += `TEXTBEE_API_KEY=${apiKey}\n`;
  envContent += `TEXTBEE_DEVICE_ID=${deviceId}\n`;

  // Write back to .env.local
  fs.writeFileSync(envPath, envContent);

  console.log('✅ TextBee configuration added to .env.local');
  console.log('\n🎉 Setup Complete!');
  console.log('==========================================');
  console.log('📱 Your Android device is now your SMS gateway');
  console.log('📊 Check your TextBee dashboard for usage stats');
  console.log('🔄 Restart your development server to apply changes');
  console.log('\n💡 Tips:');
  console.log('• Keep your Android device connected to internet');
  console.log('• Keep the TextBee app running in background');
  console.log('• Free plan: 50 SMS/day, 300 SMS/month');
  console.log('• Upgrade to Pro for unlimited messages ($6.99/month)');
  console.log('\n🔗 Useful Links:');
  console.log('• Dashboard: https://textbee.dev/dashboard');
  console.log('• API Docs: https://api.textbee.dev');
  console.log('• Support: https://textbee.dev/contact');

  rl.close();
}

// Run setup
setupTextBeeSMS().catch(console.error);