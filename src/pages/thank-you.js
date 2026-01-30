"use client";
import '../app/globals.css';

export default function ThankYou() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-green-600 mb-4">Thank You!</h1>
        <p className="text-gray-700">
          Your interview is complete. We appreciate your time.
        </p>
      </div>
    </main>
  );
}
