'use server';

/**
 * Server Action to check customer trust score via BD Courier API.
 * Uses the API Key from environment variables for security.
 */
export async function getCustomerTrustScore(phoneNumber: string) {
  try {
    const API_KEY = process.env.COURIER_TRUST_API_KEY;
    
    // Sanitize phone number (remove non-digits and ensure 11 digits)
    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.startsWith('880')) cleanPhone = cleanPhone.substring(3);
    if (cleanPhone.length > 11) cleanPhone = cleanPhone.substring(0, 11);

    if (cleanPhone.length !== 11) {
      return { success: false, message: "Invalid phone number format." };
    }

    const response = await fetch(`https://api.bdcourier.com/api/v1/search?phone=${cleanPhone}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, message: `API Error (${response.status}): ${errorText}` };
    }

    const result = await response.json();
    
    // The API usually returns success status and data object
    if (result.status === 'success' || result.success || result.data) {
      return { 
        success: true, 
        data: result.data || result // Return nested data or the whole object if direct
      };
    } else {
      return { success: false, message: result.message || "No data found for this number." };
    }
  } catch (error: any) {
    console.error("TRUST API ACTION ERROR:", error);
    return { success: false, message: "Could not connect to Trust API server." };
  }
}
