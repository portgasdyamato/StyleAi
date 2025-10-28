import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useLocation } from "wouter";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { data: authData } = useQuery<{ user: any }>({
    queryKey: ["/api/auth/user"],
  });

  const isLoggedIn = Boolean(authData?.user);

  if (!isLoggedIn) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-serif font-bold mb-8">Account Settings</h1>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage your account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={authData?.user?.image} />
                  <AvatarFallback>{authData?.user?.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium text-lg">{authData?.user?.username}</h3>
                  <p className="text-sm text-muted-foreground">{authData?.user?.email}</p>
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-2">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => window.location.href = "/auth/google"}
                >
                  Reconnect Google Account
                </Button>
                
                <Button
                  variant="destructive"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    fetch("/auth/logout", { method: "POST" }).then(() => {
                      window.location.href = "/";
                    });
                  }}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}