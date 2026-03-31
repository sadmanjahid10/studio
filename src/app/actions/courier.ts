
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
        'Secret-Key': 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    const text = await response.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch (e) {
      console.error("Steadfast API returned non-JSON response:", text);
      return { success: false, message: "Invalid response from Steadfast API." };
    }

    if (response.ok && result.status === 200) {
      return { success: true, data: result };
    } else {
      return { success: false, message: result.errors || result.message || "Courier booking failed." };
    }
  } catch (error: any) {
    console.error("Courier Action Error:", error);
    return { success: false, message: error.message || "Internal server error connecting to courier." };
  }
}
