
'use server';

/**
 * Server Action to handle Steadfast Courier order creation.
 * Updated with strict data type handling and cleaning to prevent 500 Server Errors.
 */
export async function createSteadfastOrder(orderData: any) {
  try {
    // API Credentials
    const API_KEY = 'gkwmlyxl4gjdskpxduomjuvtptxvtx2a';
    const SECRET_KEY = 'y7nhsxtnotvykowpdk5i13r2';
    const ENDPOINT = 'https://portal.steadfast.com.bd/api/v1/create_order';

    // 1. DATA PREPARATION: Ensure exact types and clean values
    // Steadfast is extremely picky about types and special characters
    const payload = {
      invoice: String(orderData.invoice || "").trim(),
      recipient_name: String(orderData.recipient_name || "Customer").trim().replace(/[^\w\s]/gi, ''),
      recipient_phone: String(orderData.recipient_phone || "").trim(),
      recipient_address: String(orderData.recipient_address || "").trim().replace(/[^\w\s,.-]/gi, ''),
      cod_amount: Math.round(Number(orderData.cod_amount || 0)), // MUST be a numeric Integer
      note: String(orderData.note || "Dhaka Windows Hardware Order").trim().substring(0, 100)
    };

    console.log("SENDING TO STEADFAST:", JSON.stringify(payload, null, 2));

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
    
    console.log(`Steadfast API Status: ${status}`);

    if (status === 200 || status === 201) {
      try {
        const result = JSON.parse(responseText);
        // Steadfast returns status 200 inside the body too on success
        if (result.status === 200 || result.status === 'success') {
          return { success: true, data: result };
        } else {
          return { 
            success: false, 
            message: result.errors || result.message || "Steadfast rejected the data. Check phone/address format." 
          };
        }
      } catch (e) {
        return { 
          success: false, 
          message: "API success but response was invalid JSON." 
        };
      }
    } else {
      // Handle HTML error pages or generic 500s
      let errorMessage = "Steadfast Server Error (500).";
      try {
        const errJson = JSON.parse(responseText);
        errorMessage = errJson.message || errorMessage;
      } catch(e) {
        // Not JSON, probably HTML
        if (responseText.includes('recipient_phone')) errorMessage = "Invalid Phone Number format.";
        else if (responseText.includes('recipient_address')) errorMessage = "Address is too short or invalid.";
      }
      
      return { 
        success: false, 
        message: `Courier Error ${status}: ${errorMessage}` 
      };
    }
  } catch (error: any) {
    console.error("CRITICAL COURIER ACTION ERROR:", error);
    return { 
      success: false, 
      message: `System Error: ${error.message || "Failed to connect to Steadfast."}` 
    };
  }
}
