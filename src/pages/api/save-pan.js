// import { supabase } from '../../../lib/supabaseClient'

// export default async function handler(req, res) {
//   if (req.method === 'POST') {
//     try {
//       const { panNumber, name, dob, address, aadhar } = req.body;

//       // Insert data into the 'users' table
//       const { data, error } = await supabase
//         .from('users')
//         .insert([{ 
//           pan_number: panNumber, 
//           name, 
//           dob, 
//           address,
//           aadhar
//         }]);

//       if (error) {
//         console.error('Supabase insert error:', error);
//         return res.status(500).json({ success: false, error: error.message });
//       }

//       return res.status(200).json({ success: true, data });
//     } catch (err) {
//       console.error('Server error:', err);
//       return res.status(500).json({ success: false, error: err.message });
//     }
//   } else {
//     res.setHeader('Allow', ['POST']);
//     res.status(405).end(`Method ${req.method} Not Allowed`);
//   }
// }


import { supabase } from '../../../lib/supabaseClient'

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { panNumber, name, dob, address, aadhar, videoBase64 } = req.body;

      let videoPath = null;

      // 🔹 If video is present, upload it to Supabase Storage
      if (videoBase64) {
        const buffer = Buffer.from(videoBase64.split(",")[1], "base64");
        const fileName = `kyc_${Date.now()}.webm`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('kyc-videos')
          .upload(fileName, buffer, {
            contentType: 'video/webm',
            upsert: true,
          });

        if (uploadError) {
          console.error('Video upload error:', uploadError);
          return res.status(500).json({ success: false, error: uploadError.message });
        }

        // Get public URL
        const { data: publicUrlData } = supabase
          .storage
          .from('kyc-videos')
          .getPublicUrl(fileName);

        videoPath = publicUrlData.publicUrl;
      }

      // 🔹 Insert into Postgres
      const { data, error } = await supabase
        .from('users')
        .insert([{ 
          pan_number: panNumber, 
          name, 
          dob, 
          address,
          aadhar,
          video_url: videoPath
        }])
        .select('id'); 

      if (error) {
        console.error('Supabase insert error:', error);
        return res.status(500).json({ success: false, error: error.message });
      }

      return res.status(200).json({ success: true, userId: data[0].id });
    //   return res.status(200).json({ success: true, data });
    } catch (err) {
      console.error('Server error:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
