import { useState, useCallback } from 'react';
import { contentValidation } from '@/lib/services/contentValidation';

interface ValidationState {
  isValid: boolean;
  error: string;
  isPending: boolean;
  requiresModeration: boolean;
}

interface UseContentValidationOptions {
  businessId?: string;
  context?: 'business_name' | 'service_name' | 'customer_name' | 'general';
  onValidationChange?: (isValid: boolean) => void;
}

export function useContentValidation(options: UseContentValidationOptions = {}) {
  const [validationState, setValidationState] = useState<ValidationState>({
    isValid: true,
    error: '',
    isPending: false,
    requiresModeration: false
  });

  const validateContent = useCallback(async (content: string) => {
    if (!content.trim()) {
      setValidationState({
        isValid: true,
        error: '',
        isPending: false,
        requiresModeration: false
      });
      options.onValidationChange?.(true);
      return true;
    }

    setValidationState(prev => ({ ...prev, isPending: true, error: '' }));

    try {
      let result;
      
      if (options.context === 'business_name') {
        result = await contentValidation.validateBusinessName(content, options.businessId);
      } else if (options.context === 'service_name') {
        result = await contentValidation.validateServiceName(content, options.businessId || '');
      } else if (options.context === 'customer_name') {
        result = await contentValidation.validateCustomerName(content, options.businessId || '');
      } else {
        result = await contentValidation.validateBusinessName(content, options.businessId);
      }

      const newState: ValidationState = {
        isValid: result.isValid,
        error: result.isValid ? '' : result.filterResult.reasons.join(', '),
        isPending: false,
        requiresModeration: result.requiresModeration
      };

      setValidationState(newState);
      options.onValidationChange?.(result.isValid);
      
      return result.isValid;
    } catch (error) {
      console.error('Content validation error:', error);
      const newState: ValidationState = {
        isValid: false,
        error: 'Error validating content. Please try again.',
        isPending: false,
        requiresModeration: false
      };
      
      setValidationState(newState);
      options.onValidationChange?.(false);
      return false;
    }
  }, [options.businessId, options.context, options.onValidationChange]);

  const clearValidation = useCallback(() => {
    setValidationState({
      isValid: true,
      error: '',
      isPending: false,
      requiresModeration: false
    });
    options.onValidationChange?.(true);
  }, [options.onValidationChange]);

  return {
    validateContent,
    clearValidation,
    isValid: validationState.isValid,
    error: validationState.error,
    isPending: validationState.isPending,
    requiresModeration: validationState.requiresModeration
  };
}