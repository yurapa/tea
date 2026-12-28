import { generateAccessToken, paypal } from '../lib/paypal';

const hasPayPalCredentials = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_APP_SECRET);
const describePayPal = hasPayPalCredentials ? describe : describe.skip;

describePayPal('PayPal sandbox API', () => {
  test('generates a PayPal access token', async () => {
    const tokenResponse = await generateAccessToken();

    expect(typeof tokenResponse).toBe('string');
    expect(tokenResponse.length).toBeGreaterThan(0);
  });

  test('creates a PayPal order', async () => {
    const price = 10.0;

    const orderResponse = await paypal.createOrder(price);

    expect(orderResponse).toHaveProperty('id');
    expect(orderResponse).toHaveProperty('status');
    expect(orderResponse.status).toBe('CREATED');
  });
});

test('simulates capturing a PayPal order', async () => {
  const orderId = '100';

  const mockCapturePayment = jest.spyOn(paypal, 'capturePayment').mockResolvedValue({
    status: 'COMPLETED',
  });

  const captureResponse = await paypal.capturePayment(orderId);
  expect(captureResponse).toHaveProperty('status', 'COMPLETED');

  mockCapturePayment.mockRestore();
});
