import { useState } from "react";
import { useListBots, getListBotsQueryKey, useDeleteBot, useUpdateBot } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Play, Square, Trash2, Terminal, AlertCircle, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Bots() {
  const queryClient = useQueryClient();
  const { data: bots, isLoading } = useListBots(undefined, { query: { queryKey: getListBotsQueryKey() } });
  
  const updateBot = useUpdateBot();
  const deleteBot = useDeleteBot();
  
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const handleStatusToggle = (bot: any) => {
    const newStatus = bot.status === 'running' ? 'stopped' : 'running';
    updateBot.mutate(
      { id: bot.id, data: { status: newStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBotsQueryKey() });
          toast.success(`Bot ${newStatus === 'running' ? 'started' : 'stopped'}`);
        },
        onError: () => toast.error("Failed to update bot status")
      }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteBot.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBotsQueryKey() });
          toast.success("Bot deleted");
          setDeleteId(null);
        },
        onError: () => {
          toast.error("Failed to delete bot");
          setDeleteId(null);
        }
      }
    );
  };

  const filteredBots = bots?.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    (b.userName && b.userName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Bot Instances</h1>
          <p className="text-muted-foreground mt-1">Monitor and control all running Telegram bots.</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search bots or users..." 
            className="pl-8 bg-card border-border/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="border-border/50 bg-card/30">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead>Instance</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Uptime</TableHead>
                <TableHead className="text-right">Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : filteredBots?.length ? (
                filteredBots.map((bot) => (
                  <TableRow key={bot.id} className="border-border/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded bg-secondary/50 flex items-center justify-center border border-border/50">
                          <Terminal size={16} className="text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{bot.name}</div>
                          {bot.contactDm && (
                            <div className="text-xs text-muted-foreground font-mono">@{bot.contactDm}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{bot.userName || `User #${bot.userId}`}</div>
                    </TableCell>
                    <TableCell>
                      {bot.status === 'running' && (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20 gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Running
                        </Badge>
                      )}
                      {bot.status === 'stopped' && (
                        <Badge variant="outline" className="bg-muted text-muted-foreground border-border gap-1.5">
                          <Square size={10} className="fill-current" /> Stopped
                        </Badge>
                      )}
                      {bot.status === 'error' && (
                        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 gap-1.5">
                          <AlertCircle size={12} /> Error
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm text-muted-foreground">
                        {bot.status === 'running' ? (bot.uptime || '00:00:00') : '-'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2 items-center">
                        <Button 
                          variant={bot.status === 'running' ? "secondary" : "default"} 
                          size="sm"
                          className="h-8 gap-1.5 font-medium w-[80px]"
                          onClick={() => handleStatusToggle(bot)}
                          disabled={updateBot.isPending}
                        >
                          {bot.status === 'running' ? (
                            <><Square size={12} className="fill-current" /> Stop</>
                          ) : (
                            <><Play size={12} className="fill-current" /> Start</>
                          )}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteId(bot.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    <p>No bots found.</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kill Instance?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete this bot instance? The process will be terminated immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              {deleteBot.isPending ? "Killing..." : "Kill Instance"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}