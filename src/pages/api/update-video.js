import { supabase } from '../../../lib/supabaseClient'

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { userId, videoBase64 } = req.body;

      if (!userId || !videoBase64) {
        return res.status(400).json({ success: false, error: "Missing userId or video" });
      }

      // Convert Base64 → buffer
      const buffer = Buffer.from(videoBase64.split(",")[1], "base64");
      const fileName = `kyc_${userId}_${Date.now()}.webm`;

      // 🔹 Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('kyc-videos') // 👈 your bucket name
        .upload(fileName, buffer, {
          contentType: 'video/webm',
          upsert: true,
        });

      if (uploadError) {
        console.error("Video upload error:", uploadError);
        return res.status(500).json({ success: false, error: uploadError.message });
      }

      // 🔹 Get public URL
      const { data: publicUrlData } = supabase
        .storage
        .from('kyc-videos')
        .getPublicUrl(fileName);

      const videoUrl = publicUrlData.publicUrl;

      // 🔹 Update users table with video URL
      const { error: updateError } = await supabase
        .from('users')
        .update({ video_url: videoUrl })
        .eq('id', userId);

      if (updateError) {
        console.error("DB update error:", updateError);
        return res.status(500).json({ success: false, error: updateError.message });
      }

      return res.status(200).json({ success: true, videoUrl });
    } catch (err) {
      console.error("Server error:", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
