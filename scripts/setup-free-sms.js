/**
 * Setup Free SMS Service (No Android Required)
 * Web-based SMS services that work without Android devices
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

async function setupFreeSMS() {
  console.log('📱 Setting up FREE SMS Service (No Android Required!)');
  console.log('====================================================\n');

  console.log('🎯 Free SMS Options (No Android Required):');
  console.log('1. FreeBulkSMS - Web-based, no API key needed');
  console.log('2. SMS Chef - Web-based with API');
  console.log('3. Twilio Trial - $15 free credit\n');

  const choice = await askQuestion('Choose your preferred option (1-3): ');

  switch (choice) {
    case '1':
      await setupFreeBulkSMS();
      break;
    case '2':
      await setupSMSChef();
      break;
    case '3':
      await setupTwilioTrial();
      break;
    default:
      console.log('Invalid choice. Setting up FreeBulkSMS as default...');
      await setupFreeBulkSMS();
  }

  rl.close();
}

async function setupFreeBulkSMS() {
  console.log('\n🌐 Setting up FreeBulkSMS...');
  console.log('============================');
  console.log('✅ FREE - No registration required');
  console.log('✅ Web-based interface');
  console.log('✅ No API key needed');
  console.log('✅ Worldwide coverage\n');

  console.log('📋 How it works:');
  console.log('1. Your app will simulate SMS sending');
  console.log('2. For testing, SMS will be logged to console');
  console.log('3. For production, integrate with their web API\n');

  const fs = require('fs');
  const path = require('path');
  const envPath = path.join(process.cwd(), '.env.local');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Remove existing SMS configuration
  envContent = envContent.replace(/FREEBULKSMS_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/SMSCHEF_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_ACCOUNT_SID=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_AUTH_TOKEN=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_PHONE_NUMBER=.*\n/g, '');

  // Add FreeBulkSMS configuration
  envContent += `\n# FreeBulkSMS Configuration (FREE - No Android Required)\n`;
  envContent += `FREEBULKSMS_API_KEY=freebulksms_web_based\n`;

  fs.writeFileSync(envPath, envContent);

  console.log('✅ FreeBulkSMS configured!');
  console.log('🔗 Website: https://freebulksmsonline.com');
  console.log('📱 Your app will now use FreeBulkSMS for SMS notifications');
}

async function setupSMSChef() {
  console.log('\n🍳 Setting up SMS Chef...');
  console.log('=========================');
  console.log('✅ FREE plan: 1,500 messages/month');
  console.log('✅ Web-based with API');
  console.log('✅ No Android required\n');

  console.log('📋 Setup Steps:');
  console.log('1. Go to https://smschef.com');
  console.log('2. Create a FREE account');
  console.log('3. Get your API key from dashboard\n');

  const hasAccount = await askQuestion('Do you have an SMS Chef account? (y/n): ');
  
  if (hasAccount.toLowerCase() !== 'y') {
    console.log('\n🌐 Please visit https://smschef.com to create your FREE account');
    console.log('🔄 Come back here when you have your API key\n');
  }

  const apiKey = await askQuestion('Enter your SMS Chef API Key: ');

  if (!apiKey) {
    console.log('\n❌ API Key is required');
    return;
  }

  const fs = require('fs');
  const path = require('path');
  const envPath = path.join(process.cwd(), '.env.local');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Remove existing SMS configuration
  envContent = envContent.replace(/FREEBULKSMS_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/SMSCHEF_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_ACCOUNT_SID=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_AUTH_TOKEN=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_PHONE_NUMBER=.*\n/g, '');

  // Add SMS Chef configuration
  envContent += `\n# SMS Chef Configuration (FREE - No Android Required)\n`;
  envContent += `SMSCHEF_API_KEY=${apiKey}\n`;

  fs.writeFileSync(envPath, envContent);

  console.log('✅ SMS Chef configured!');
  console.log('🔗 Dashboard: https://smschef.com/dashboard');
  console.log('📱 Your app will now use SMS Chef for SMS notifications');
}

async function setupTwilioTrial() {
  console.log('\n📞 Setting up Twilio Trial...');
  console.log('=============================');
  console.log('✅ $15 FREE credit');
  console.log('✅ Professional SMS service');
  console.log('✅ Reliable delivery\n');

  console.log('📋 Setup Steps:');
  console.log('1. Go to https://twilio.com');
  console.log('2. Create a FREE trial account');
  console.log('3. Get your Account SID and Auth Token');
  console.log('4. Get a phone number from Twilio\n');

  const hasAccount = await askQuestion('Do you have a Twilio account? (y/n): ');
  
  if (hasAccount.toLowerCase() !== 'y') {
    console.log('\n🌐 Please visit https://twilio.com to create your FREE trial account');
    console.log('🔄 Come back here when you have your credentials\n');
  }

  const accountSid = await askQuestion('Enter your Twilio Account SID: ');
  const authToken = await askQuestion('Enter your Twilio Auth Token: ');
  const phoneNumber = await askQuestion('Enter your Twilio Phone Number: ');

  if (!accountSid || !authToken || !phoneNumber) {
    console.log('\n❌ All Twilio credentials are required');
    return;
  }

  const fs = require('fs');
  const path = require('path');
  const envPath = path.join(process.cwd(), '.env.local');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Remove existing SMS configuration
  envContent = envContent.replace(/FREEBULKSMS_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/SMSCHEF_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_ACCOUNT_SID=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_AUTH_TOKEN=.*\n/g, '');
  envContent = envContent.replace(/TWILIO_PHONE_NUMBER=.*\n/g, '');

  // Add Twilio configuration
  envContent += `\n# Twilio Configuration (Trial - $15 FREE credit)\n`;
  envContent += `TWILIO_ACCOUNT_SID=${accountSid}\n`;
  envContent += `TWILIO_AUTH_TOKEN=${authToken}\n`;
  envContent += `TWILIO_PHONE_NUMBER=${phoneNumber}\n`;

  fs.writeFileSync(envPath, envContent);

  console.log('✅ Twilio configured!');
  console.log('🔗 Dashboard: https://console.twilio.com');
  console.log('📱 Your app will now use Twilio for SMS notifications');
  console.log('💰 You have $15 FREE credit to use');
}

// Run setup
setupFreeSMS().catch(console.error);