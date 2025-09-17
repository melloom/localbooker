/**
 * Utility functions for better error handling and async operations
 */

export interface AsyncResult<T> {
  data?: T;
  error?: string;
  success: boolean;
}

/**
 * Safely execute an async function and return a consistent result
 */
export async function safeAsync<T>(
  asyncFn: () => Promise<T>,
  errorMessage = 'An unexpected error occurred'
): Promise<AsyncResult<T>> {
  try {
    const data = await asyncFn();
    return {
      data,
      success: true,
    };
  } catch (error) {
    console.error('SafeAsync error:', error);
    return {
      error: error instanceof Error ? error.message : errorMessage,
      success: false,
    };
  }
}

/**
 * Handle promise rejections gracefully
 */
export function handlePromise<T>(promise: Promise<T>): Promise<AsyncResult<T>> {
  return promise
    .then((data) => ({ data, success: true }))
    .catch((error) => {
      console.error('Promise rejection handled:', error);
      return {
        error: error instanceof Error ? error.message : 'Promise rejected',
        success: false,
      };
    });
}

/**
 * Debounce function to prevent rapid successive calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}