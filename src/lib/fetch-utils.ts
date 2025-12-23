/**
 * Safe fetch utility that handles JSON parsing errors
 */

export async function safeFetchJson<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ data?: T; error?: { code: string; message: string }; success: boolean }> {
  try {
    const response = await fetch(url, options);

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Non-JSON response received:', {
        url,
        status: response.status,
        contentType,
        preview: text.substring(0, 200),
      });
      return {
        success: false,
        error: {
          code: 'INVALID_RESPONSE',
          message: 'Server returned non-JSON response',
        },
      };
    }

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || {
          code: 'HTTP_ERROR',
          message: `HTTP ${response.status}: ${response.statusText}`,
        },
      };
    }

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.error('Fetch error:', error);
    return {
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: error.message || 'Network error occurred',
      },
    };
  }
}

