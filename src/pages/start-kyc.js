"use client";
import { useRouter } from "next/navigation";
import '../app/globals.css';

export default function StartKYC() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">Video KYC</h1>
        <p className="text-gray-700 mb-6">
          Would you like to proceed with your Video KYC? Please keep your ID ready with you, you will be aksed to present it during the interview.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => router.push("/select-language")}
            className="flex-1 bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
          >
            Yes, Proceed
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex-1 bg-gray-300 text-gray-700 p-2 rounded-md hover:bg-gray-400 transition"
          >
            No, Go Back
          </button>
        </div>
      </div>
    </main>
  );
}
