"use client";
import { useRouter } from "next/navigation";

export default function AadhaarVerification() {
  const router = useRouter();

  const handleDigiLocker = () => {
    // For now, simulate DigiLocker
    alert("Redirecting to DigiLocker (mock)...");
    router.push("/video-kyc"); // Next step after Aadhaar verification
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">
          Aadhaar Verification
        </h1>
        <p className="text-gray-700 mb-6">
          Please continue to DigiLocker to verify your Aadhaar details.
        </p>
        <button
          onClick={handleDigiLocker}
          className="w-full bg-green-600 text-white p-2 rounded-md hover:bg-green-700 transition"
        >
          Continue to DigiLocker
        </button>
      </div>
    </main>
  );
}
