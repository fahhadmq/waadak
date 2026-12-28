export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id, status } = req.body || {};

  const allowed = ["done", "working", "not_started"];

  if (!id || !allowed.includes(status)) {
    return res.status(400).json({ error: "Invalid request" });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return res.status(500).json({ error: "Database configuration missing" });
  }

  try {
    const response = await fetch(
      `${url}/rest/v1/promises?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`,
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          review_status: status,
          reviewed_at: new Date().toISOString()
        })
      }
    );

    if (!response.ok) {
      return res.status(500).json({ error: "تعذر حفظ المراجعة" });
    }

    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "تعذر الاتصال بقاعدة البيانات" });
  }
} 
