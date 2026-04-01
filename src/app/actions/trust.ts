
'use server';

/**
 * Server Action to check customer trust score via Courier Trust API.
 * Uses the API Key from environment variables for security.
 * Corrected Endpoint: couriertrust.com (The aggregated trust platform in BD)
 */
export async function getCustomerTrustScore(phoneNumber: string) {
  try {
    const API_KEY = process.env.COURIER_TRUST_API_KEY;
    
    // Sanitize phone number (remove non-digits and ensure 11 digits)
    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.startsWith('880')) cleanPhone = cleanPhone.substring(3);
    if (cleanPhone.length > 11) cleanPhone = cleanPhone.substring(0, 11);

    if (cleanPhone.length !== 11) {
      return { success: false, message: "Invalid phone number format. Must be 11 digits." };
    }

    // Courier Trust typically uses this endpoint structure
    const response = await fetch(`https://couriertrust.com/api/v1/search?phone=${cleanPhone}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    const responseText = await response.text();
    
    if (!response.ok) {
      return { success: false, message: `API Error (${response.status}): ${responseText}` };
    }

    try {
      const result = JSON.parse(responseText);
      
      // Courier Trust API usually returns status: "success" and data object
      if (result.status === 'success' || result.success || result.data) {
        return { 
          success: true, 
          data: result.data || result // Return nested data or the whole object
        };
      } else {
        return { success: false, message: result.message || "No history found for this number." };
      }
    } catch (e) {
      return { success: false, message: "Received invalid data from Trust server." };
    }
  } catch (error: any) {
    console.error("TRUST API ACTION ERROR:", error);
    return { success: false, message: "Could not connect to Trust API server." };
  }
}
