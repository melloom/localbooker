/**
 * Content Validation Service
 * Integrates with content filter and database for real-time validation
 */

import { supabase } from '@/lib/supabase';
import { contentFilter, FilterResult } from './contentFilter';

export interface ValidationResult {
  isValid: boolean;
  filterResult: FilterResult;
  requiresModeration: boolean;
  businessConfig?: any;
}

export interface BusinessFilterConfig {
  strictMode: boolean;
  allowModeration: boolean;
  customBlockedWords: string[];
  customAllowedWords: string[];
  autoApproveThreshold: number;
}

class ContentValidationService {
  
  /**
   * Validate business name during registration
   */
  public async validateBusinessName(
    businessName: string, 
    businessId?: string
  ): Promise<ValidationResult> {
    try {
      // Get business-specific filter config
      const businessConfig = businessId ? await this.getBusinessFilterConfig(businessId) : null;
      
      // Update filter with business config
      if (businessConfig) {
        contentFilter.updateConfig({
          strictMode: businessConfig.strict_mode,
          allowModeration: businessConfig.allow_moderation,
          customBlockedWords: businessConfig.custom_blocked_words || [],
          customAllowedWords: businessConfig.custom_allowed_words || []
        });
      }

      // Filter the content
      const filterResult = contentFilter.filterContent(businessName, 'business_name');
      
      // Determine if moderation is required
      const requiresModeration = this.shouldRequireModeration(filterResult, businessConfig);
      
      // If content is flagged and moderation is allowed, add to queue
      if (!filterResult.isApproved && businessConfig?.allow_moderation && businessId) {
        await this.addToModerationQueue({
          content: businessName,
          context: 'business_name',
          businessId,
          filterResult
        });
      }

      return {
        isValid: filterResult.isApproved || requiresModeration,
        filterResult,
        requiresModeration,
        businessConfig
      };

    } catch (error) {
      console.error('Error validating business name:', error);
      // Fail safe - allow content if validation fails
      return {
        isValid: true,
        filterResult: { isApproved: true, confidence: 0, reasons: [] },
        requiresModeration: false
      };
    }
  }

  /**
   * Validate service name
   */
  public async validateServiceName(
    serviceName: string, 
    businessId: string,
    serviceId?: string
  ): Promise<ValidationResult> {
    try {
      // Get business-specific filter config
      const businessConfig = await this.getBusinessFilterConfig(businessId);
      
      // Update filter with business config
      if (businessConfig) {
        contentFilter.updateConfig({
          strictMode: businessConfig.strict_mode,
          allowModeration: businessConfig.allow_moderation,
          customBlockedWords: businessConfig.custom_blocked_words || [],
          customAllowedWords: businessConfig.custom_allowed_words || []
        });
      }

      // Filter the content
      const filterResult = contentFilter.filterContent(serviceName, 'service_name');
      
      // Determine if moderation is required
      const requiresModeration = this.shouldRequireModeration(filterResult, businessConfig);
      
      // If content is flagged and moderation is allowed, add to queue
      if (!filterResult.isApproved && businessConfig?.allow_moderation) {
        await this.addToModerationQueue({
          content: serviceName,
          context: 'service_name',
          businessId,
          serviceId,
          filterResult
        });
      }

      return {
        isValid: filterResult.isApproved || requiresModeration,
        filterResult,
        requiresModeration,
        businessConfig
      };

    } catch (error) {
      console.error('Error validating service name:', error);
      // Fail safe - allow content if validation fails
      return {
        isValid: true,
        filterResult: { isApproved: true, confidence: 0, reasons: [] },
        requiresModeration: false
      };
    }
  }

  /**
   * Validate customer name in booking
   */
  public async validateCustomerName(
    customerName: string, 
    businessId: string
  ): Promise<ValidationResult> {
    try {
      // Get business-specific filter config
      const businessConfig = await this.getBusinessFilterConfig(businessId);
      
      // Update filter with business config
      if (businessConfig) {
        contentFilter.updateConfig({
          strictMode: businessConfig.strict_mode,
          allowModeration: businessConfig.allow_moderation,
          customBlockedWords: businessConfig.custom_blocked_words || [],
          customAllowedWords: businessConfig.custom_allowed_words || []
        });
      }

      // Filter the content
      const filterResult = contentFilter.filterContent(customerName, 'customer_name');
      
      // Determine if moderation is required
      const requiresModeration = this.shouldRequireModeration(filterResult, businessConfig);
      
      // If content is flagged and moderation is allowed, add to queue
      if (!filterResult.isApproved && businessConfig?.allow_moderation) {
        await this.addToModerationQueue({
          content: customerName,
          context: 'customer_name',
          businessId,
          filterResult
        });
      }

      return {
        isValid: filterResult.isApproved || requiresModeration,
        filterResult,
        requiresModeration,
        businessConfig
      };

    } catch (error) {
      console.error('Error validating customer name:', error);
      // Fail safe - allow content if validation fails
      return {
        isValid: true,
        filterResult: { isApproved: true, confidence: 0, reasons: [] },
        requiresModeration: false
      };
    }
  }

  /**
   * Get business-specific filter configuration
   */
  private async getBusinessFilterConfig(businessId: string): Promise<BusinessFilterConfig | null> {
    try {
      const { data, error } = await supabase
        .from('content_filter_config')
        .select('*')
        .eq('business_id', businessId)
        .single();

      if (error) {
        console.error('Error fetching business filter config:', error);
        return null;
      }

      return {
        strictMode: data.strict_mode,
        allowModeration: data.allow_moderation,
        customBlockedWords: data.custom_blocked_words || [],
        customAllowedWords: data.custom_allowed_words || [],
        autoApproveThreshold: data.auto_approve_threshold
      };

    } catch (error) {
      console.error('Error getting business filter config:', error);
      return null;
    }
  }

  /**
   * Determine if content requires manual moderation
   */
  private shouldRequireModeration(
    filterResult: FilterResult, 
    businessConfig: BusinessFilterConfig | null
  ): boolean {
    if (!businessConfig?.allowModeration) {
      return false; // No moderation allowed, content is either approved or rejected
    }

    // If confidence is below auto-approve threshold, allow it
    if (filterResult.confidence < (businessConfig.autoApproveThreshold || 0.3)) {
      return false;
    }

    // If confidence is high but not 100%, require moderation
    return filterResult.confidence >= (businessConfig.autoApproveThreshold || 0.3) && 
           filterResult.confidence < 1.0;
  }

  /**
   * Add content to moderation queue
   */
  private async addToModerationQueue(params: {
    content: string;
    context: 'business_name' | 'service_name' | 'customer_name' | 'general';
    businessId: string;
    serviceId?: string;
    filterResult: FilterResult;
  }): Promise<void> {
    try {
      const { error } = await supabase
        .from('content_moderation_queue')
        .insert({
          content: params.content,
          context: params.context,
          business_id: params.businessId,
          service_id: params.serviceId,
          filter_result: params.filterResult,
          status: 'pending'
        });

      if (error) {
        console.error('Error adding to moderation queue:', error);
      }

    } catch (error) {
      console.error('Error adding to moderation queue:', error);
    }
  }

  /**
   * Update business filter configuration
   */
  public async updateBusinessFilterConfig(
    businessId: string, 
    config: Partial<BusinessFilterConfig>
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('content_filter_config')
        .upsert({
          business_id: businessId,
          strict_mode: config.strictMode,
          allow_moderation: config.allowModeration,
          custom_blocked_words: config.customBlockedWords,
          custom_allowed_words: config.customAllowedWords,
          auto_approve_threshold: config.autoApproveThreshold
        });

      if (error) {
        console.error('Error updating business filter config:', error);
        return false;
      }

      return true;

    } catch (error) {
      console.error('Error updating business filter config:', error);
      return false;
    }
  }

  /**
   * Get moderation queue for a business
   */
  public async getModerationQueue(businessId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('content_moderation_queue')
        .select(`
          *,
          services(name)
        `)
        .eq('business_id', businessId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching moderation queue:', error);
        return [];
      }

      return data || [];

    } catch (error) {
      console.error('Error fetching moderation queue:', error);
      return [];
    }
  }

  /**
   * Process moderation decision
   */
  public async processModerationDecision(
    queueItemId: string,
    decision: 'approved' | 'rejected',
    moderatorNotes?: string,
    moderatorId?: string
  ): Promise<boolean> {
    try {
      // Update queue item
      const { error: updateError } = await supabase
        .from('content_moderation_queue')
        .update({
          status: decision,
          moderator_notes: moderatorNotes,
          moderator_id: moderatorId,
          updated_at: new Date().toISOString()
        })
        .eq('id', queueItemId);

      if (updateError) {
        console.error('Error updating moderation queue:', updateError);
        return false;
      }

      // Log the decision
      const { data: queueItem } = await supabase
        .from('content_moderation_queue')
        .select('*')
        .eq('id', queueItemId)
        .single();

      if (queueItem) {
        const { error: logError } = await supabase
          .from('content_moderation_logs')
          .insert({
            content: queueItem.content,
            context: queueItem.context,
            business_id: queueItem.business_id,
            service_id: queueItem.service_id,
            user_id: queueItem.user_id,
            action: decision,
            filter_result: queueItem.filter_result,
            moderator_id: moderatorId,
            moderator_notes: moderatorNotes
          });

        if (logError) {
          console.error('Error logging moderation decision:', logError);
        }
      }

      return true;

    } catch (error) {
      console.error('Error processing moderation decision:', error);
      return false;
    }
  }
}

// Export singleton instance
export const contentValidation = new ContentValidationService();

// Export class for custom instances
export { ContentValidationService };