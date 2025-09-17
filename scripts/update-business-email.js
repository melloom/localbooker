#!/usr/bin/env node

/**
 * Update Business Email Configuration Script
 * This script helps you update your email configuration to use a professional business email
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('📧 Business Email Configuration Update\n');

// Function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to update .env.local file
function updateEnvFile(businessEmail, replyToEmail) {
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env.local file not found.');
    return false;
  }

  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update notification settings
  envContent = envContent.replace(
    /NOTIFICATION_FROM_EMAIL=.*/g,
    `NOTIFICATION_FROM_EMAIL=${businessEmail}`
  );
  
  envContent = envContent.replace(
    /NOTIFICATION_REPLY_TO=.*/g,
    `NOTIFICATION_REPLY_TO=${replyToEmail}`
  );
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Updated .env.local with business email configuration');
    return true;
  } catch (error) {
    console.error('❌ Failed to update .env.local:', error.message);
    return false;
  }
}

// Main function
async function updateBusinessEmail() {
  console.log('🚀 Let\'s update your business email configuration!\n');
  
  console.log('📋 Current Issue:');
  console.log('Your personal Gmail is showing as the "From" address in emails.');
  console.log('We need to change this to a professional business email.\n');
  
  console.log('🎯 Options:');
  console.log('1. Use a business domain email (e.g., noreply@yourbusiness.com)');
  console.log('2. Create a new Gmail for your business (e.g., yourbusiness@gmail.com)');
  console.log('3. Use email aliases in your existing Gmail\n');
  
  // Get business email
  const businessEmail = await askQuestion('📧 Enter your business email address (e.g., noreply@yourbusiness.com): ');
  
  if (!businessEmail || !businessEmail.includes('@')) {
    console.log('❌ Please enter a valid email address');
    rl.close();
    return;
  }
  
  // Get reply-to email
  const replyToEmail = await askQuestion('📬 Enter your reply-to email address (default: same as business email): ');
  const finalReplyTo = replyToEmail || businessEmail;
  
  console.log('\n🔄 Updating configuration...');
  
  // Update .env.local file
  const success = updateEnvFile(businessEmail, finalReplyTo);
  
  if (success) {
    console.log('\n🎉 Business email configuration updated!\n');
    console.log('📋 Next steps:');
    console.log('1. Restart your development server: npm run dev');
    console.log('2. Go to Settings → Notifications');
    console.log('3. Send a test email to verify the new sender address');
    console.log('4. Check that emails now come FROM your business email\n');
    
    console.log('🔧 Configuration:');
    console.log(`- From Email: ${businessEmail}`);
    console.log(`- Reply-To: ${finalReplyTo}`);
    console.log(`- SMTP: Still using Gmail SMTP (smtp.gmail.com:587)`);
    console.log(`- Authentication: Still using your Gmail app password\n`);
    
    console.log('📊 How it works:');
    console.log('✅ Gmail SMTP sends emails FROM your business email');
    console.log('✅ Emails go TO your customers\' email addresses');
    console.log('✅ Customers see your business email as the sender');
    console.log('✅ Your personal Gmail stays private\n');
    
    console.log('⚠️  Important Notes:');
    console.log('• Make sure the business email address exists');
    console.log('• If using a domain email, set up email forwarding');
    console.log('• Test the configuration to ensure emails are delivered\n');
    
    console.log('✨ Your business email is now configured!');
  } else {
    console.log('\n❌ Update failed. Please check the error messages above.');
  }
  
  rl.close();
}

// Run update
updateBusinessEmail().catch(error => {
  console.error('❌ Update failed:', error);
  rl.close();
});