import { useEffect } from "react";
import { useGetSettings, getGetSettingsQueryKey, useUpdateSettings } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  siteName: z.string().min(1, "Site name is required"),
  contactDm: z.string().optional(),
  supportContact: z.string().optional(),
  announcementText: z.string().optional(),
  defaultBotConfig: z.string().optional(),
});

export default function Settings() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const updateSettings = useUpdateSettings();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      siteName: "",
      contactDm: "",
      supportContact: "",
      announcementText: "",
      defaultBotConfig: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        siteName: settings.siteName || "",
        contactDm: settings.contactDm || "",
        supportContact: settings.supportContact || "",
        announcementText: settings.announcementText || "",
        defaultBotConfig: settings.defaultBotConfig || "",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    updateSettings.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast.success("Settings updated successfully");
        },
        onError: () => {
          toast.error("Failed to update settings");
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Configure global variables and defaults.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle>Branding & Contact</CardTitle>
              <CardDescription>Global identifiers seen by your users.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="siteName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Site Name</FormLabel>
                      <FormControl>
                        <Input placeholder="NXT Hosting" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactDm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Admin Telegram Username</FormLabel>
                      <FormControl>
                        <Input placeholder="your_username" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="supportContact"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Support Contact Info</FormLabel>
                      <FormControl>
                        <Input placeholder="Email or Support Channel Link" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/30">
            <CardHeader>
              <CardTitle>Platform Messaging</CardTitle>
              <CardDescription>Global notices and defaults.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="announcementText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Global Announcement</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Show a banner to all users..." 
                        className="resize-none bg-background min-h-[100px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>Leave blank to hide the banner.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="defaultBotConfig"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Default Bot Environment Config (JSON)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="{}" 
                        className="font-mono text-sm bg-background min-h-[150px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>Default ENV vars injected into newly created bots.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={updateSettings.isPending} className="gap-2 font-medium">
              <Save size={16} />
              {updateSettings.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}