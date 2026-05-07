"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [preview, setPreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("");
  const [base64, setBase64] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      setBase64(result.split(",")[1]);
      setFeedback("");
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setFeedback("");
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, mimeType }),
    });
    const data = await res.json();
    setFeedback(data.feedback);
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-pink-50 flex flex-col items-center py-12 px-4">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">🧸</div>
        <h1 className="text-3xl font-bold text-pink-500 mb-2">패션 AI 친구</h1>
        <p className="text-pink-300 text-sm">사진을 올리면 오늘 코디를 봐줄게요 💕</p>
      </div>

      <div
        className="w-full max-w-md bg-white rounded-3xl border-2 border-dashed border-pink-300 p-8 text-center cursor-pointer hover:border-pink-400 transition-colors mb-4"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        {preview ? (
          <img src={preview} alt="preview" className="rounded-2xl w-full object-cover max-h-80" />
        ) : (
          <div className="py-8">
            <div className="text-4xl mb-3">👗</div>
            <p className="text-pink-400 font-medium">사진을 드래그하거나 클릭해서 올려줘요</p>
            <p className="text-pink-200 text-xs mt-1">JPG, PNG, WEBP 가능해요</p>
          </div>
        )}
      </div>

      {preview && (
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full max-w-md bg-gradient-to-r from-pink-400 to-rose-400 text-white font-bold py-4 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed mb-6"
        >
          {loading ? "분석 중이에요... 💭" : "✨ 코디 피드백 받기"}
        </button>
      )}

      {(feedback || loading) && (
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-2">
            <span className="text-4xl animate-bounce">🧸</span>
          </div>
          <div className="bg-white rounded-3xl border-2 border-pink-200 p-6 shadow-md">
            {loading ? (
              <div className="flex items-center gap-2 text-pink-400">
                <span className="animate-spin inline-block">✨</span>
                <span>코디 분석 중이에요...</span>
              </div>
            ) : (
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-sm">{feedback}</p>
            )}
          </div>
        </div>
      )}

      {!preview && !feedback && (
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl border-2 border-pink-200 p-6 shadow-md text-center">
            <p className="text-gray-500 text-sm leading-relaxed">
              안녕! 나는 패션 AI 친구야 🌸<br />
              오늘 코디 사진을 올려줘, 같이 봐줄게! ✨
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
