#!/usr/bin/env node

/**
 * Gmail SMTP Setup Script
 * This script helps you configure Gmail SMTP for free email notifications
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('📧 Gmail SMTP Setup for Schedulely Business\n');

// Function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to update .env.local file
function updateEnvFile(email, appPassword, fromEmail, replyTo) {
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found. Please run the push notifications setup first.');
    return false;
  }

  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Remove any existing email provider configurations
  envContent = envContent.replace(/SENDGRID_API_KEY=.*\n/g, '');
  envContent = envContent.replace(/AWS_ACCESS_KEY_ID=.*\n/g, '');
  envContent = envContent.replace(/AWS_SECRET_ACCESS_KEY=.*\n/g, '');
  envContent = envContent.replace(/AWS_REGION=.*\n/g, '');
  envContent = envContent.replace(/RESEND_API_KEY=.*\n/g, '');
  
  // Add Gmail SMTP configuration
  const smtpConfig = `
# Email Configuration - Gmail SMTP (Free)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=${email}
SMTP_PASS=${appPassword}

# Notification Settings
NOTIFICATION_FROM_EMAIL=${fromEmail}
NOTIFICATION_REPLY_TO=${replyTo}
`;

  // Add SMTP config if not already present
  if (!envContent.includes('SMTP_HOST=')) {
    envContent += smtpConfig;
  } else {
    // Update existing SMTP config
    envContent = envContent.replace(
      /SMTP_HOST=.*\nSMTP_PORT=.*\nSMTP_USER=.*\nSMTP_PASS=.*\n/g,
      `SMTP_HOST=smtp.gmail.com\nSMTP_PORT=587\nSMTP_USER=${email}\nSMTP_PASS=${appPassword}\n`
    );
  }
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Updated .env.local with Gmail SMTP configuration');
    return true;
  } catch (error) {
    console.error('❌ Failed to update .env.local:', error.message);
    return false;
  }
}

// Main setup function
async function setupGmailSMTP() {
  console.log('🚀 Let\'s set up Gmail SMTP for FREE email notifications!\n');
  
  console.log('📋 Prerequisites:');
  console.log('1. Gmail account');
  console.log('2. 2-Factor Authentication enabled');
  console.log('3. App password generated\n');
  
  console.log('🔧 Step-by-step setup:');
  console.log('1. Go to https://myaccount.google.com/security');
  console.log('2. Enable 2-Step Verification if not already enabled');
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
  
  // Get from email
  const fromEmail = await askQuestion('📤 Enter your from email address (default: same as Gmail): ');
  const finalFromEmail = fromEmail || email;
  
  // Get reply-to email
  const replyTo = await askQuestion('📬 Enter your reply-to email address (default: same as Gmail): ');
  const finalReplyTo = replyTo || email;
  
  console.log('\n🔄 Updating configuration...');
  
  // Update .env.local file
  const success = updateEnvFile(email, appPassword, finalFromEmail, finalReplyTo);
  
  if (success) {
    console.log('\n🎉 Gmail SMTP setup completed!\n');
    console.log('📋 Next steps:');
    console.log('1. Restart your development server: npm run dev');
    console.log('2. Go to Settings → Notifications');
    console.log('3. Test email notifications');
    console.log('4. Check your email (and spam folder)\n');
    
    console.log('🔧 Configuration:');
    console.log(`- Gmail: ${email}`);
    console.log(`- From Email: ${finalFromEmail}`);
    console.log(`- Reply-To: ${finalReplyTo}\n`);
    
    console.log('📊 Gmail SMTP Benefits:');
    console.log('✅ Completely FREE');
    console.log('✅ 500 emails per day limit');
    console.log('✅ Easy setup');
    console.log('✅ Reliable delivery\n');
    
    console.log('⚠️  Important Notes:');
    console.log('• Emails may go to spam folder initially');
    console.log('• Use a business email for better deliverability');
    console.log('• Consider upgrading to a professional service later\n');
    
    console.log('✨ Your FREE email notifications are ready!');
  } else {
    console.log('\n❌ Setup failed. Please check the error messages above.');
  }
  
  rl.close();
}

// Run setup
setupGmailSMTP().catch(error => {
  console.error('❌ Setup failed:', error);
  rl.close();
});