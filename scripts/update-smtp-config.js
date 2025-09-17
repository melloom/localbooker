#!/usr/bin/env node

/**
 * Update SMTP Configuration Script
 * This script helps you update your .env.local with Gmail SMTP settings
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('📧 Gmail SMTP Configuration Update\n');

// Function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to update .env.local file
function updateEnvFile(email, appPassword) {
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found.');
    return false;
  }

  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update SMTP configuration
  envContent = envContent.replace(
    /SMTP_HOST=.*/g,
    'SMTP_HOST=smtp.gmail.com'
  );
  
  envContent = envContent.replace(
    /SMTP_PORT=.*/g,
    'SMTP_PORT=587'
  );
  
  envContent = envContent.replace(
    /SMTP_USER=.*/g,
    `SMTP_USER=${email}`
  );
  
  envContent = envContent.replace(
    /SMTP_PASS=.*/g,
    `SMTP_PASS=${appPassword}`
  );
  
  // Update notification settings
  envContent = envContent.replace(
    /NOTIFICATION_FROM_EMAIL=.*/g,
    `NOTIFICATION_FROM_EMAIL=${email}`
  );
  
  envContent = envContent.replace(
    /NOTIFICATION_REPLY_TO=.*/g,
    `NOTIFICATION_REPLY_TO=${email}`
  );
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Updated .env.local with Gmail SMTP configuration');
    return true;
  } catch (error) {
    console.error('❌ Failed to update .env.local:', error.message);
    return false;
  }
}

// Main function
async function updateSMTPConfig() {
  console.log('🚀 Let\'s update your Gmail SMTP configuration!\n');
  
  console.log('📋 Prerequisites:');
  console.log('1. Gmail account');
  console.log('2. 2-Factor Authentication enabled');
  console.log('3. App password generated\n');
  
  console.log('🔧 If you haven\'t done this yet:');
  console.log('1. Go to https://myaccount.google.com/security');
  console.log('2. Enable 2-Step Verification');
  console.log('3. Go to "App passwords" section');
  console.log('4. Generate a new app password for "Mail"');
  console.log('5. Copy the 16-character password\n');
  
  // Get Gmail email
  const email = await askQuestion('📧 Enter your Gmail address: ');
  
  if (!email || !email.includes('@gmail.com')) {
    console.log('❌ Please enter a valid Gmail address');
    rl.close();
    return;
  }
  
  // Get app password
  const appPassword = await askQuestion('🔑 Enter your Gmail app password (16 characters): ');
  
  if (!appPassword || appPassword.length !== 16) {
    console.log('❌ App password should be 16 characters long');
    rl.close();
    return;
  }
  
  console.log('\n🔄 Updating configuration...');
  
  // Update .env.local file
  const success = updateEnvFile(email, appPassword);
  
  if (success) {
    console.log('\n🎉 Gmail SMTP configuration updated!\n');
    console.log('📋 Next steps:');
    console.log('1. Restart your development server: npm run dev');
    console.log('2. Go to Settings → Notifications');
    console.log('3. Check that "Email Notifications" shows "Configured"');
    console.log('4. Send a test email\n');
    
    console.log('🔧 Configuration:');
    console.log(`- Gmail: ${email}`);
    console.log(`- SMTP Host: smtp.gmail.com`);
    console.log(`- SMTP Port: 587`);
    console.log(`- From Email: ${email}`);
    console.log(`- Reply-To: ${email}\n`);
    
    console.log('📊 How it works:');
    console.log('✅ Your Gmail sends emails FROM your business');
    console.log('✅ Emails go TO your customers\' email addresses');
    console.log('✅ Each customer controls their own notification preferences');
    console.log('✅ 500 emails per day limit (more than enough!)\n');
    
    console.log('✨ Your email notifications are ready!');
  } else {
    console.log('\n❌ Update failed. Please check the error messages above.');
  }
  
  rl.close();
}

// Run update
updateSMTPConfig().catch(error => {
  console.error('❌ Update failed:', error);
  rl.close();
});