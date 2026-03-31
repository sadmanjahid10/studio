
'use server';

/**
 * Server Action to handle Steadfast Courier order creation.
 * Optimized for better error detection and data handling.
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
    
    // Log response code for debugging in server logs
    console.log(`Steadfast API Response Status: ${status}`);

    let result;
    try {
      result = JSON.parse(text);
    } catch (e) {
      // If server returns HTML (common for 500 error), extract error if possible or show snippet
      const errorSnippet = text.length > 150 ? text.substring(0, 150) + "..." : text;
      return { 
        success: false, 
        message: `Courier Server Error (Status: ${status}). Server returned non-JSON response. This usually means invalid phone number format or API key issue. Raw: ${errorSnippet}` 
      };
    }

    if (response.ok && (result.status === 200 || result.status === 'success')) {
      return { success: true, data: result };
    } else {
      // Handle structured errors from Steadfast
      const errorMsg = result.errors || result.message || result.error || "Courier rejected the booking request.";
      return { 
        success: false, 
        message: typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg 
      };
    }
  } catch (error: any) {
    console.error("Courier Fetch Error:", error);
    return { success: false, message: error.message || "Failed to reach courier server." };
  }
}
