import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { Button } from "./ui/button";
import { Heart } from "lucide-react";
import { useLocation } from "wouter";

export function Navbar() {
  const [location, setLocation] = useLocation();

  return (
    <div className="flex items-center gap-4">
      <Button
        variant="ghost"
        size="icon"
        className={location === "/favorites" ? "text-primary" : "text-muted-foreground"}
        onClick={() => setLocation("/favorites")}
        title="Favorites"
      >
        <Heart className="h-5 w-5" fill={location === "/favorites" ? "currentColor" : "none"} />
      </Button>
      <UserMenu />
      <ThemeToggle />
    </div>
  );
}