import { useState } from "react";
import { ChevronRight } from "lucide-react";

interface ReasoningPanelProps {
  reasoning: string;
}

function ReasoningTrigger({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) {
  return (
    <>
      <div
        onClick={onClick}
        style={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          userSelect: "none",
          gap: 6,
        }}
      >
        <span
          className="shining-text"
          style={{
            color: "#8f8f8f",
            fontSize: 16,
            fontWeight: 500,
          }}
        >
          Thoughts
        </span>
        <ChevronRight
          style={{
            width: 16,
            height: 16,
            color: "#8f8f8f",
            transition: "transform 0.2s ease",
            transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
          }}
        />
      </div>
      <style>{`
        @keyframes shine {
          0% {
            background-position: -200% center;
          }
          100% {
            background-position: 200% center;
          }
        }
        .shining-text {
          background: linear-gradient(
            90deg,
            #8f8f8f 0%,
            #8f8f8f 40%,
            #b8b8b8 50%,
            #8f8f8f 60%,
            #8f8f8f 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 3s linear infinite;
        }
      `}</style>
    </>
  );
}

function ReasoningContent({ reasoning }: { reasoning: string }) {
  return (
    <div
      style={{
        display: "flex",
      }}
    >
      <div
        style={{
          width: 2,
          backgroundColor: "rgba(143, 143, 143, 0.3)",
          flexShrink: 0,
        }}
      />
      <div
        style={{
          marginLeft: 12,
          color: "#8f8f8f",
          fontSize: 14,
          fontWeight: 500,
          whiteSpace: "pre-wrap",
        }}
      >
        {reasoning.trim()}
      </div>
    </div>
  );
}

export function ReasoningPanel({ reasoning }: ReasoningPanelProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!reasoning) return null;

  return (
    <div>
      <ReasoningTrigger isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
      {isOpen && <ReasoningContent reasoning={reasoning} />}
    </div>
  );
}
