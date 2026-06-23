import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getComplaints, updateComplaintStatus } from "@/lib/storage";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function ComplaintsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>(getComplaints().sort((a:any, b:any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);

  const handleUpdateStatus = (id: string, status: string) => {
    updateComplaintStatus(id, status, user?.name);
    setComplaints(getComplaints().sort((a:any, b:any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setSelectedComplaint(null);
    toast({ title: `Complaint marked as ${status}` });
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return "bg-red-100 text-red-700 hover:bg-red-100";
      case 'resolved': return "bg-green-100 text-green-700 hover:bg-green-100";
      case 'closed': return "bg-slate-100 text-slate-700 hover:bg-slate-100";
      default: return "";
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Student Complaints</h1>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No complaints logged.</TableCell></TableRow>
              ) : (
                complaints.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>{new Date(c.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="font-medium">{c.studentName}</div>
                      <div className="text-xs text-muted-foreground">{c.hallTicket}</div>
                    </TableCell>
                    <TableCell>{c.section}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{c.subject}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(c.status)} variant="outline" >
                        {c.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedComplaint(c)}>View</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedComplaint} onOpenChange={() => setSelectedComplaint(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complaint Details</DialogTitle>
            <DialogDescription>From {selectedComplaint?.studentName} ({selectedComplaint?.hallTicket})</DialogDescription>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4 mt-2">
              <div>
                <div className="text-sm font-semibold text-muted-foreground">Subject</div>
                <div className="font-medium mt-1">{selectedComplaint.subject}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-muted-foreground">Message</div>
                <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                  {selectedComplaint.message}
                </div>
              </div>
              <div className="flex gap-4">
                <div>
                  <div className="text-sm font-semibold text-muted-foreground">Date</div>
                  <div className="text-sm">{new Date(selectedComplaint.date).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-muted-foreground">Status</div>
                  <Badge className={`mt-1 ${getStatusColor(selectedComplaint.status)}`} variant="outline">
                    {selectedComplaint.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              {selectedComplaint.status === 'open' && (
                <div className="flex gap-2 justify-end pt-4 border-t">
                  <Button variant="outline" onClick={() => handleUpdateStatus(selectedComplaint.id, 'closed')}>Mark Closed</Button>
                  <Button onClick={() => handleUpdateStatus(selectedComplaint.id, 'resolved')}>Mark Resolved</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
