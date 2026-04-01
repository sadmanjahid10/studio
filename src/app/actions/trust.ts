
'use server';

/**
 * Server Action to check customer trust score via BD Courier Trust API.
 * Updated to use exact endpoint and POST method as per new documentation.
 */
export async function getCustomerTrustScore(phoneNumber: string) {
  try {
    const API_KEY = process.env.COURIER_TRUST_API_KEY;
    
    // Sanitize phone number (remove non-digits and ensure 11 digits)
    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.startsWith('880')) cleanPhone = cleanPhone.substring(3);
    // Ensure it's 11 digits (e.g. 017xxxxxxxx)
    if (cleanPhone.length > 11) cleanPhone = cleanPhone.substring(cleanPhone.length - 11);

    if (cleanPhone.length !== 11) {
      return { success: false, message: "Invalid phone number format. Must be 11 digits." };
    }

    // Exact endpoint from documentation
    const ENDPOINT = 'https://api.bdcourier.com/courier-check';

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ phone: cleanPhone }),
      cache: 'no-store'
    });

    const responseText = await response.text();
    
    if (!response.ok) {
      return { success: false, message: `API Error (${response.status})` };
    }

    try {
      const result = JSON.parse(responseText);
      
      // Standard response handling for BD Courier API
      if (result.status === 'success' || result.success || result.data) {
        return { 
          success: true, 
          data: result.data || result 
        };
      } else {
        return { success: false, message: result.message || "No history found for this number." };
      }
    } catch (e) {
      return { success: false, message: "Received invalid JSON from server." };
    }
  } catch (error: any) {
    console.error("TRUST API ACTION ERROR:", error);
    return { success: false, message: "Could not connect to Trust API server." };
  }
}
