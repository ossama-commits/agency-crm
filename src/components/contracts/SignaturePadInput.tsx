"use client";

import React, { useRef, useState, useEffect } from "react";
import { PenTool, Type, Upload, Eraser } from "lucide-react";

interface SignaturePadInputProps {
  signatureDataUrl?: string | null;
  signatureText?: string;
  onChange: (next: { signatureDataUrl: string | null; signatureText: string }) => void;
}

export function SignaturePadInput({
  signatureDataUrl,
  signatureText = "",
  onChange,
}: SignaturePadInputProps) {
  const [mode, setMode] = useState<"draw" | "type" | "upload">("draw");
  const [typedText, setTypedText] = useState(signatureText);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    setTypedText(signatureText);
  }, [signatureText]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e);
    isDrawingRef.current = true;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    onChange({ signatureDataUrl: url, signatureText: typedText });
  };

  const handleClearDraw = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    onChange({ signatureDataUrl: null, signatureText: typedText });
  };

  const handleApplyTypedSignature = (text: string) => {
    setTypedText(text);
    const trimmed = text.trim();
    if (!trimmed) {
      onChange({ signatureDataUrl: null, signatureText: "" });
      return;
    }
    const offscreen = document.createElement("canvas");
    offscreen.width = 420;
    offscreen.height = 110;
    const ctx = offscreen.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, offscreen.width, offscreen.height);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = "italic 40px 'Brush Script MT', 'Segoe Script', 'Georgia', cursive";
      ctx.textBaseline = "middle";
      ctx.fillText(trimmed, 14, 58);
      onChange({ signatureDataUrl: offscreen.toDataURL("image/png"), signatureText: trimmed });
    } else {
      onChange({ signatureDataUrl: signatureDataUrl || null, signatureText: trimmed });
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({ signatureDataUrl: String(reader.result || ""), signatureText: typedText });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMode("draw")}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition ${
              mode === "draw" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PenTool className="w-3 h-3" />
            <span>Draw</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("type")}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition ${
              mode === "type" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Type className="w-3 h-3" />
            <span>Type</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition ${
              mode === "upload" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Upload PNG</span>
          </button>
        </div>

        {signatureDataUrl && (
          <button
            type="button"
            onClick={handleClearDraw}
            className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
          >
            <Eraser className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {mode === "draw" && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden">
          <canvas
            ref={canvasRef}
            width={420}
            height={110}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-24 touch-none cursor-crosshair block"
          />
          <div className="px-2.5 py-1 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400">
            Draw signature above with mouse or touchpad
          </div>
        </div>
      )}

      {mode === "type" && (
        <input
          type="text"
          value={typedText}
          onChange={(e) => handleApplyTypedSignature(e.target.value)}
          placeholder="Type rep pseudonym to generate signature..."
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-400"
        />
      )}

      {mode === "upload" && (
        <label className="flex items-center justify-center gap-2 px-3 py-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
          <Upload className="w-4 h-4 text-indigo-600" />
          <span>Choose Signature Image (.png, .jpg)</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUploadImage} />
        </label>
      )}

      {signatureDataUrl && (
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Signature</span>
          <img
            src={signatureDataUrl}
            alt="Rep Signature"
            className="h-10 max-w-[200px] object-contain bg-white rounded border border-slate-200 px-2"
          />
        </div>
      )}
    </div>
  );
}
