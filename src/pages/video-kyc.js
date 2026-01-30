// "use client";
// import { useEffect, useRef, useState } from "react";

// export default function VideoKYC() {
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const [cameraReady, setCameraReady] = useState(false);
//   const [permissionsGranted, setPermissionsGranted] = useState(false);
//   const [currentQuestion, setCurrentQuestion] = useState("");
//   const [questionIndex, setQuestionIndex] = useState(0);
//   const [lang, setLang] = useState("en");
//   const [loading, setLoading] = useState(false);

//   const questions = {
//     en: ["What is your name?", "What is your date of birth?", "What is your address?"],
//     hi: ["आपका नाम क्या है?", "आपकी जन्म तिथि क्या है?", "आपका पता क्या है?"],
//   };

//   // Set language from query string
//   useEffect(() => {
//     const urlLang = new URLSearchParams(window.location.search).get("lang");
//     setLang(urlLang === "hi" ? "hi" : "en");
//   }, []);

//   // Attach stream to <video> whenever it updates
//   useEffect(() => {
//     if (videoRef.current && cameraStream) {
//       videoRef.current.srcObject = cameraStream;
//       setTimeout(() => {
//         videoRef.current.play().catch((err) => console.error("Video play error:", err));
//       }, 50);
//     }
//   }, [cameraStream]);

//   // Request camera and microphone permissions
//   const requestPermissions = async () => {
//     if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
//       alert("Camera/microphone access is not supported in this browser.");
//       return;
//     }
//     setLoading(true);
//     try {
//       let stream;
//       try {
//         // Try front camera first
//         stream = await navigator.mediaDevices.getUserMedia({
//           video: { facingMode: { ideal: "user" } },
//           audio: true,
//         });
//       } catch (err) {
//         console.warn("Front camera failed, falling back to default:", err);
//         stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//       }
//       setCameraStream(stream);
//       setPermissionsGranted(true);
//       setCameraReady(true);
//     } catch (error) {
//       console.error("Media permission error:", error);
//       alert("Please allow camera and microphone access.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Text-to-Speech for questions
//   const speakQuestion = (text) => {
//     const utter = new SpeechSynthesisUtterance(text);
//     utter.lang = lang === "hi" ? "hi-IN" : "en-US";
//     window.speechSynthesis.speak(utter);
//   };

//   // Ask next question
//   const askNextQuestion = async () => {
//     if (questionIndex < questions[lang].length) {
//       const q = questions[lang][questionIndex];
//       setCurrentQuestion(q);
//       speakQuestion(q);
//       setQuestionIndex((prev) => prev + 1);
//       await recordAnswer();
//     } else {
//       setCurrentQuestion(
//         lang === "hi"
//           ? "अब हम पीछे के कैमरे पर स्विच कर रहे हैं। कृपया अपना दस्तावेज़ स्कैन करें।"
//           : "Now switching to back camera. Please scan your document."
//       );
//       await switchToBackCamera();
//     }
//   };

//   // Record audio answer
//   const recordAnswer = async () => {
//     if (!cameraStream) return;
//     const audioTrack = cameraStream.getAudioTracks()[0];
//     const audioStream = new MediaStream([audioTrack]);
//     const mediaRecorder = new MediaRecorder(audioStream);
//     const chunks = [];

//     return new Promise((resolve) => {
//       mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
//       mediaRecorder.onstop = async () => {
//         const blob = new Blob(chunks, { type: "audio/webm" });
//         const formData = new FormData();
//         formData.append("audio", blob, "answer.webm");

//         try {
//           const response = await fetch("http://127.0.0.1:8000/api/stt", {
//             method: "POST",
//             body: formData,
//           });
//           const data = await response.json();
//           console.log("Transcription:", data.transcript);
//         } catch (err) {
//           console.error("STT error:", err);
//         }

//         resolve();
//       };

//       mediaRecorder.start();
//       setTimeout(() => mediaRecorder.stop(), 5000);
//     });
//   };

//   // Switch to back camera
//   const switchToBackCamera = async () => {
//     if (cameraStream) {
//       cameraStream.getTracks().forEach((track) => track.stop());
//     }
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: { ideal: "environment" } },
//         audio: false,
//       });
//       setCameraStream(stream);
//     } catch (error) {
//       console.error("Back camera error:", error);
//       alert("Could not access back camera.");
//     }
//   };

//   return (
//     <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
//       <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-md text-center">
//         <h1 className="text-xl font-bold text-blue-600 mb-4">
//           {lang === "hi" ? "वीडियो KYC" : "Video KYC"}
//         </h1>

//         {loading && (
//           <div className="flex flex-col items-center mb-4">
//             <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//             <p className="mt-2 text-gray-700">
//               {lang === "hi" ? "अनुमतियाँ जांची जा रही हैं..." : "Checking permissions..."}
//             </p>
//           </div>
//         )}

//         {!permissionsGranted && !loading && (
//           <button
//             onClick={requestPermissions}
//             className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
//           >
//             {lang === "hi" ? "अनुमति दें" : "Allow Camera & Audio Access"}
//           </button>
//         )}

//         {permissionsGranted && (
//           <div>
//             <video
//               ref={videoRef}
//               autoPlay
//               muted
//               playsInline
//               className="w-full h-64 rounded-md border mb-4 bg-black"
//             ></video>
//             <p className="text-lg font-semibold text-gray-700 mb-4">{currentQuestion}</p>
//             {questionIndex < questions[lang].length && (
//               <button
//                 onClick={askNextQuestion}
//                 className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
//               >
//                 {lang === "hi" ? "प्रश्न पूछें" : "Start Questions"}
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }




// Previous working code starts 

// "use client";
// import { useEffect, useRef, useState } from "react";

// export default function VideoKYC() {
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const [permissionsGranted, setPermissionsGranted] = useState(false);
//   const [currentQuestion, setCurrentQuestion] = useState("");
//   const [questionIndex, setQuestionIndex] = useState(0);
//   const [lang, setLang] = useState("en");
//   const [loading, setLoading] = useState(false);
//   const [interviewStarted, setInterviewStarted] = useState(false);
//   const [isRecording, setIsRecording] = useState(false);

//   const questions = {
//     en: ["What is your name?", "What is your date of birth?", "What is your address?"],
//     hi: ["आपका नाम क्या है?", "आपकी जन्म तिथि क्या है?", "आपका पता क्या है?"],
//   };

// //   const BACKEND_URL = "http://192.168.1.5:8000/api/stt"; // ✅ Use LAN IP for mobile testing
//   const BACKEND_URL = "https://5003512561e0.ngrok-free.app/api/stt"; // ✅ Use LAN IP for mobile testing
 
//   useEffect(() => {
//     const urlLang = new URLSearchParams(window.location.search).get("lang");
//     setLang(urlLang === "hi" ? "hi" : "en");
//   }, []);

//   useEffect(() => {
//     if (videoRef.current && cameraStream) {
//       videoRef.current.srcObject = cameraStream;
//       setTimeout(() => {
//         videoRef.current.play().catch((err) => console.error("Video play error:", err));
//       }, 50);
//     }
//   }, [cameraStream]);

//   const requestPermissions = async () => {
//     if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
//       alert("Camera/microphone access is not supported in this browser.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: {
//           sampleRate: 44100,
//           channelCount: 1,
//           echoCancellation: true,
//           noiseSuppression: true,
//           autoGainControl: true,
//         },
//       });
//       setCameraStream(stream);
//       setPermissionsGranted(true);
//     } catch (error) {
//       console.error("Media permission error:", error);
//       alert("Please allow camera and microphone access.");
//     } finally {
//       setLoading(false);
//     }
//   };

// //   const speakQuestion = (text) => {
// //     const utter = new SpeechSynthesisUtterance(text);
// //     utter.lang = lang === "hi" ? "hi-IN" : "en-US";
// //     window.speechSynthesis.speak(utter);
// //   };

//   const speakQuestion = (text) => {
//     return new Promise((resolve) => {
//         const utter = new SpeechSynthesisUtterance(text);
//         utter.lang = lang === "hi" ? "hi-IN" : "en-US";
//         utter.onend = resolve;
//         window.speechSynthesis.speak(utter);
//     });
//   };


//   const startInterview = () => {
//     setInterviewStarted(true);
//     setTimeout(() => askNextQuestion(0), 1000);
//   };

//   const askNextQuestion = async (index = 0) => {
//     if (index < questions[lang].length) {
//       const q = questions[lang][index];
//       setCurrentQuestion(q);
//     //   speakQuestion(q);
//     //   setTimeout(async () => {
//     //     await recordAnswer();
//     //     setQuestionIndex(index + 1);
//     //     setTimeout(() => askNextQuestion(index + 1), 1000);
//     //   }, 1500);

//         await speakQuestion(q);
//         await recordAnswer();
//         setQuestionIndex(index + 1);
//         setTimeout(() => askNextQuestion(index + 1), 10000);
//     } else {
//       const switchMessage =
//         lang === "hi"
//           ? "अब हम पीछे के कैमरे पर स्विच कर रहे हैं। कृपया अपना पहचान पत्र कैमरे के सामने दिखाएँ।"
//           : "Now switching your camera. Please show your ID to the camera.";
//       setCurrentQuestion(switchMessage);
//       speakQuestion(switchMessage);
//       setTimeout(() => switchToBackCamera(), 4000);
//     }
//   };

//   const recordAnswer = async () => {
//     if (!cameraStream) return;
//     const audioTrack = cameraStream.getAudioTracks()[0];
//     const audioStream = new MediaStream([audioTrack]);

//     const mimeType = MediaRecorder.isTypeSupported("audio/webm")
//       ? "audio/webm"
//       : "audio/mp4"; // ✅ iOS fallback

//     const mediaRecorder = new MediaRecorder(audioStream, { mimeType });
//     const chunks = [];

//     setIsRecording(true);

//     return new Promise((resolve) => {
//       mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
//       mediaRecorder.onstop = async () => {
//         setIsRecording(false);
//         const blob = new Blob(chunks, { type: mimeType });
//         const formData = new FormData();
//         formData.append("audio", blob, `answer.${mimeType === "audio/webm" ? "webm" : "mp4"}`);
//         formData.append("lang", lang);

//         // try {
//         //   const response = await fetch(BACKEND_URL, {
//         //     method: "POST",
//         //     body: formData,
//         //   });
//         //   const data = await response.json();
//         //   console.log("Transcription:", data.transcript || data.error);
//         // } catch (err) {
//         //   console.error("STT error:", err);
//         // }
//         resolve();
//       };

//       mediaRecorder.start();
//       setTimeout(() => mediaRecorder.stop(), 5000);
//     });
//   };

// //   const switchToBackCamera = async () => {
// //     if (cameraStream) {
// //       cameraStream.getTracks().forEach((track) => track.stop());
// //     }
// //     try {
// //       const stream = await navigator.mediaDevices.getUserMedia({
// //         video: { facingMode: { ideal: "environment" } },
// //         audio: false,
// //       });
// //       setCameraStream(stream);
// //       setCurrentQuestion(
// //         lang === "hi"
// //           ? "कृपया अपना पहचान पत्र कैमरे के सामने रखें।"
// //           : "Please hold your ID card in front of the camera."
// //       );
// //     } catch (error) {
// //       console.error("Back camera error:", error);
// //       alert("Could not access back camera.");
// //     }
// //   };

//   const switchToBackCamera = async () => {
//     if (cameraStream) {
//       cameraStream.getTracks().forEach((track) => track.stop());
//     }

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: { ideal: "environment" } },
//         audio: false,
//       });
//       setCameraStream(stream);

//       setCurrentQuestion(
//         lang === "hi"
//           ? "कृपया अपना पहचान पत्र कैमरे के सामने रखें।"
//           : "Please hold your ID card in front of the camera."
//       );

//       // Wait 5 seconds and then stop the stream and redirect
//       setTimeout(() => {
//         stream.getTracks().forEach((track) => track.stop()); // Stop camera
//         window.location.href = "/thank-you"; // Redirect to thank you page
//       }, 10000);
//     } catch (error) {
//       console.error("Back camera error:", error);
//       alert("Could not access back camera.");
//     }
//   };

  
//   return (
//     <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
//       <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-md text-center">
//         <h1 className="text-xl font-bold text-blue-600 mb-4">
//           {lang === "hi" ? "वीडियो KYC" : "Video KYC"}
//         </h1>

//         {loading && (
//           <div className="flex flex-col items-center mb-4">
//             <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//             <p className="mt-2 text-gray-700">
//               {lang === "hi" ? "अनुमतियाँ जांची जा रही हैं..." : "Checking permissions..."}
//             </p>
//           </div>
//         )}

//         {!permissionsGranted && !loading && (
//           <button
//             onClick={requestPermissions}
//             className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
//           >
//             {lang === "hi" ? "अनुमति दें" : "Allow Camera & Audio Access"}
//           </button>
//         )}

//         {permissionsGranted && (
//           <div>
//             <video
//               ref={videoRef}
//               autoPlay
//               muted
//               playsInline
//               className="w-full h-64 rounded-md border mb-4 bg-black"
//             ></video>

//             <p className="text-lg font-semibold text-gray-700 mb-4">{currentQuestion}</p>

//             {!interviewStarted && (
//               <button
//                 onClick={startInterview}
//                 className="bg-green-600 text-white p-2 rounded-md w-full hover:bg-green-700 transition"
//               >
//                 {lang === "hi" ? "साक्षात्कार शुरू करें" : "Start Interview"}
//               </button>
//             )}

//             {interviewStarted && (
//               <button
//                 disabled
//                 className="bg-gray-400 text-white p-2 rounded-md w-full cursor-not-allowed"
//               >
//                 {isRecording
//                   ? lang === "hi"
//                     ? "रिकॉर्डिंग हो रही है..."
//                     : "Recording..."
//                   : lang === "hi"
//                   ? "साक्षात्कार चल रहा है..."
//                   : "Interview in progress..."}
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }

//Previous working code ends here 

// "use client";
// import { useEffect, useRef, useState } from "react";
// import { supabase } from "../../lib/supabaseClient";

// export default function VideoKYC() {
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const [permissionsGranted, setPermissionsGranted] = useState(false);
//   const [currentQuestion, setCurrentQuestion] = useState("");
//   const [questionIndex, setQuestionIndex] = useState(0);
//   const [lang, setLang] = useState("en");
//   const [loading, setLoading] = useState(false);
//   const [interviewStarted, setInterviewStarted] = useState(false);
//   const [isRecording, setIsRecording] = useState(false);

//   const questions = {
//     en: ["What is your name?", "What is your date of birth?", "What is your address?"],
//     hi: ["आपका नाम क्या है?", "आपकी जन्म तिथि क्या है?", "आपका पता क्या है?"],
//   };

//   const BACKEND_URL = "https://737a1ae019f6.ngrok-free.app/api/stt"; // ✅ Replace for STT

//   // 🎯 User ID saved earlier in localStorage when PAN form was submitted
//   const userId = parseInt(localStorage.getItem("userId"), 10);

//   useEffect(() => {
//     const urlLang = new URLSearchParams(window.location.search).get("lang");
//     setLang(urlLang === "hi" ? "hi" : "en");
//   }, []);

//   useEffect(() => {
//     if (videoRef.current && cameraStream) {
//       videoRef.current.srcObject = cameraStream;
//       setTimeout(() => {
//         videoRef.current.play().catch((err) => console.error("Video play error:", err));
//       }, 50);
//     }
//   }, [cameraStream]);

//   const requestPermissions = async () => {
//     if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
//       alert("Camera/microphone access is not supported in this browser.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: {
//           sampleRate: 44100,
//           channelCount: 1,
//           echoCancellation: true,
//           noiseSuppression: true,
//           autoGainControl: true,
//         },
//       });
//       setCameraStream(stream);
//       setPermissionsGranted(true);
//     } catch (error) {
//       console.error("Media permission error:", error);
//       alert("Please allow camera and microphone access.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔊 Speak question
//   const speakQuestion = (text) => {
//     return new Promise((resolve) => {
//       const utter = new SpeechSynthesisUtterance(text);
//       utter.lang = lang === "hi" ? "hi-IN" : "en-US";
//       utter.onend = resolve;
//       window.speechSynthesis.speak(utter);
//     });
//   };

//   // 🎥 Start full video recording (entire session)
// //   const startFullRecording = () => {
// //     if (!cameraStream) return;

// //     const mimeType = "video/webm";
// //     const mediaRecorder = new MediaRecorder(cameraStream, { mimeType });
// //     const chunks = [];

// //     mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

// //     mediaRecorder.onstop = async () => {
// //       const blob = new Blob(chunks, { type: mimeType });

// //       // Convert Blob → Base64
// //       const reader = new FileReader();
// //       reader.onloadend = async () => {
// //         const base64data = reader.result;

// //         try {
// //           const response = await fetch("/api/update-video", {
// //             method: "POST",
// //             headers: { "Content-Type": "application/json" },
// //             body: JSON.stringify({ userId, videoBase64: base64data }),
// //           });

// //           const result = await response.json();
// //           if (result.success) {
// //             console.log("✅ Video uploaded and saved:", result.videoUrl);
// //           } else {
// //             console.error("❌ Error saving video:", result.error);
// //           }
// //         } catch (err) {
// //           console.error("Fetch error:", err);
// //         }
// //       };
// //       reader.readAsDataURL(blob);
// //     };

// //     mediaRecorder.start();

// //     // stop recording after 1 min (or when interview ends)
// //     setTimeout(() => mediaRecorder.stop(), 60000);
// //   };

//     const startFullRecording = () => {
//   if (!cameraStream) return;

//   const mimeType = "video/webm";
//   const mediaRecorder = new MediaRecorder(cameraStream, { mimeType });
//   const chunks = [];

//   mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

//   mediaRecorder.onstop = async () => {
//     const blob = new Blob(chunks, { type: mimeType });
//     const userId = localStorage.getItem("userId");  // 👈 from when PAN was saved

//     const fileName = `kyc_${userId}_${Date.now()}.webm`;

//     // 1️⃣ Upload to Supabase Storage
//     const { data, error } = await supabase.storage
//       .from("kyc-videos") // 👈 bucket name
//       .upload(fileName, blob, {
//         contentType: "video/webm",
//       });

//     if (error) {
//       console.error("Upload error:", error);
//       return;
//     }

//     // 2️⃣ Get public URL
//     const { data: publicUrlData } = supabase
//       .storage
//       .from("kyc-videos")
//       .getPublicUrl(fileName);

//     const videoUrl = publicUrlData.publicUrl;

//     // 3️⃣ Tell backend to update Postgres row with video URL
//     await fetch("/api/update-user-video", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ userId, videoUrl }),
//     });

//     console.log("✅ Video saved to Supabase:", videoUrl);
//   };

//   mediaRecorder.start();

//   // stop recording after 1 min (or earlier)
//   setTimeout(() => mediaRecorder.stop(), 60000);
// };

//   // 🎤 Interview flow
//   const startInterview = () => {
//     setInterviewStarted(true);
//     startFullRecording(); // 👈 record the whole interview
//     setTimeout(() => askNextQuestion(0), 1000);
//   };

//   const askNextQuestion = async (index = 0) => {
//     if (index < questions[lang].length) {
//       const q = questions[lang][index];
//       setCurrentQuestion(q);

//       await speakQuestion(q);
//       await recordAnswer();
//       setQuestionIndex(index + 1);
//       setTimeout(() => askNextQuestion(index + 1), 10000);
//     } else {
//       const switchMessage =
//         lang === "hi"
//           ? "अब हम पीछे के कैमरे पर स्विच कर रहे हैं। कृपया अपना पहचान पत्र कैमरे के सामने दिखाएँ।"
//           : "Now switching your camera. Please show your ID to the camera.";
//       setCurrentQuestion(switchMessage);
//       speakQuestion(switchMessage);
//       setTimeout(() => switchToBackCamera(), 3000);
//     }
//   };

//   // 🎙 Record each audio answer (for STT)
//   const recordAnswer = async () => {
//     if (!cameraStream) return;
//     const audioTrack = cameraStream.getAudioTracks()[0];
//     const audioStream = new MediaStream([audioTrack]);

//     const mimeType = MediaRecorder.isTypeSupported("audio/webm")
//       ? "audio/webm"
//       : "audio/mp4"; // ✅ iOS fallback

//     const mediaRecorder = new MediaRecorder(audioStream, { mimeType });
//     const chunks = [];

//     setIsRecording(true);

//     return new Promise((resolve) => {
//       mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
//       mediaRecorder.onstop = async () => {
//         setIsRecording(false);
//         const blob = new Blob(chunks, { type: mimeType });
//         const formData = new FormData();
//         formData.append("audio", blob, `answer.${mimeType === "audio/webm" ? "webm" : "mp4"}`);
//         formData.append("lang", lang);

//         try {
//           const response = await fetch(BACKEND_URL, {
//             method: "POST",
//             body: formData,
//           });
//           const data = await response.json();
//           console.log("Transcription:", data.transcript || data.error);
//         } catch (err) {
//           console.error("STT error:", err);
//         }
//         resolve();
//       };

//       mediaRecorder.start();
//       setTimeout(() => mediaRecorder.stop(), 5000);
//     });
//   };

//   // 🔄 Switch to back camera for ID capture
//   const switchToBackCamera = async () => {
//     if (cameraStream) {
//       cameraStream.getTracks().forEach((track) => track.stop());
//     }

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: { ideal: "environment" } },
//         audio: false,
//       });
//       setCameraStream(stream);

//       setCurrentQuestion(
//         lang === "hi"
//           ? "कृपया अपना पहचान पत्र कैमरे के सामने रखें।"
//           : "Please hold your ID card in front of the camera."
//       );

//       // After 1 min → stop camera and redirect
//       setTimeout(() => {
//         stream.getTracks().forEach((track) => track.stop());
//         window.location.href = "/thank-you";
//       }, 60000);
//     } catch (error) {
//       console.error("Back camera error:", error);
//       alert("Could not access back camera.");
//     }
//   };

//   return (
//     <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
//       <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-md text-center">
//         <h1 className="text-xl font-bold text-blue-600 mb-4">
//           {lang === "hi" ? "वीडियो KYC" : "Video KYC"}
//         </h1>

//         {loading && (
//           <div className="flex flex-col items-center mb-4">
//             <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//             <p className="mt-2 text-gray-700">
//               {lang === "hi" ? "अनुमतियाँ जांची जा रही हैं..." : "Checking permissions..."}
//             </p>
//           </div>
//         )}

//         {!permissionsGranted && !loading && (
//           <button
//             onClick={requestPermissions}
//             className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
//           >
//             {lang === "hi" ? "अनुमति दें" : "Allow Camera & Audio Access"}
//           </button>
//         )}

//         {permissionsGranted && (
//           <div>
//             <video
//               ref={videoRef}
//               autoPlay
//               muted
//               playsInline
//               className="w-full h-64 rounded-md border mb-4 bg-black"
//             ></video>

//             <p className="text-lg font-semibold text-gray-700 mb-4">{currentQuestion}</p>

//             {!interviewStarted && (
//               <button
//                 onClick={startInterview}
//                 className="bg-green-600 text-white p-2 rounded-md w-full hover:bg-green-700 transition"
//               >
//                 {lang === "hi" ? "साक्षात्कार शुरू करें" : "Start Interview"}
//               </button>
//             )}

//             {interviewStarted && (
//               <button
//                 disabled
//                 className="bg-gray-400 text-white p-2 rounded-md w-full cursor-not-allowed"
//               >
//                 {isRecording
//                   ? lang === "hi"
//                     ? "रिकॉर्डिंग हो रही है..."
//                     : "Recording..."
//                   : lang === "hi"
//                   ? "साक्षात्कार चल रहा है..."
//                   : "Interview in progress..."}
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }


// "use client";
// import { useEffect, useRef, useState } from "react";
// import { supabase } from "../../lib/supabaseClient"; // ✅ works if supabaseClient.js is in src/lib

// export default function VideoKYC() {
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const [permissionsGranted, setPermissionsGranted] = useState(false);
//   const [currentQuestion, setCurrentQuestion] = useState("");
//   const [questionIndex, setQuestionIndex] = useState(0);
//   const [lang, setLang] = useState("en");
//   const [loading, setLoading] = useState(false);
//   const [interviewStarted, setInterviewStarted] = useState(false);
//   const [isRecording, setIsRecording] = useState(false);
//   const [userId, setUserId] = useState(null); // 👈 safe userId state

//   const questions = {
//     en: ["What is your name?", "What is your date of birth?", "What is your address?"],
//     hi: ["आपका नाम क्या है?", "आपकी जन्म तिथि क्या है?", "आपका पता क्या है?"],
//   };

//   const BACKEND_URL = "https://0cd71802fb49.ngrok-free.app/api/stt"; // ✅ STT backend

//   // ✅ Load lang + userId safely after mount
//   useEffect(() => {
//     const urlLang = new URLSearchParams(window.location.search).get("lang");
//     setLang(urlLang === "hi" ? "hi" : "en");

//     const storedId = localStorage.getItem("userId");
//     if (storedId) {
//       setUserId(parseInt(storedId, 10));
//     }
//   }, []);

//   // ✅ Attach camera stream to <video>
//   useEffect(() => {
//     if (videoRef.current && cameraStream) {
//       videoRef.current.srcObject = cameraStream;
//       setTimeout(() => {
//         videoRef.current.play().catch((err) => console.error("Video play error:", err));
//       }, 50);
//     }
//   }, [cameraStream]);

//   const requestPermissions = async () => {
//     if (!navigator.mediaDevices?.getUserMedia) {
//       alert("Camera/microphone access is not supported in this browser.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: {
//           sampleRate: 44100,
//           channelCount: 1,
//           echoCancellation: true,
//           noiseSuppression: true,
//           autoGainControl: true,
//         },
//       });
//       setCameraStream(stream);
//       setPermissionsGranted(true);
//     } catch (error) {
//       console.error("Media permission error:", error);
//       alert("Please allow camera and microphone access.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔊 Speak question
//   const speakQuestion = (text) => {
//     return new Promise((resolve) => {
//       const utter = new SpeechSynthesisUtterance(text);
//       utter.lang = lang === "hi" ? "hi-IN" : "en-US";
//       utter.onend = resolve;
//       window.speechSynthesis.speak(utter);
//     });
//   };

//   // 🎥 Record full interview session
//   const startFullRecording = () => {
//     if (!cameraStream) return;

//     const mimeType = "video/webm";
//     const mediaRecorder = new MediaRecorder(cameraStream, { mimeType });
//     const chunks = [];

//     mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

//     mediaRecorder.onstop = async () => {
//       if (!userId) {
//         console.error("❌ No userId found, skipping upload");
//         return;
//       }

//       const blob = new Blob(chunks, { type: mimeType });
//       const fileName = `kyc_${userId}_${Date.now()}.webm`;

//       // 1️⃣ Upload to Supabase Storage
//       const { error } = await supabase.storage
//         .from("kyc-videos")
//         .upload(fileName, blob, { contentType: "video/webm" });

//       if (error) {
//         console.error("❌ Upload error:", error);
//         return;
//       }

//       // 2️⃣ Get public URL
//       const { data: publicUrlData } = supabase
//         .storage
//         .from("kyc-videos")
//         .getPublicUrl(fileName);

//       const videoUrl = publicUrlData.publicUrl;

//       // 3️⃣ Update Postgres row
//       await fetch("/api/update-user-video", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ userId, videoUrl }),
//       });

//       console.log("✅ Video saved to Supabase:", videoUrl);
//     };

//     mediaRecorder.start();
//     // stop after 1 minute (or earlier)
//     setTimeout(() => mediaRecorder.stop(), 60000);
//   };

//   // 🎤 Start interview
//   const startInterview = () => {
//     setInterviewStarted(true);
//     startFullRecording(); // record session
//     setTimeout(() => askNextQuestion(0), 1000);
//   };

//   const askNextQuestion = async (index = 0) => {
//     if (index < questions[lang].length) {
//       const q = questions[lang][index];
//       setCurrentQuestion(q);

//       await speakQuestion(q);
//       await recordAnswer();
//       setQuestionIndex(index + 1);
//       setTimeout(() => askNextQuestion(index + 1), 10000);
//     } else {
//       const switchMessage =
//         lang === "hi"
//           ? "अब हम पीछे के कैमरे पर स्विच कर रहे हैं। कृपया अपना पहचान पत्र कैमरे के सामने दिखाएँ।"
//           : "Now switching your camera. Please show your ID to the camera.";
//       setCurrentQuestion(switchMessage);
//       speakQuestion(switchMessage);
//       setTimeout(() => switchToBackCamera(), 4000);
//     }
//   };

//   // 🎙 Record audio answers for STT
//   const recordAnswer = async () => {
//     if (!cameraStream) return;
//     const audioTrack = cameraStream.getAudioTracks()[0];
//     const audioStream = new MediaStream([audioTrack]);

//     const mimeType = MediaRecorder.isTypeSupported("audio/webm")
//       ? "audio/webm"
//       : "audio/mp4";

//     const mediaRecorder = new MediaRecorder(audioStream, { mimeType });
//     const chunks = [];

//     setIsRecording(true);

//     return new Promise((resolve) => {
//       mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
//       mediaRecorder.onstop = async () => {
//         setIsRecording(false);
//         const blob = new Blob(chunks, { type: mimeType });
//         const formData = new FormData();
//         formData.append("audio", blob, `answer.${mimeType === "audio/webm" ? "webm" : "mp4"}`);
//         formData.append("lang", lang);

//         try {
//           const response = await fetch(BACKEND_URL, { method: "POST", body: formData });
//           const data = await response.json();
//           console.log("📝 Transcription:", data.transcript || data.error);
//         } catch (err) {
//           console.error("❌ STT error:", err);
//         }
//         resolve();
//       };

//       mediaRecorder.start();
//       setTimeout(() => mediaRecorder.stop(), 5000);
//     });
//   };

//   // 🔄 Switch to back camera for ID
//   const switchToBackCamera = async () => {
//     if (cameraStream) {
//       cameraStream.getTracks().forEach((track) => track.stop());
//     }

//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: { ideal: "environment" } },
//         audio: false,
//       });
//       setCameraStream(stream);

//       setCurrentQuestion(
//         lang === "hi"
//           ? "कृपया अपना पहचान पत्र कैमरे के सामने रखें।"
//           : "Please hold your ID card in front of the camera."
//       );

//       setTimeout(() => {
//         stream.getTracks().forEach((track) => track.stop());
//         window.location.href = "/thank-you";
//       }, 60000);
//     } catch (error) {
//       console.error("❌ Back camera error:", error);
//       alert("Could not access back camera.");
//     }
//   };

//   return (
//     <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
//       <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-md text-center">
//         <h1 className="text-xl font-bold text-blue-600 mb-4">
//           {lang === "hi" ? "वीडियो KYC" : "Video KYC"}
//         </h1>

//         {loading && (
//           <div className="flex flex-col items-center mb-4">
//             <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//             <p className="mt-2 text-gray-700">
//               {lang === "hi" ? "अनुमतियाँ जांची जा रही हैं..." : "Checking permissions..."}
//             </p>
//           </div>
//         )}

//         {!permissionsGranted && !loading && (
//           <button
//             onClick={requestPermissions}
//             className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
//           >
//             {lang === "hi" ? "अनुमति दें" : "Allow Camera & Audio Access"}
//           </button>
//         )}

//         {permissionsGranted && (
//           <div>
//             <video
//               ref={videoRef}
//               autoPlay
//               muted
//               playsInline
//               className="w-full h-64 rounded-md border mb-4 bg-black"
//             ></video>

//             <p className="text-lg font-semibold text-gray-700 mb-4">{currentQuestion}</p>

//             {!interviewStarted && (
//               <button
//                 onClick={startInterview}
//                 className="bg-green-600 text-white p-2 rounded-md w-full hover:bg-green-700 transition"
//               >
//                 {lang === "hi" ? "साक्षात्कार शुरू करें" : "Start Interview"}
//               </button>
//             )}

//             {interviewStarted && (
//               <button
//                 disabled
//                 className="bg-gray-400 text-white p-2 rounded-md w-full cursor-not-allowed"
//               >
//                 {isRecording
//                   ? lang === "hi"
//                     ? "रिकॉर्डिंग हो रही है..."
//                     : "Recording..."
//                   : lang === "hi"
//                   ? "साक्षात्कार चल रहा है..."
//                   : "Interview in progress..."}
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }



"use client";
import { useEffect, useRef, useState } from "react";

export default function VideoKYC() {
  const videoRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [lang, setLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const questions = {
    en: ["What is your name?", "What is your date of birth?", "What is your address?"],
    hi: ["आपका नाम क्या है?", "आपकी जन्म तिथि क्या है?", "आपका पता क्या है?"],
  };

  const BACKEND_URL = "https://f156938a450e.ngrok-free.app/api/stt"; 

  useEffect(() => {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    setLang(urlLang === "hi" ? "hi" : "en");
  }, []);

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
      const playVideo = async () => {
        try {
          await videoRef.current.play();
        } catch (err) {
          console.warn("Autoplay prevented until user gesture:", err);
        }
      };
      playVideo();
    }
  }, [cameraStream]);
 
  const requestPermissions = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Camera/microphone access is not supported in this browser.");
      return;
    }
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      setCameraStream(stream);
      setPermissionsGranted(true);
    } catch (error) {
      console.error("Media permission error:", error);
      alert("Please allow camera and microphone access.");
    } finally {
      setLoading(false);
    }
  };

  const speakQuestion = (text) => {
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === "hi" ? "hi-IN" : "en-US";
      utter.onend = resolve;
      window.speechSynthesis.speak(utter);
    });
  };

  const startInterview = () => {
    setInterviewStarted(true);
    setTimeout(() => askNextQuestion(0), 1000);
  };

  const askNextQuestion = async (index = 0) => {
    if (index < questions[lang].length) {
      const q = questions[lang][index];
      setCurrentQuestion(q);
      await speakQuestion(q);
      await recordAnswer();
      setQuestionIndex(index + 1);
      setTimeout(() => askNextQuestion(index + 1), 10000);
    } else {
      const switchMessage =
        lang === "hi"
          ? "अब हम पीछे के कैमरे पर स्विच कर रहे हैं। कृपया अपना पहचान पत्र कैमरे के सामने दिखाएँ।"
          : "Now switching your camera. Please show your ID to the camera.";
      setCurrentQuestion(switchMessage);
      await speakQuestion(switchMessage);
      setTimeout(() => switchToBackCamera(), 4000);
    }
  };

  const recordAnswer = async () => {
    if (!cameraStream) return;
    const audioTrack = cameraStream.getAudioTracks()[0];
    if (!audioTrack) return;

    const audioStream = new MediaStream([audioTrack]);

    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/mp4";

    const mediaRecorder = new MediaRecorder(audioStream, { mimeType });
    const chunks = [];

    setIsRecording(true);

    return new Promise((resolve) => {
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        const blob = new Blob(chunks, { type: mimeType });
        const formData = new FormData();
        formData.append(
          "audio",
          blob,
          `answer.${mimeType.includes("webm") ? "webm" : "mp4"}`
        );
        formData.append("lang", lang);

        try {
          const response = await fetch(BACKEND_URL, {
            method: "POST",
            body: formData,
          });
          const data = await response.json();
          console.log("Transcription:", data.transcript || data.error);
        } catch (err) {
          console.error("STT error:", err);
        }
        resolve();
      };

      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), 5000);
    });
  };

  const switchToBackCamera = async () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const backCam = devices.find(
        (d) => d.kind === "videoinput" && d.label.toLowerCase().includes("back")
      );

      const constraints = backCam
        ? { video: { deviceId: { exact: backCam.deviceId } }, audio: false }
        : { video: { facingMode: { ideal: "environment" } }, audio: false };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setCameraStream(stream);

      setCurrentQuestion(
        lang === "hi"
          ? "कृपया अपना पहचान पत्र कैमरे के सामने रखें।"
          : "Please hold your ID card in front of the camera."
      );

      setTimeout(() => {
        stream.getTracks().forEach((track) => track.stop());
        window.location.href = "/thank-you";
      }, 10000);
    } catch (error) {
      console.error("Back camera error:", error);
      alert("Could not access back camera.");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-md rounded-lg p-4 w-full max-w-md text-center">
        <h1 className="text-xl font-bold text-blue-600 mb-4">
          {lang === "hi" ? "वीडियो KYC" : "Video KYC"}
        </h1>

        {loading && (
          <div className="flex flex-col items-center mb-4">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2 text-gray-700">
              {lang === "hi" ? "अनुमतियाँ जांची जा रही हैं..." : "Checking permissions..."}
            </p>
          </div>
        )}

        {!permissionsGranted && !loading && (
          <button
            onClick={requestPermissions}
            className="bg-blue-600 text-white p-2 rounded-md w-full hover:bg-blue-700 transition"
          >
            {lang === "hi" ? "अनुमति दें" : "Allow Camera & Audio Access"}
          </button>
        )}

        {permissionsGranted && (
          <div>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-64 rounded-md border mb-4 bg-black"
            ></video>

            <p className="text-lg font-semibold text-gray-700 mb-4">{currentQuestion}</p>

            {!interviewStarted && (
              <button
                onClick={startInterview}
                className="bg-green-600 text-white p-2 rounded-md w-full hover:bg-green-700 transition"
              >
                {lang === "hi" ? "साक्षात्कार शुरू करें" : "Start Interview"}
              </button>
            )}

            {interviewStarted && (
              <button
                disabled
                className="bg-gray-400 text-white p-2 rounded-md w-full cursor-not-allowed"
              >
                {isRecording
                  ? lang === "hi"
                    ? "रिकॉर्डिंग हो रही है..."
                    : "Recording..."
                  : lang === "hi"
                  ? "साक्षात्कार चल रहा है..."
                  : "Interview in progress..."}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}