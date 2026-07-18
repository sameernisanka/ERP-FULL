"use client";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-3xl font-bold tracking-tight">Profile</h2>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl">{user?.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{user?.name}</CardTitle>
              <p className="text-muted-foreground">{user?.email}</p>
              <Badge className="mt-1">{user?.role || "USER"}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Email</span><span>{user?.email}</span></div>
          <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Role</span><span>{user?.role || "USER"}</span></div>
          <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Member since</span><span>{user?.createdAt ? formatDate(user.createdAt) : "-"}</span></div>
        </CardContent>
      </Card>
    </div>
  );
}
