import { useState } from "react";
import { UploadZone } from "@/components/UploadZone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

type UploadedFile = {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  analysis?: any;
};

export default function Upload() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleFilesSelected = (newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      status: 'pending' as const,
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

  const handleUpload = async () => {
    setIsProcessing(true);
    let successCount = 0;
    let errorCount = 0;

    for (const fileItem of files) {
      try {
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id ? { ...f, status: 'uploading' as const } : f
        ));

        const formData = new FormData();
        formData.append('image', fileItem.file);

        const response = await apiRequest('/api/garments/upload', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        setFiles(prev => prev.map(f => 
          f.id === fileItem.id ? { ...f, status: 'success' as const, analysis: result.analysis } : f
        ));
        successCount++;
      } catch (error) {
        console.error('Upload error:', error);
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id ? { ...f, status: 'error' as const } : f
        ));
        errorCount++;
      }
    }

    setIsProcessing(false);
    
    if (successCount > 0) {
      queryClient.invalidateQueries({ queryKey: ['/api/garments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      toast({
        title: "Upload complete!",
        description: `${successCount} item(s) analyzed and added to your wardrobe${errorCount > 0 ? `. ${errorCount} failed.` : ''}`,
      });

      setTimeout(() => {
        setLocation('/wardrobe');
      }, 1500);
    } else {
      toast({
        title: "Upload failed",
        description: "Could not process any images. Please try again.",
        variant: "destructive",
      });
    }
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
                    {file.status === 'uploading' && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 text-white animate-spin" />
                      </div>
                    )}
                    {file.status === 'success' && (
                      <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                        <div className="bg-green-500 rounded-full p-2">
                          <Check className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                    {file.status === 'error' && (
                      <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                        <div className="bg-red-500 rounded-full p-2">
                          <X className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                    {file.status === 'pending' && (
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveFile(file.id)}
                        data-testid={`button-remove-${file.id}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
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
