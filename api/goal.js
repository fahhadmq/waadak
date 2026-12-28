 export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Missing id" });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return res.status(500).json({ error: "Database configuration missing" });
  }

  try {
    const response = await fetch(
      `${url}/rest/v1/promises?id=eq.${encodeURIComponent(id)}&select=goal,review_status`
      , {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.length) {
      return res.status(404).json({ error: "الوعد غير موجود" });
    }

    return res.status(200).json(data[0]);
  } catch {
    return res.status(500).json({ error: "تعذر الاتصال بقاعدة البيانات" });
  }
}
