"use client";

import { useEffect, useRef, useState } from "react";
import { X, Pencil, Eraser, Check } from "lucide-react";
import { ModalBackdrop } from "./ModalBackdrop";
import { IconBtn } from "@/components/ui/Atoms";

const COLORS = ["#4A3F35", "#D9534F", "#D4A24C", "#8AA173", "#6E8FD9", "#B96FD0", "#111111", "#FFFFFF"];

export function DrawingModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (blob: Blob) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const [tool, setTool] = useState<"pencil" | "eraser">("pencil");
  const [color, setColor] = useState("#4A3F35");
  const [size, setSize] = useState(4);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    lastPos.current = getPos(e);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !lastPos.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const pos = getPos(e);
    ctx.strokeStyle = tool === "eraser" ? "#FFFDF7" : color;
    ctx.lineWidth = tool === "eraser" ? size * 3 : size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  };

  const end = () => {
    drawing.current = false;
  };

  const clear = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const save = () => {
    canvasRef.current!.toBlob((blob) => {
      if (blob) onSave(blob);
    }, "image/png");
  };

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="bg-paper rounded-2xl p-4 w-[min(560px,90vw)] shadow-floaty">
        <div className="flex justify-between items-center font-hand text-2xl mb-2">
          <span>Little doodle</span>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <canvas
          ref={canvasRef}
          width={520}
          height={360}
          className="w-full touch-none rounded-lg border border-black/10 bg-[#FFFDF7] shadow-inner"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
        />
        <div className="flex flex-col gap-2 mt-3">
          <div className="flex gap-1.5 items-center bg-[#3A2E20] rounded-xl p-1.5 w-fit">
            <IconBtn icon={Pencil} label="Pencil" onClick={() => setTool("pencil")} active={tool === "pencil"} />
            <IconBtn icon={Eraser} label="Eraser" onClick={() => setTool("eraser")} active={tool === "eraser"} />
            <input type="range" min={1} max={16} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </div>
          <div className="flex gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                className="w-6 h-6 rounded-full shadow-sm shrink-0"
                style={{ background: c, outline: color === c ? "2px solid #4A3F35" : "1px solid #0002" }}
                onClick={() => {
                  setColor(c);
                  setTool("pencil");
                }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 rounded-full text-sm bg-white border border-black/15" onClick={clear}>
              Clear
            </button>
            <button
              className="px-3 py-1.5 rounded-full text-sm bg-rose text-white font-semibold flex items-center gap-1.5"
              onClick={save}
            >
              <Check size={14} /> Pin to board
            </button>
          </div>
        </div>
      </div>
    </ModalBackdrop>
  );
}
