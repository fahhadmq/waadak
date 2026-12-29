
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { goal } = req.body || {};

  if (!goal || typeof goal !== "string" || !goal.trim()) {
    return res.status(400).json({ error: "اكتب وعدك أولاً" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Database configuration missing" });
  }

  try {
    const id = crypto.randomUUID();

    const response = await fetch(`${supabaseUrl}/rest/v1/promises`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Prefer: "return=representation"
      },
      body: JSON.stringify({ id, goal: goal.trim() })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Supabase error:", data);
      return res.status(500).json({ error: "تعذر حفظ الوعد" });
    }

    return res.status(200).json({ id: data[0].id });
  } catch (error) {
    console.error("Create error:", error);
    return res.status(500).json({ error: "تعذر الاتصال بقاعدة البيانات" });
  }
}
