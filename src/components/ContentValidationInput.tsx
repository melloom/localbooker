import React, { useState, useEffect } from 'react';
import { useContentValidation } from '@/hooks/useContentValidation';
import { ExclamationTriangleIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

interface ContentValidationInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  type?: 'text' | 'textarea' | 'email' | 'tel';
  rows?: number;
  businessId?: string;
  context?: 'business_name' | 'service_name' | 'customer_name' | 'general';
  className?: string;
  disabled?: boolean;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export default function ContentValidationInput({
  value,
  onChange,
  onBlur,
  placeholder,
  label,
  required = false,
  type = 'text',
  rows = 3,
  businessId,
  context = 'general',
  className = '',
  disabled = false,
  validateOnChange = true,
  validateOnBlur = true
}: ContentValidationInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [hasBlurred, setHasBlurred] = useState(false);

  const { validateContent, isValid, error, isPending, requiresModeration } = useContentValidation({
    businessId,
    context
  });

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = async (newValue: string) => {
    setLocalValue(newValue);
    onChange(newValue);

    if (validateOnChange && newValue.trim()) {
      await validateContent(newValue);
    }
  };

  const handleBlur = async () => {
    setHasBlurred(true);
    
    if (validateOnBlur && localValue.trim()) {
      await validateContent(localValue);
    }
    
    onBlur?.();
  };

  const getInputClasses = () => {
    const baseClasses = 'w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors';
    
    if (isPending) {
      return `${baseClasses} border-blue-300 bg-blue-50`;
    }
    
    if (hasBlurred && !isValid) {
      return `${baseClasses} border-red-300 bg-red-50`;
    }
    
    if (hasBlurred && isValid && requiresModeration) {
      return `${baseClasses} border-yellow-300 bg-yellow-50`;
    }
    
    if (hasBlurred && isValid) {
      return `${baseClasses} border-green-300 bg-green-50`;
    }
    
    return `${baseClasses} border-gray-300 ${className}`;
  };

  const renderInput = () => {
    if (type === 'textarea') {
      return (
        <textarea
          value={localValue}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled || isPending}
          rows={rows}
          className={getInputClasses()}
        />
      );
    }

    return (
      <input
        type={type}
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        required={required}
        disabled={disabled || isPending}
        className={getInputClasses()}
      />
    );
  };

  const renderStatusIcon = () => {
    if (isPending) {
      return <ClockIcon className="h-4 w-4 text-blue-500 animate-spin" />;
    }
    
    if (hasBlurred && !isValid) {
      return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
    }
    
    if (hasBlurred && isValid && requiresModeration) {
      return <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500" />;
    }
    
    if (hasBlurred && isValid) {
      return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
    }
    
    return null;
  };

  const renderStatusMessage = () => {
    if (isPending) {
      return <p className="text-xs text-blue-600 mt-1">Validating content...</p>;
    }
    
    if (hasBlurred && !isValid) {
      return <p className="text-xs text-red-600 mt-1">{error}</p>;
    }
    
    if (hasBlurred && isValid && requiresModeration) {
      return <p className="text-xs text-yellow-600 mt-1">Content is under review and may be moderated</p>;
    }
    
    if (hasBlurred && isValid) {
      return <p className="text-xs text-green-600 mt-1">Content approved</p>;
    }
    
    return null;
  };

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {renderInput()}
        {renderStatusIcon() && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {renderStatusIcon()}
          </div>
        )}
      </div>
      
      {renderStatusMessage()}
    </div>
  );
}