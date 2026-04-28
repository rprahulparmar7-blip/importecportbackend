const axios = require('axios');

/**
 * Send OTP via Fast2SMS (India)
 * Sign up at https://fast2sms.com to get API key
 */
const sendOTP = async (mobile, otp) => {
  try {
    // Option 1: Fast2SMS (Recommended for India - Free tier available)
    const response = await axios.get('https://www.fast2sms.com/dev/bulkV2', {
      params: {
        authorization: process.env.FAST2SMS_API_KEY,
        variables_values: otp,
        route: 'otp',
        numbers: mobile,
      },
      headers: { 'cache-control': 'no-cache' }
    });
    console.log('OTP sent via Fast2SMS:', response.data);
    return { success: true };
  } catch (error) {
    console.error('Fast2SMS Error:', error.message);
    
    // Fallback: Log OTP to console (for development)
    console.log(`\n=============================`);
    console.log(`📱 OTP for ${mobile}: ${otp}`);
    console.log(`=============================\n`);
    return { success: true, devMode: true };
  }
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = { sendOTP, generateOTP };
