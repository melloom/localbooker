#!/usr/bin/env node

/**
 * SendGrid Email Setup Script
 * This script helps you configure SendGrid for email notifications
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('📧 SendGrid Email Setup for Schedulely Business\n');

// Function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to update .env.local file
function updateEnvFile(apiKey, fromEmail, replyTo) {
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found. Please run the push notifications setup first.');
    return false;
  }

  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update SendGrid API key
  if (envContent.includes('SENDGRID_API_KEY=')) {
    envContent = envContent.replace(
      /SENDGRID_API_KEY=.*/g,
      `SENDGRID_API_KEY=${apiKey}`
    );
  } else {
    envContent += `\n# SendGrid Configuration\nSENDGRID_API_KEY=${apiKey}\n`;
  }
  
  // Update from email
  if (envContent.includes('NOTIFICATION_FROM_EMAIL=')) {
    envContent = envContent.replace(
      /NOTIFICATION_FROM_EMAIL=.*/g,
      `NOTIFICATION_FROM_EMAIL=${fromEmail}`
    );
  } else {
    envContent += `NOTIFICATION_FROM_EMAIL=${fromEmail}\n`;
  }
  
  // Update reply-to email
  if (envContent.includes('NOTIFICATION_REPLY_TO=')) {
    envContent = envContent.replace(
      /NOTIFICATION_REPLY_TO=.*/g,
      `NOTIFICATION_REPLY_TO=${replyTo}`
    );
  } else {
    envContent += `NOTIFICATION_REPLY_TO=${replyTo}\n`;
  }
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Updated .env.local with SendGrid configuration');
    return true;
  } catch (error) {
    console.error('❌ Failed to update .env.local:', error.message);
    return false;
  }
}

// Main setup function
async function setupSendGrid() {
  console.log('🚀 Let\'s set up SendGrid for your email notifications!\n');
  
  console.log('📋 Prerequisites:');
  console.log('1. SendGrid account (sign up at https://sendgrid.com/)');
  console.log('2. API key created in SendGrid dashboard');
  console.log('3. Sender identity verified (single sender or domain)\n');
  
  // Get SendGrid API key
  const apiKey = await askQuestion('🔑 Enter your SendGrid API key (starts with SG.): ');
  
  if (!apiKey || !apiKey.startsWith('SG.')) {
    console.log('❌ Invalid API key format. SendGrid API keys should start with "SG."');
    rl.close();
    return;
  }
  
  // Get from email
  const fromEmail = await askQuestion('📧 Enter your from email address (e.g., noreply@yourdomain.com): ');
  
  if (!fromEmail || !fromEmail.includes('@')) {
    console.log('❌ Invalid email format');
    rl.close();
    return;
  }
  
  // Get reply-to email
  const replyTo = await askQuestion('📬 Enter your reply-to email address (e.g., support@yourdomain.com): ');
  
  if (!replyTo || !replyTo.includes('@')) {
    console.log('❌ Invalid email format');
    rl.close();
    return;
  }
  
  console.log('\n🔄 Updating configuration...');
  
  // Update .env.local file
  const success = updateEnvFile(apiKey, fromEmail, replyTo);
  
  if (success) {
    console.log('\n🎉 SendGrid setup completed!\n');
    console.log('📋 Next steps:');
    console.log('1. Restart your development server: npm run dev');
    console.log('2. Go to Settings → Notifications');
    console.log('3. Test email notifications');
    console.log('4. Check your email (and spam folder)\n');
    
    console.log('🔧 Configuration:');
    console.log(`- API Key: ${apiKey.substring(0, 10)}...`);
    console.log(`- From Email: ${fromEmail}`);
    console.log(`- Reply-To: ${replyTo}\n`);
    
    console.log('📚 Documentation:');
    console.log('- See SENDGRID-EMAIL-SETUP.md for detailed instructions');
    console.log('- Check SendGrid dashboard for delivery statistics\n');
    
    console.log('✨ Your email notifications are ready to go!');
  } else {
    console.log('\n❌ Setup failed. Please check the error messages above.');
  }
  
  rl.close();
}

// Run setup
setupSendGrid().catch(error => {
  console.error('❌ Setup failed:', error);
  rl.close();
});