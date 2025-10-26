import { Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useState } from "react";

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
};

export function UploadZone({ onFilesSelected }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/")
    );
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  return (
    <Card
      className={`border-2 border-dashed transition-all duration-300 cursor-pointer hover-elevate ${
        isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="zone-upload"
    >
      <label className="flex flex-col items-center justify-center p-12 cursor-pointer">
        <Upload className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">Upload Clothing Items</h3>
        <p className="text-sm text-muted-foreground text-center mb-4">
          Drag and drop your images here, or click to browse
        </p>
        <p className="text-xs text-muted-foreground">
          Supports: JPG, PNG, WEBP
        </p>
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileInput}
          data-testid="input-file-upload"
        />
      </label>
    </Card>
  );
}
