import { Resend } from 'resend';

import { SENDER_EMAIL, APP_NAME } from '@/lib/constants';
import LoginEmail from '@/email/login';
import RegisterWelcomeEmail from '@/email/register';
import PurchaseReceiptEmail from '@/email/purchase-receipt';
import { Order } from '@/types';

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error('RESEND_API_KEY is not set; skipping email send');
    return null;
  }

  return new Resend(apiKey);
}

export const sendPurchaseReceipt = async ({ order }: { order: Order }) => {
  const resend = getResendClient();
  if (!resend) return;

  await resend.emails.send({
    from: `${APP_NAME} <${SENDER_EMAIL}>`,
    to: order.user.email,
    subject: `Order Confirmation ${order.id}`,
    react: <PurchaseReceiptEmail order={order} />,
  });
};

export const sendLoginWelcome = async ({ email }: { email: string }) => {
  const resend = getResendClient();
  if (!resend) return;

  await resend.emails.send({
    from: `${APP_NAME} <${SENDER_EMAIL}>`,
    to: email,
    subject: 'You Are Logged In',
    react: <LoginEmail />,
  });
};

export const sendRegisterWelcome = async ({ email, name }: { email: string; name: string }) => {
  const resend = getResendClient();
  if (!resend) return;

  await resend.emails.send({
    from: `${APP_NAME} <${SENDER_EMAIL}>`,
    to: email,
    subject: `Welcome to ${APP_NAME}!`,
    react: <RegisterWelcomeEmail name={name} />,
  });
};
