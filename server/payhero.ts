/**
 * PayHero Kenya API v2 Live Payment Gateway Integration
 * Reference: Official PayHero API Documentation (https://payhero.co.ke)
 */

export interface PayHeroInitiateParams {
  amount: number;
  phoneNumber: string;
  externalReference: string;
  customerName?: string;
  callbackUrl?: string;
}

export interface PayHeroInitiateResult {
  success: boolean;
  message: string;
  checkoutRequestId?: string;
  payheroReference?: string;
  rawResponse?: any;
  credentialsConfigured: boolean;
}

/**
 * Normalizes Kenyan phone numbers to standard format (e.g. '0712345678' -> '0712345678' or '254712345678')
 */
export function formatKenyanPhone(phone: string): string {
  let cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.startsWith('254')) {
    return cleaned;
  }
  if (cleaned.startsWith('0')) {
    return '254' + cleaned.substring(1);
  }
  return cleaned;
}

export function formatKenyanPhoneLocal(phone: string): string {
  let cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.startsWith('254')) {
    return '0' + cleaned.substring(3);
  }
  return cleaned;
}

/**
 * Validates whether credentials for live PayHero are provided
 */
export function arePayHeroCredentialsConfigured(): boolean {
  const username = process.env.PAYHERO_USERNAME;
  const password = process.env.PAYHERO_PASSWORD;
  const channelId = process.env.PAYHERO_CHANNEL_ID;
  return Boolean(username && password && channelId && channelId.trim() !== '');
}

/**
 * Sends a real M-Pesa STK Push via PayHero API v2
 * Endpoint: POST https://backend.payhero.co.ke/api/v2/payments
 */
export async function initiatePayHeroPayment(params: PayHeroInitiateParams): Promise<PayHeroInitiateResult> {
  const username = process.env.PAYHERO_USERNAME;
  const password = process.env.PAYHERO_PASSWORD;
  const channelId = process.env.PAYHERO_CHANNEL_ID;
  const configuredCallback = process.env.PAYHERO_CALLBACK_URL;

  if (!username || !password || !channelId) {
    return {
      success: false,
      message: 'PayHero credentials not configured. Please set PAYHERO_USERNAME, PAYHERO_PASSWORD, and PAYHERO_CHANNEL_ID in your environment variables.',
      credentialsConfigured: false
    };
  }

  const basicAuth = Buffer.from(`${username.trim()}:${password.trim()}`).toString('base64');
  const callbackUrl = params.callbackUrl || configuredCallback || `${process.env.APP_URL || ''}/api/payments/payhero-callback`;

  // PayHero accepts channel_id as integer, provider as "m-pesa", and phone_number
  const payload = {
    amount: Math.round(params.amount),
    phone_number: formatKenyanPhoneLocal(params.phoneNumber), // Local 07... or 01... format
    channel_id: parseInt(channelId.trim(), 10),
    provider: 'm-pesa',
    external_reference: params.externalReference,
    callback_url: callbackUrl,
    customer_name: params.customerName || 'Safari Guest'
  };

  try {
    console.log(`[PayHero] Initiating live STK push to PayHero API v2 for ref ${params.externalReference}...`);
    const response = await fetch('https://backend.payhero.co.ke/api/v2/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${basicAuth}`
      },
      body: JSON.stringify(payload)
    });

    const data: any = await response.json().catch(() => null);
    console.log(`[PayHero] Response status: ${response.status}`, data);

    if (response.ok && (response.status === 200 || response.status === 201)) {
      const checkoutId = data?.CheckoutRequestID || data?.checkout_request_id || data?.reference || data?.id || '';
      return {
        success: true,
        message: data?.message || data?.response || 'STK Push sent successfully to phone. Please enter your M-Pesa PIN on your phone.',
        checkoutRequestId: String(checkoutId),
        payheroReference: String(data?.reference || data?.id || checkoutId),
        rawResponse: data,
        credentialsConfigured: true
      };
    } else {
      const errorMsg = data?.message || data?.error || data?.detail || `PayHero returned HTTP ${response.status}`;
      return {
        success: false,
        message: `PayHero error: ${errorMsg}`,
        rawResponse: data,
        credentialsConfigured: true
      };
    }
  } catch (error: any) {
    console.error('[PayHero] Network or execution error:', error);
    return {
      success: false,
      message: `Failed to connect to PayHero: ${error?.message || 'Network error'}`,
      credentialsConfigured: true
    };
  }
}

/**
 * Queries PayHero transactions API if available to verify status
 * Endpoint: GET https://backend.payhero.co.ke/api/v2/transactions?reference=...
 */
export async function checkPayHeroTransaction(reference: string): Promise<any | null> {
  const username = process.env.PAYHERO_USERNAME;
  const password = process.env.PAYHERO_PASSWORD;
  if (!username || !password) return null;

  try {
    const basicAuth = Buffer.from(`${username.trim()}:${password.trim()}`).toString('base64');
    const response = await fetch(`https://backend.payhero.co.ke/api/v2/transactions?reference=${encodeURIComponent(reference)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${basicAuth}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (e) {
    console.error('[PayHero] Status check request error:', e);
  }
  return null;
}
