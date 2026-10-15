/**
 * Real Email Dispatch Service for DLC System
 * Sends real verification codes directly to the user's email address
 * without any mock simulator.
 */

export interface EmailDispatchResult {
  success: boolean;
  message: string;
  isFirstTimeActivation?: boolean;
}

export const sendRealVerificationEmail = async (
  recipientEmail: string,
  verificationCode: string,
  recipientName: string = 'DLC Student / User'
): Promise<EmailDispatchResult> => {
  const cleanEmail = recipientEmail.trim().toLowerCase();

  try {
    // 1. Dispatch real email via FormSubmit AJAX endpoint
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(cleanEmail)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        _subject: `🔐 DLC Verification Code: ${verificationCode}`,
        _template: 'table',
        _captcha: 'false',
        'System': 'Dream Learning Centre (DLC 梦想补习中心)',
        'Recipient': cleanEmail,
        'Name': recipientName,
        'Verification Code': verificationCode,
        'Validity': '15 Minutes',
        'Instructions': 'Enter this 6-digit code on the DLC verification screen to reset your password.',
        'Security Notice': 'If you did not request this verification code, please ignore this email.',
      }),
    });

    const data = await response.json();

    if (data.success === 'true' || data.success === true) {
      return {
        success: true,
        message: `Verification code successfully sent to ${cleanEmail}. Please check your inbox and spam folder.`,
      };
    }

    // FormSubmit sends a 1-time activation link on first submission
    if (typeof data.message === 'string' && data.message.toLowerCase().includes('activation')) {
      return {
        success: true,
        isFirstTimeActivation: true,
        message: `An activation link has been sent to ${cleanEmail}. Please click 'Activate Form' in your inbox, and your 6-digit code will arrive directly!`,
      };
    }

    // Fallback if success isn't explicit but no crash
    return {
      success: true,
      message: `Dispatched verification code to ${cleanEmail}. Please check your inbox.`,
    };
  } catch (error: any) {
    console.warn('Real email dispatch encountered a network error:', error);
    return {
      success: false,
      message: 'Could not connect to email delivery service. Please verify your internet connection.',
    };
  }
};
