const SMS_IR_BASE = "https://api.sms.ir/v1";

export async function sendOtpSms(mobile: string, code: string) {
  const res = await fetch(`${SMS_IR_BASE}/send/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-API-KEY": process.env.SMS_IR_API_KEY!,
    },
    body: JSON.stringify({
      mobile,
      templateId: Number(process.env.SMS_IR_OTP_TEMPLATE_ID),
      parameters: [{ name: "CODE", value: code }],
    }),
  });

  const data = await res.json();

  if (data.status !== 1) {
    throw new Error(data.message || "ارسال پیامک ناموفق بود");
  }

  return data.data as { messageId: number; cost: number };
}

// Sends ONE message to a batch of up to 100 numbers (sms.ir's hard limit).
export async function sendBulkSms(
  mobiles: string[],
  messageText: string,
  lineNumber: number,
  sendDateTime: number | null = null
) {
  const res = await fetch(`${SMS_IR_BASE}/send/bulk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-API-KEY": process.env.SMS_IR_API_KEY!,
    },
    body: JSON.stringify({
      lineNumber,
      messageText,
      mobiles,
      sendDateTime,
    }),
  });

  const data = await res.json();

  if (data.status !== 1) {
    throw new Error(data.message || "ارسال پیامک گروهی ناموفق بود");
  }

  return data.data as {
    packId: string;
    messageIds: number[];
    cost: number;
  };
}

// Cancels a scheduled send (must be more than 3 minutes before send time).
export async function cancelScheduledSms(packId: string) {
  const res = await fetch(`${SMS_IR_BASE}/send/scheduled/${packId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      "X-API-KEY": process.env.SMS_IR_API_KEY!,
    },
  });

  const data = await res.json();

  if (data.status !== 1) {
    throw new Error(data.message || "لغو ارسال زمانبندی شده ناموفق بود");
  }

  return data.data as { returnedCreditCount: number; smsCount: number };
}

// Notifies everyone who clicked "موجود شد خبرم کن" for a product.
// Deletes their subscriptions afterwards so each request fires only once.
// Never throws: a failed SMS must not break saving the product.
export async function notifyBackInStock(productId: string) {
  const { prisma } = await import("./prisma");

  const subs = await prisma.stockSubscription.findMany({
    where: { productId },
    include: { user: { select: { phone: true } }, product: true },
  });
  if (subs.length === 0) return;

  const { name, slug } = subs[0].product;
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  const text = `گالری ساعت سیلور\nمحصول «${name}» موجود شد.\n${base}/products/${slug}`;
  const mobiles = subs.map((s) => s.user.phone);
  const lineNumber = Number(process.env.SMS_IR_LINE_NUMBER);

  try {
    for (let i = 0; i < mobiles.length; i += 100) {
      await sendBulkSms(mobiles.slice(i, i + 100), text, lineNumber);
    }
    await prisma.stockSubscription.deleteMany({ where: { productId } });
  } catch (err) {
    // Keep the subscriptions so a later save can retry.
    console.error("Back-in-stock SMS failed:", err);
  }
}