
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { amount } = req.body || {};
    const allowedAmounts = [2, 5, 10, 25];

    if (!allowedAmounts.includes(Number(amount))) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    const apiKey = process.env.HITPAY_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "Payment not configured" });
    }

    const body = new URLSearchParams();
    body.append("amount", Number(amount).toFixed(2));
    body.append("currency", "MYR");
    body.append("payment_methods[]", "touch_n_go");
    body.append("purpose", "SNOWY Support");

    const response = await fetch(
      "https://api.hit-pay.com/v1/payment-requests",
      {
        method: "POST",
        headers: {
          "X-BUSINESS-API-KEY": apiKey,
          "X-Requested-With": "XMLHttpRequest",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(400).json({
        error: "HitPay payment request failed"
      });
    }

    return res.status(200).json({
      checkout_url: data.url
    });

  } catch (error) {
    return res.status(500).json({
      error: "Unable to create payment"
    });
  }
};
