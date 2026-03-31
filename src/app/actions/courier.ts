
'use server';

/**
 * Server Action to handle Steadfast Courier order creation with strict data rules.
 * This function handles the communication with Steadfast API and ensures
 * data types are correct to prevent 500 errors.
 */
export async function createSteadfastOrder(orderData: any) {
  try {
    // Exact Endpoint URL provided by Steadfast
    const ENDPOINT = 'https://portal.steadfast.com.bd/api/v1/create_order';
    
    // API Credentials from environment variables with hardcoded fallbacks
    const API_KEY = process.env.STEADFAST_API_KEY || 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a';
    const SECRET_KEY = process.env.STEADFAST_SECRET_KEY || 'y7nhsxtnotvykowpdk5i13r2';

    // 1. DATA TYPE CASTING: Ensure strict types for Steadfast API
    const payload = {
      invoice: String(orderData.invoice || ""),
      recipient_name: String(orderData.recipient_name || ""),
      recipient_phone: String(orderData.recipient_phone || ""),
      recipient_address: String(orderData.recipient_address || ""),
      cod_amount: Number(orderData.cod_amount || 0), // Strictly convert to Number
      note: String(orderData.note || "Dhaka Windows Hardware")
    };

    // 2. LOGGING: Print the exact payload being sent to the terminal
    console.log("PAYLOAD TO STEADFAST:", JSON.stringify(payload, null, 2));

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': API_KEY,
        'Secret-Key': SECRET_KEY
      },
      body: JSON.stringify(payload)
    });

    const status = response.status;
    const responseText = await response.text();
    
    console.log(`Steadfast API Response Status: ${status}`);

    // 3. PROPER JSON RETURN: Handle the response safely
    if (status === 200 || status === 201) {
      try {
        const result = JSON.parse(responseText);
        if (result.status === 200 || result.status === 'success') {
          return { success: true, data: result };
        } else {
          return { 
            success: false, 
            message: result.errors || result.message || "Courier rejected the booking request." 
          };
        }
      } catch (e) {
        return { 
          success: false, 
          message: `Success status ${status} but response was not valid JSON. snippet: ${responseText.substring(0, 100)}` 
        };
      }
    } else {
      // Handle 500, 403, 401 errors from Steadfast
      let displayMessage = `Courier Error ${status}.`;
      try {
        const errJson = JSON.parse(responseText);
        displayMessage = errJson.message || errJson.errors || displayMessage;
      } catch (e) {
        // If it's an HTML error page, extract a clean snippet from the content
        const cleanSnippet = responseText.replace(/<[^>]*>?/gm, '').substring(0, 150).trim();
        displayMessage += ` Details: ${cleanSnippet}...`;
      }
      return { success: false, message: displayMessage };
    }
  } catch (error: any) {
    // 4. PREVENT INTERNAL CRASHES: Catch any fatal logic errors
    console.error("STEADFAST SERVER ACTION CRITICAL ERROR:", error);
    return { 
      success: false, 
      message: `System Error: ${error.message || "Failed to execute courier action."}` 
    };
  }
}
