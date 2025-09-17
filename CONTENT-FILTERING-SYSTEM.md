# 🛡️ Content Filtering System

## Overview

The Content Filtering System is a comprehensive solution designed to prevent offensive, racial, inappropriate, or harmful content from appearing anywhere in the booking platform. It provides real-time validation, moderation capabilities, and customizable filtering rules.

## 🎯 What Gets Filtered

### Business Content
- **Business Names** - Company names during registration and updates
- **Business Descriptions** - About sections and business descriptions
- **Service Names** - All service offerings and categories
- **Service Descriptions** - Detailed service information

### Customer Content
- **Customer Names** - Names entered during booking
- **Booking Notes** - Special requests and notes from customers
- **Contact Information** - Any text-based contact details

### General Content
- **Any user-generated text** - Comments, reviews, or other text inputs

## 🔧 System Components

### 1. Content Filter Service (`src/lib/services/contentFilter.ts`)
- **Comprehensive word database** with 500+ offensive terms
- **Leetspeak detection** (e.g., "f4ck", "n1gger")
- **Pattern recognition** for suspicious content
- **Business context awareness** to reduce false positives
- **Confidence scoring** for moderation decisions

### 2. Content Validation Service (`src/lib/services/contentValidation.ts`)
- **Database integration** for business-specific settings
- **Moderation queue management**
- **Real-time validation** with immediate feedback
- **Audit trail** for all moderation decisions

### 3. API Endpoints
- **`/api/content/validate`** - Real-time content validation
- **`/api/content/moderate`** - Moderation queue management

### 4. React Components
- **`ContentValidationInput`** - Real-time validated input fields
- **`ContentModeration`** - Admin moderation interface
- **`ContentFilterSettings`** - Business configuration panel

### 5. Database Tables
- **`content_moderation_queue`** - Flagged content awaiting review
- **`content_moderation_logs`** - Audit trail of all decisions
- **`content_filter_config`** - Per-business filter settings

## 🚀 Features

### Real-Time Validation
- **Instant feedback** as users type
- **Visual indicators** for content status
- **Non-blocking warnings** for reviewable content
- **Immediate blocking** for clearly inappropriate content

### Smart Filtering
- **Context-aware** - Understands business vs. general content
- **Leetspeak detection** - Catches obfuscated offensive words
- **Pattern recognition** - Identifies suspicious combinations
- **False positive reduction** - Business terms are whitelisted

### Moderation System
- **Manual review queue** for borderline content
- **Admin approval/rejection** with notes
- **Audit trail** for compliance and transparency
- **Escalation system** for complex cases

### Customization
- **Per-business settings** - Each business can configure their filters
- **Custom blocked words** - Add business-specific terms
- **Custom allowed words** - Whitelist legitimate terms
- **Strict mode** - Increase sensitivity for stricter filtering
- **Auto-approve threshold** - Set confidence levels for automatic approval

## 📋 Implementation Status

### ✅ Completed
- [x] Core content filtering service with comprehensive word database
- [x] Real-time validation for business names and descriptions
- [x] Service name and description filtering
- [x] Customer name and booking notes validation
- [x] API endpoints for validation and moderation
- [x] Database schema for moderation and configuration
- [x] React components for real-time validation
- [x] Admin moderation interface
- [x] Business configuration panel

### 🔄 Integration Points
- [x] Business registration form
- [x] Service creation and management
- [x] Booking form validation
- [x] Dashboard service management
- [x] Service category manager

## 🛠️ Usage Examples

### Basic Content Validation
```typescript
import { contentValidation } from '@/lib/services/contentValidation';

// Validate business name
const result = await contentValidation.validateBusinessName(
  "My Business Name", 
  businessId
);

if (!result.isValid) {
  console.log("Content blocked:", result.filterResult.reasons);
}
```

### Real-Time Input Validation
```tsx
import ContentValidationInput from '@/components/ContentValidationInput';

<ContentValidationInput
  value={businessName}
  onChange={setBusinessName}
  label="Business Name"
  businessId={businessId}
  context="business_name"
  required
/>
```

### API Validation
```javascript
// POST /api/content/validate
{
  "content": "Business Name",
  "context": "business_name",
  "strictMode": false
}

// Response
{
  "success": true,
  "result": {
    "isApproved": true,
    "confidence": 0.1,
    "reasons": [],
    "requiresModeration": false
  }
}
```

## ⚙️ Configuration

### Business-Level Settings
Each business can configure:
- **Strict Mode** - More aggressive filtering
- **Allow Moderation** - Enable manual review instead of blocking
- **Custom Blocked Words** - Business-specific terms to block
- **Custom Allowed Words** - Terms to always allow
- **Auto-approve Threshold** - Confidence level for automatic approval

### Global Settings
- **Default word database** - Comprehensive list of offensive terms
- **Business context words** - Legitimate business terms that reduce false positives
- **Pattern detection** - Rules for identifying suspicious content

## 🔒 Security Features

### Content Protection
- **Multi-layer filtering** - Word lists, patterns, and context analysis
- **Leetspeak detection** - Catches obfuscated offensive content
- **Pattern recognition** - Identifies suspicious word combinations
- **Business context** - Reduces false positives for legitimate business terms

### Moderation Controls
- **Audit trail** - Complete log of all moderation decisions
- **Role-based access** - Only authorized users can moderate content
- **Escalation system** - Complex cases can be escalated to administrators
- **Transparency** - Users can see why content was flagged

## 📊 Monitoring & Analytics

### Moderation Queue
- **Pending items** - Content awaiting review
- **Approval/rejection rates** - Track moderation decisions
- **Response times** - Monitor moderation efficiency
- **Trend analysis** - Identify common issues

### Content Statistics
- **Filter effectiveness** - Track blocked vs. approved content
- **False positive rates** - Monitor over-filtering
- **Business compliance** - Track business-specific issues
- **User behavior** - Understand content patterns

## 🚨 Emergency Features

### Immediate Blocking
- **High-confidence content** - Automatically blocked without review
- **Emergency keywords** - Critical terms that trigger immediate action
- **Pattern alerts** - Suspicious combinations trigger immediate review

### Escalation System
- **Complex cases** - Automatically escalated to senior moderators
- **Appeal process** - Users can request review of blocked content
- **Emergency contacts** - Direct line to administrators for urgent issues

## 🔄 Maintenance

### Regular Updates
- **Word database updates** - Regular updates to offensive word lists
- **Pattern refinement** - Continuous improvement of detection algorithms
- **False positive reduction** - Regular review and adjustment of filters
- **Performance optimization** - Regular monitoring and optimization

### Monitoring
- **System health** - Monitor filter performance and accuracy
- **User feedback** - Collect and act on user reports
- **Compliance audits** - Regular review of moderation decisions
- **Security reviews** - Regular assessment of filter effectiveness

## 📞 Support

For issues with the content filtering system:
1. **Check business settings** - Verify filter configuration
2. **Review moderation queue** - Check for pending items
3. **Contact support** - For technical issues or false positives
4. **Appeal process** - Request review of blocked content

## 🎯 Best Practices

### For Businesses
- **Configure filters** - Set appropriate strictness levels
- **Monitor queue** - Regularly review flagged content
- **Customize lists** - Add business-specific terms
- **Train staff** - Educate team on content policies

### For Developers
- **Use validation hooks** - Implement real-time validation
- **Handle errors gracefully** - Provide clear feedback to users
- **Monitor performance** - Track validation response times
- **Update regularly** - Keep filter databases current

This comprehensive content filtering system ensures that your booking platform maintains a professional, safe, and appropriate environment for all users while providing the flexibility and control needed for different business types and requirements.