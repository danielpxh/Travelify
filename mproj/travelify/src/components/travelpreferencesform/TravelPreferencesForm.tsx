"use client";

import React, { useState } from "react";

interface TravelPreferencesFormProps {
  onSubmit: (prompt: string) => void;
}

export default function TravelPreferencesForm({
  onSubmit,
}: TravelPreferencesFormProps) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onSubmit(prompt);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Enter your custom travel prompt here..."
        className="w-full p-4 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={6}
      />
      <button
        type="submit"
        className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none"
      >
        Generate Destinations
      </button>
    </form>
  );
}
