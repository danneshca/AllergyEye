
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ImageUp,
  Loader2,
  Plus,
  ScanLine,
  ShieldAlert,
  X,
} from "lucide-react";
import { scanImageAndHighlightAllergens } from "@/app/actions";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function AllergyScanner() {
  const { toast } = useToast();
  const [customAllergens, setCustomAllergens] = useState<string[]>([]);
  const [newAllergen, setNewAllergen] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [highlightedText, setHighlightedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ingredientPlaceholder = PlaceHolderImages.find(
    (img) => img.id === "ingredient-list"
  );

  useEffect(() => {
    try {
      const storedAllergens = localStorage.getItem("customAllergens");
      if (storedAllergens) {
        setCustomAllergens(JSON.parse(storedAllergens));
      }
    } catch (error) {
      console.error("Failed to parse allergens from localStorage", error);
    }
  }, []);

  const updateLocalStorage = (allergens: string[]) => {
    localStorage.setItem("customAllergens", JSON.stringify(allergens));
  };

  const handleAddAllergen = () => {
    if (newAllergen && !customAllergens.includes(newAllergen.trim().toLowerCase())) {
      const updatedAllergens = [...customAllergens, newAllergen.trim().toLowerCase()];
      setCustomAllergens(updatedAllergens);
      updateLocalStorage(updatedAllergens);
      setNewAllergen("");
    }
  };

  const handleRemoveAllergen = (allergenToRemove: string) => {
    const updatedAllergens = customAllergens.filter(
      (allergen) => allergen !== allergenToRemove
    );
    setCustomAllergens(updatedAllergens);
    updateLocalStorage(updatedAllergens);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setHighlightedText("");
    }
  };

  const handleScan = async () => {
    if (!imageFile) {
      toast({
        variant: "destructive",
        title: "No Image Selected",
        description: "Please upload an image of the ingredient list first.",
      });
      return;
    }

    setIsLoading(true);
    setHighlightedText("");

    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    reader.onload = async () => {
      const imageDataUri = reader.result as string;
      const result = await scanImageAndHighlightAllergens(
        imageDataUri,
        customAllergens.join(",")
      );

      setIsLoading(false);
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Scan Failed",
          description: result.error,
        });
      } else if (result.highlightedText) {
        setHighlightedText(result.highlightedText);
      } else {
        toast({
          title: "No Allergens Found",
          description: "We didn't find any allergens in the list.",
        });
        // If no allergens are found, AI might return the original text, show it.
        // This part depends on the AI's behavior, which is to return the original list.
        const tempResult = await scanImageAndHighlightAllergens(imageDataUri, '');
        setHighlightedText(tempResult.highlightedText);
      }
    };
    reader.onerror = () => {
        setIsLoading(false);
        toast({
            variant: "destructive",
            title: "File Read Error",
            description: "Could not read the selected image file.",
        });
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl font-bold text-primary-foreground/90">
          AllergyEye
        </h1>
        <p className="text-muted-foreground mt-2">
          Your friendly assistant for checking food ingredients.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Your Personal Allergen List</CardTitle>
              <CardDescription>
                Add allergens to this list to highlight them during scans.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Input
                  type="text"
                  value={newAllergen}
                  onChange={(e) => setNewAllergen(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddAllergen()}
                  placeholder="e.g., peanuts"
                />
                <Button onClick={handleAddAllergen} aria-label="Add allergen">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {customAllergens.map((allergen) => (
                  <Badge key={allergen} variant="secondary" className="capitalize">
                    {allergen}
                    <button
                      onClick={() => handleRemoveAllergen(allergen)}
                      className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5"
                      aria-label={`Remove ${allergen}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scan Ingredients</CardTitle>
              <CardDescription>
                Upload an image of an ingredient list.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label
                htmlFor="file-upload"
                className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
              >
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Ingredient list preview"
                    fill
                    className="object-contain rounded-lg p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImageUp className="w-8 h-8 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PNG, JPG, or WEBP
                    </p>
                  </div>
                )}
                <Input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  className="sr-only"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleImageChange}
                />
              </label>

              <Button onClick={handleScan} disabled={isLoading || !imageFile} className="w-full" size="lg">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ScanLine className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Scanning..." : "Scan for Allergens"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Results</CardTitle>
            <CardDescription>
              Identified allergens will be highlighted below.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[300px] rounded-lg bg-muted/30 p-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                <p>Analyzing ingredients...</p>
              </div>
            ) : highlightedText ? (
              <div
                className="text-sm leading-relaxed whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: highlightedText }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <ShieldAlert className="w-12 h-12 mb-4" />
                <p>Your scan results will appear here.</p>
                <p className="text-xs mt-2">Make sure to upload a clear image for the best results.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
