import { supabase } from "../../../lib/supabaseClient";


export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  try {
    const { userId, videoUrl } = req.body;

    if (!userId || !videoUrl) {
      return res.status(400).json({ success: false, error: "Missing userId or videoUrl" });
    }

    console.log("📩 Updating video for userId:", userId, "URL:", videoUrl);

    // 👇 Update user row
    const { data, error } = await supabase
      .from("users")
      .update({ video_url: videoUrl })
      .eq("id", userId)
      .select();

    if (error) {
      console.error("❌ Supabase update error:", error);
      return res.status(500).json({ success: false, error: error.message });
    }

    console.log("✅ DB update success:", data);

    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("❌ API server error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
}

