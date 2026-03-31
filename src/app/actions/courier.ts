
'use server';

/**
 * Server Action to handle Steadfast Courier order creation.
 * This avoids CORS issues by making the request from the server.
 */
export async function createSteadfastOrder(orderData: any) {
  try {
    const response = await fetch('https://portal.steadfast.com.bd/api/v1/create_order', {
      method: 'POST',
      headers: {
        'Api-Key': 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a',
        'Secret-Key': 'y7nhsxtnotvykowpdk5i13r2',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    const status = response.status;
    const text = await response.text();
    
    let result;
    try {
      result = JSON.parse(text);
    } catch (e) {
      // If parsing fails, the response might be an HTML error page (like 403 or 500)
      console.error(`Steadfast API non-JSON response (Status: ${status}):`, text);
      return { 
        success: false, 
        message: `Courier Server Error (Status: ${status}). Server returned non-JSON response. Please check API keys.` 
      };
    }

    if (response.ok && (result.status === 200 || result.status === 'success')) {
      return { success: true, data: result };
    } else {
      // Return specific error from Steadfast if available
      const errorMsg = result.errors || result.message || result.error || "Courier booking failed.";
      return { 
        success: false, 
        message: typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg 
      };
    }
  } catch (error: any) {
    console.error("Courier Action Error:", error);
    return { success: false, message: error.message || "Internal server error connecting to courier." };
  }
}
