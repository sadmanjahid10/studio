
'use server';

/**
 * Server Action to handle Steadfast Courier order creation.
 * Hardcoded credentials to ensure no environment variable issues.
 * Added strict type checking and logging for debugging.
 */
export async function createSteadfastOrder(orderData: any) {
  try {
    // Steadfast API Credentials provided by user
    const API_KEY = 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a';
    const SECRET_KEY = 'y7nhsxtnotvykowpdk5i13r2';
    const ENDPOINT = 'https://portal.steadfast.com.bd/api/v1/create_order';

    // 1. DATA PREPARATION: Ensure exact types required by Steadfast
    const payload = {
      invoice: String(orderData.invoice || ""),
      recipient_name: String(orderData.recipient_name || "Customer"),
      recipient_phone: String(orderData.recipient_phone || ""),
      recipient_address: String(orderData.recipient_address || ""),
      cod_amount: Math.round(Number(orderData.cod_amount || 0)), // Must be an Integer
      note: String(orderData.note || "Dhaka Windows Hardware Order")
    };

    // Log the payload to server terminal for owner visibility
    console.log("INITIATING STEADFAST API CALL:", JSON.stringify(payload, null, 2));

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': API_KEY,
        'Secret-Key': SECRET_KEY,
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      cache: 'no-store'
    });

    const status = response.status;
    const responseText = await response.text();
    
    console.log(`Steadfast Response Status: ${status}`);

    // 2. RESPONSE HANDLING: Handle JSON vs HTML errors
    if (status === 200 || status === 201) {
      try {
        const result = JSON.parse(responseText);
        if (result.status === 200 || result.status === 'success') {
          return { success: true, data: result };
        } else {
          return { 
            success: false, 
            message: result.errors || result.message || "Courier rejected the request." 
          };
        }
      } catch (e) {
        return { 
          success: false, 
          message: "API returned 200 but response was not valid JSON." 
        };
      }
    } else {
      // If server returns 500 HTML page, return a cleaner message
      let errorDetail = responseText.substring(0, 50);
      if (responseText.includes('<!DOCTYPE html>')) {
        errorDetail = "Server returned an error page. Check credentials or data format.";
      }
      return { 
        success: false, 
        message: `Courier Error ${status}: ${errorDetail}` 
      };
    }
  } catch (error: any) {
    console.error("CRITICAL COURIER ACTION ERROR:", error);
    return { 
      success: false, 
      message: `System Error: ${error.message || "Failed to connect to courier."}` 
    };
  }
}
