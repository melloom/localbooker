import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailPayload {
  business_email: string | null;
  customer_email: string;
  business_name: string;
  service: string;
  date: string;
  time: string;
  customer_name: string;
  customer_phone?: string;
  notes?: string;
}

async function sendEmail(to: string, subject: string, html: string) {
  const key = Deno.env.get("SENDGRID_API_KEY");
  if (!key) throw new Error("SENDGRID_API_KEY not set");
  const resp = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: "noreply@localbiz-booking.pro", name: "LocalBiz Booking Pro" },
      subject,
      content: [{ type: "text/html", value: html }],
    }),
  });
  if (!resp.ok) {
    const t = await resp.text();
    console.error("SendGrid error:", t);
    throw new Error("Failed to send email");
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  try {
    const payload = (await req.json()) as EmailPayload;

    const summary = `<p><strong>${payload.business_name}</strong></p>
    <p>Service: ${payload.service}<br/>
    When: ${payload.date} at ${payload.time}<br/>
    Customer: ${payload.customer_name} (${payload.customer_email}${payload.customer_phone ? ", " + payload.customer_phone : ""})</p>
    ${payload.notes ? `<p>Notes: ${payload.notes}</p>` : ""}`;

    if (payload.business_email) {
      await sendEmail(
        payload.business_email,
        `New booking – ${payload.service} (${payload.date} ${payload.time})`,
        `<h2>New booking</h2>${summary}`
      );
    }

    await sendEmail(
      payload.customer_email,
      `Your booking with ${payload.business_name}`,
      `<h2>Booking confirmed</h2>${summary}<p>Thanks for booking!</p>`
    );

    // Optional SMS via Twilio (placeholder)
    // const TWILIO_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
    // const TWILIO_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
    // if (TWILIO_SID && TWILIO_TOKEN && payload.customer_phone) {
    //   // Implement SMS sending here if desired
    // }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message ?? "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
