import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { Garment } from "@shared/schema";

type EditGarmentDialogProps = {
  garment: Garment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (garment: Partial<Garment>) => void;
};

export function EditGarmentDialog({ garment, open, onOpenChange, onSave }: EditGarmentDialogProps) {
  const [formData, setFormData] = useState({
    color: garment.color || "",
    type: garment.type || "",
    pattern: garment.pattern || "",
    formality: garment.formality || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: garment.id });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-background/95 backdrop-blur-lg border-white/20">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif">Edit Garment Details</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              Update the details of your garment. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="grid gap-2">
              <Label htmlFor="type" className="text-sm font-medium">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}
              >
                <SelectTrigger id="type" className="h-10 bg-white/10 border-white/20 hover:border-white/40 transition-colors">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-background/95 backdrop-blur-lg">
                  <SelectItem value="Top">Top</SelectItem>
                  <SelectItem value="Bottom">Bottom</SelectItem>
                  <SelectItem value="Dress">Dress</SelectItem>
                  <SelectItem value="Outerwear">Outerwear</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="color" className="text-sm font-medium">Color</Label>
              <Input
                id="color"
                value={formData.color}
                onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                placeholder="Enter color"
                className="h-10 bg-white/10 border-white/20 hover:border-white/40 transition-colors placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pattern" className="text-sm font-medium">Pattern</Label>
              <Select
                value={formData.pattern}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, pattern: value }))}
              >
                <SelectTrigger id="pattern" className="h-10 bg-white/10 border-white/20 hover:border-white/40 transition-colors">
                  <SelectValue placeholder="Select pattern" />
                </SelectTrigger>
                <SelectContent className="bg-background/95 backdrop-blur-lg">
                  <SelectItem value="Solid">Solid</SelectItem>
                  <SelectItem value="Striped">Striped</SelectItem>
                  <SelectItem value="Floral">Floral</SelectItem>
                  <SelectItem value="Plaid">Plaid</SelectItem>
                  <SelectItem value="Polka Dot">Polka Dot</SelectItem>
                  <SelectItem value="Checkered">Checkered</SelectItem>
                  <SelectItem value="Abstract">Abstract</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="formality" className="text-sm font-medium">Formality</Label>
              <Select
                value={formData.formality}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, formality: value }))}
              >
                <SelectTrigger id="formality" className="h-10 bg-white/10 border-white/20 hover:border-white/40 transition-colors">
                  <SelectValue placeholder="Select formality" />
                </SelectTrigger>
                <SelectContent className="bg-background/95 backdrop-blur-lg">
                  <SelectItem value="Casual">Casual</SelectItem>
                  <SelectItem value="Smart Casual">Smart Casual</SelectItem>
                  <SelectItem value="Business Casual">Business Casual</SelectItem>
                  <SelectItem value="Formal">Formal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              className="w-full h-11 text-base font-medium shadow-lg bg-black/80 hover:bg-black/90 text-white border-2 border-white/20 hover:border-white/40 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}