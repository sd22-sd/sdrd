"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    panNumber: "",
    name: "",
    dob: "",
    address: "",
    aadhar: "",
  });

  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();  
  //   console.log("Form Data:", form);
  //   alert("Details submitted successfully!");
  //   // Here we can navigate to DigiLocker step or send data to backend
  // };

  const validateForm = () => {
    // PAN validation (10 alphanumeric characters)
    const panRegex = /^[A-Z0-9]{10}$/i;
    if (!panRegex.test(form.panNumber)) {
      alert("PAN number must be 10 alphanumeric characters.");
      return false;
    }

    // Date of Birth validation (not in future)
    const today = new Date().toISOString().split("T")[0];
    if (form.dob > today) {
      alert("Date of Birth cannot be in the future.");
      return false;
    }

    // Aadhaar validation (12 digits)
    const aadhaarRegex = /^\d{12}$/;
    if (!aadhaarRegex.test(form.aadhar)) {
      alert("Aadhaar number must be exactly 12 digits.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/save-pan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (result.success) {
        localStorage.setItem("userId", result.userId);
        // alert('PAN details saved successfully!');
        router.push('/start-kyc');
      } else {
        alert('Error saving PAN details: ' + result.error);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Something went wrong while saving PAN details.');
    } finally {
      setLoading(false); // Stop loading
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center text-blue-600">
          PAN and Aadhar Details
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1 text-gray-700">PAN Number</label>
            <input
              type="text"
              name="panNumber"
              value={form.panNumber}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:ring focus:ring-blue-200 text-gray-500"
              placeholder="Enter your PAN number"
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-gray-700">Name as per PAN</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:ring focus:ring-blue-200 text-gray-500"
              placeholder="Enter your name"
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-gray-700">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:ring focus:ring-blue-200 text-gray-500"
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-gray-700">Aadhar Number</label>
            <input
              type="text"
              name="aadhar"
              value={form.aadhar}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:ring focus:ring-blue-200 text-gray-500"
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-gray-700">Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              rows="3"
              className="w-full border border-gray-300 rounded-md p-2 focus:ring focus:ring-blue-200 text-gray-500"
              placeholder="Enter your address"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
          >
            {loading ? "Redirecting..." : "Submit"}
          </button>
        </form>
      </div>
    </main>
  );
}
