# Database Setup Instructions for Service Categories

## Overview
This document explains how to set up the database tables needed for the new service categories functionality.

## Prerequisites
- Supabase project running (either local or remote)
- Access to run SQL migrations

## Migration Files
The following migration file needs to be run:
- `supabase/migrations/20250807235117_add_service_categories.sql`

## What This Migration Does

### 1. Creates `service_categories` table
- `id`: Unique identifier for each category
- `business_id`: Links category to a specific business
- `name`: Category name (e.g., "Massage", "Consultation")
- `description`: Optional description of the category
- `color`: Hex color code for UI display
- `icon`: Emoji or icon for the category
- `sort_order`: For ordering categories
- `is_active`: Whether the category is active
- `created_at` & `updated_at`: Timestamps

### 2. Updates `services` table
- Adds `category_id` column that references `service_categories.id`
- Services can now be organized into categories

### 3. Creates sample categories
- **Consultation**: For initial consultation services
- **Treatment**: For main treatment services  
- **Follow-up**: For maintenance and follow-up services

### 4. Auto-assigns existing services
- Automatically categorizes existing services based on their names
- Services with "consultation", "assessment", or price = 0 → Consultation
- Services with "treatment", "therapy", "massage" → Treatment
- Services with "follow", "maintenance", "check" → Follow-up

## How to Run the Migration

### Option 1: Using Supabase CLI (Recommended)
```bash
# If you have a local Supabase instance
npx supabase db push

# If you have a remote Supabase project
npx supabase db push --project-ref YOUR_PROJECT_REF
```

### Option 2: Manual SQL Execution
1. Open your Supabase dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `20250807235117_add_service_categories.sql`
4. Execute the SQL

### Option 3: Local Development
```bash
# Start local Supabase
npx supabase start

# Run migrations
npx supabase db push
```

## Verification
After running the migration, you should see:
1. New `service_categories` table in your database
2. `category_id` column added to the `services` table
3. Sample categories created for existing businesses
4. Existing services automatically categorized

## Features Available After Migration
- **ServiceCategoryManager component**: Full CRUD operations for categories and services
- **Toggle functionality**: Expand/collapse categories to show/hide services
- **Service management**: Add, edit, delete services within categories
- **Uncategorized services**: View and organize services without categories
- **Business settings integration**: New "Services" tab in business settings

## Troubleshooting

### Common Issues
1. **Docker not running**: Make sure Docker Desktop is started for local development
2. **Permission errors**: Ensure your database user has CREATE/ALTER permissions
3. **Migration conflicts**: If tables already exist, the migration will skip creation

### Rollback
If you need to rollback:
```sql
-- Drop the new column
ALTER TABLE services DROP COLUMN IF EXISTS category_id;

-- Drop the new table
DROP TABLE IF EXISTS service_categories;
```

## Next Steps
After running the migration:
1. Restart your application
2. Navigate to Business Settings → Services tab
3. Start creating categories and organizing your services
4. The new functionality will be available in your booking pages

## Support
If you encounter issues:
1. Check the Supabase logs for error messages
2. Verify all prerequisites are met
3. Ensure the migration file is complete and correct 