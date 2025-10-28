import { NaturalLanguageStyling } from "@/components/NaturalLanguageStyling";

export default function StylingAssistant() {
  return (
    <div className="container max-w-7xl mx-auto p-4">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Styling Assistant</h1>
        <p className="text-muted-foreground">
          Get personalized outfit recommendations by describing your needs in natural language.
        </p>
        <NaturalLanguageStyling />
      </div>
    </div>
  );
}