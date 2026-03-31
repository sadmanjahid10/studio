
'use server';

/**
 * Server Action to handle Steadfast Courier order creation.
 * Follows strict rules for endpoint, headers, and payload structure.
 */
export async function createSteadfastOrder(orderData: any) {
  try {
    // Exact Endpoint URL provided by Steadfast
    const ENDPOINT = 'https://portal.steadfast.com.bd/api/v1/create_order';
    
    // API Credentials provided by the user
    const API_KEY = 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a';
    const SECRET_KEY = 'y7nhsxtnotvykowpdk5i13r2';

    console.log("Initiating Steadfast API Call with payload:", JSON.stringify(orderData));

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Api-Key': API_KEY,
        'Secret-Key': SECRET_KEY
      },
      body: JSON.stringify(orderData)
    });

    const status = response.status;
    const text = await response.text();
    
    console.log(`Steadfast API Response Status: ${status}`);

    let result;
    try {
      result = JSON.parse(text);
    } catch (e) {
      // Extract snippet of HTML error if JSON parsing fails
      const errorSnippet = text.length > 200 ? text.substring(0, 200) + "..." : text;
      return { 
        success: false, 
        message: `Status: ${status}. Server returned non-JSON response. This usually happens if the payload format is wrong or keys are invalid. Raw: ${errorSnippet}` 
      };
    }

    // Steadfast returns 200 for success
    if (response.ok && (result.status === 200 || result.status === 'success')) {
      return { success: true, data: result };
    } else {
      // Handle structured error responses
      const errorMsg = result.errors || result.message || "Courier rejected the booking request.";
      return { 
        success: false, 
        message: typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg 
      };
    }
  } catch (error: any) {
    console.error("Steadfast Fetch Fatal Error:", error);
    return { success: false, message: error.message || "Failed to reach courier server." };
  }
}
