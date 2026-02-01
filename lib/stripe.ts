import { supabase } from './supabase';

/**
 * Invokes a Supabase Edge Function to create a Stripe Checkout Session.
 * Redirects the user to the returned Stripe URL.
 */
export const createCheckoutSession = async () => {
  try {
    // Call your backend endpoint (Supabase Edge Function)
    const { data, error } = await supabase.functions.invoke('create-checkout-session', {
      body: { 
        priceId: 'price_H5ggYndEXAMPLE', // Replace with your actual Stripe Price ID
        successUrl: window.location.origin,
        cancelUrl: window.location.origin,
      },
    });

    if (error) throw error;
    if (data?.url) {
      window.location.href = data.url;
    } else {
      throw new Error('No checkout URL returned');
    }
  } catch (err) {
    console.error('Failed to create checkout session:', err);
    throw err;
  }
};

/**
 * Invokes a Supabase Edge Function to create a Stripe Billing Portal Session.
 * Redirects the user to the Stripe Customer Portal.
 */
export const createPortalSession = async () => {
  try {
    const { data, error } = await supabase.functions.invoke('create-portal-session', {
      body: { 
        returnUrl: window.location.origin,
      },
    });

    if (error) throw error;
    if (data?.url) {
      window.location.href = data.url;
    } else {
      throw new Error('No portal URL returned');
    }
  } catch (err) {
    console.error('Failed to create portal session:', err);
    throw err;
  }
};
