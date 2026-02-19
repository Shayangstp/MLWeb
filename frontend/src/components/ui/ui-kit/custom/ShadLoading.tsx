import React from "react";

interface LoadingProps {
  message?: string;
  size?: "small" | "medium" | "large";
}

const ShadLoading: React.FC<LoadingProps> = ({ message = "", size = "medium" }) => {
  const sizeClasses = {
    small: "w-6 h-6 border-2",
    medium: "w-10 h-10 border-4",
    large: "w-16 h-16 border-8",
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div
        className={`animate-spin ease-linear rounded-full border-t-4 border-primary border-dotted ${sizeClasses[size]}`}
      />
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
};

export default ShadLoading;
