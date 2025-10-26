import { useState } from "react";
import { UploadZone } from "@/components/UploadZone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type UploadedFile = {
  id: string;
  file: File;
  preview: string;
};

export default function Upload() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFilesSelected = (newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
    }));
    setFiles([...files, ...uploadedFiles]);
    toast({
      title: "Files added",
      description: `${newFiles.length} image(s) ready to upload`,
    });
  };

  const handleRemoveFile = (id: string) => {
    const fileToRemove = files.find((f) => f.id === id);
    if (fileToRemove) {
      URL.revokeObjectURL(fileToRemove.preview);
    }
    setFiles(files.filter((f) => f.id !== id));
  };

  const handleUpload = () => {
    console.log('Uploading files:', files);
    setIsProcessing(true);
    
    setTimeout(() => {
      setIsProcessing(false);
      toast({
        title: "Success!",
        description: `${files.length} item(s) processed and added to your wardrobe`,
      });
      setFiles([]);
    }, 3000);
  };

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold mb-2">Upload Items</h1>
          <p className="text-lg text-muted-foreground">
            Upload photos of your clothing items. Our AI will automatically identify and categorize them.
          </p>
        </div>

        <div className="mb-8">
          <UploadZone onFilesSelected={handleFilesSelected} />
        </div>

        {files.length > 0 && (
          <Card className="border-card-border premium-shadow">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="text-lg">
                Ready to Upload
                <Badge variant="secondary" className="ml-2">
                  {files.length}
                </Badge>
              </CardTitle>
              <Button
                onClick={handleUpload}
                disabled={isProcessing}
                className="premium-shadow-lg"
                data-testid="button-process-upload"
              >
                {isProcessing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isProcessing ? 'Processing...' : 'Process & Add to Wardrobe'}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="relative aspect-square rounded-md overflow-hidden border border-card-border group"
                  >
                    <img
                      src={file.preview}
                      alt={file.file.name}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemoveFile(file.id)}
                      data-testid={`button-remove-${file.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 p-6 bg-muted/50 rounded-lg border border-muted">
          <h3 className="font-semibold mb-3 text-lg">Tips for best results:</h3>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Use clear, well-lit photos with plain backgrounds</li>
            <li>Lay items flat or hang them for best visibility</li>
            <li>Capture the full garment in the frame</li>
            <li>Upload multiple angles if you have them</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
