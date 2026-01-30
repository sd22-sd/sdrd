"use client";
import { useRouter } from "next/navigation";
import '../app/globals.css';

export default function SelectLanguage() {
  const router = useRouter();

  const selectLanguage = (lang) => {
    router.push(`/video-kyc?lang=${lang}`);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">Select Language</h1>
        <p className="text-gray-700 mb-6">Please select the language for your Video KYC.</p>
        <div className="space-y-3">
          <button
            onClick={() => selectLanguage("en")}
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
          >
            English
          </button>
          <button
            onClick={() => selectLanguage("hi")}
            className="w-full bg-orange-600 text-white p-2 rounded-md hover:bg-orange-700 transition"
          >
            हिंदी (Hindi)
          </button>
        </div>
      </div>
    </main>
  );
}
