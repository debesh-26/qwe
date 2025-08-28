import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertUrlSchema } from "@shared/schema";
import { z } from "zod";

const formSchema = insertUrlSchema.extend({
  customAlias: z.string().optional(),
  password: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function UrlForm() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      originalUrl: "",
      customAlias: "",
      title: "",
      description: "",
      password: "",
      tags: [],
    },
  });

  const createUrlMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // Convert tags string to array
      const tagsArray = data.tags?.[0] 
        ? data.tags[0].split(",").map(tag => tag.trim()).filter(Boolean)
        : [];
      
      const response = await apiRequest("POST", "/api/urls", {
        ...data,
        tags: tagsArray,
      });
      return response.json();
    },
    onSuccess: (newUrl) => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      
      toast({
        title: "Success!",
        description: `Short link created: ${newUrl.shortCode}`,
      });
      
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create short link",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createUrlMutation.mutate(data);
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="text-create-link-title">
          <Plus className="text-primary" />
          Create New Link
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="originalUrl">Original URL</Label>
            <Input
              id="originalUrl"
              type="url"
              placeholder="https://example.com/very-long-url"
              {...form.register("originalUrl")}
              data-testid="input-original-url"
            />
            {form.formState.errors.originalUrl && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.originalUrl.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="customAlias">Custom Alias (Optional)</Label>
            <div className="flex">
              <span className="inline-flex items-center px-3 text-sm text-muted-foreground bg-muted border border-r-0 border-input rounded-l-md">
                short.ly/
              </span>
              <Input
                id="customAlias"
                type="text"
                placeholder="my-link"
                className="rounded-l-none"
                {...form.register("customAlias")}
                data-testid="input-custom-alias"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="title">Title (Optional)</Label>
            <Input
              id="title"
              type="text"
              placeholder="Link title"
              {...form.register("title")}
              data-testid="input-title"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="expiresAt">Expiry Date</Label>
              <Input
                id="expiresAt"
                type="date"
                {...form.register("expiresAt")}
                data-testid="input-expiry-date"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Optional"
                {...form.register("password")}
                data-testid="input-password"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              type="text"
              placeholder="marketing, campaign, social"
              {...form.register("tags.0")}
              data-testid="input-tags"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Separate tags with commas
            </p>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createUrlMutation.isPending}
            data-testid="button-create-link"
          >
            {createUrlMutation.isPending ? "Creating..." : "Create Short Link"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
