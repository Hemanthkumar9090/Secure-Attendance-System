import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getAttendance, calculateAttendancePercent, generateId, addComplaint } from "@/lib/storage";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { MessageSquarePlus } from "lucide-react";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const attendance = getAttendance().filter((a:any) => a.hallTicket === user?.hallTicket).sort((a:any, b:any) => b.date.localeCompare(a.date));
  const percent = calculateAttendancePercent(user?.hallTicket || "");
  
  const todayStr = new Date().toISOString().split("T")[0];
  const todayRecord = attendance.find((a:any) => a.date === todayStr);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addComplaint({
      id: generateId(),
      hallTicket: user?.hallTicket,
      studentName: user?.name,
      section: user?.section,
      subject,
      message,
      date: new Date().toISOString(),
      status: "open"
    });
    toast({ title: "Complaint submitted successfully. Faculty will review it." });
    setSubject("");
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.name}</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-8">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-medium text-muted-foreground">Aggregate Percentage</span>
                <span className={`text-3xl font-bold ${percent >= 75 ? 'text-green-600' : percent >= 65 ? 'text-amber-600' : 'text-red-600'}`}>{percent}%</span>
              </div>
              <Progress value={percent} className="h-3" />
              <p className="text-xs text-muted-foreground mt-2">
                Note: A minimum of 75% attendance is required to appear for end semester examinations.
              </p>
            </div>

            <h3 className="font-bold text-lg mb-4">Recent History</h3>
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Marked By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.slice(0, 5).map((a:any) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.date}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${a.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {a.status}
                        </span>
                      </TableCell>
                      <TableCell className="uppercase">{a.markedBy}</TableCell>
                    </TableRow>
                  ))}
                  {attendance.length === 0 && (
                    <TableRow><TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No records yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Today's Status</CardTitle>
            </CardHeader>
            <CardContent>
              {todayRecord ? (
                <div className={`p-4 rounded-lg text-center ${todayRecord.status === 'Present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  <div className="text-2xl font-bold">{todayRecord.status}</div>
                  <div className="text-xs mt-1 opacity-80">Recorded at {new Date(todayRecord.timestamp).toLocaleTimeString()}</div>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-slate-100 text-slate-600 text-center">
                  <div className="font-semibold">Not Marked Yet</div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquarePlus className="h-5 w-5" /> File Complaint
              </CardTitle>
              <CardDescription>Having attendance issues? Let the faculty know.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleComplaintSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input required placeholder="e.g. Attendance missing on 12th" value={subject} onChange={e => setSubject(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Details</label>
                  <Textarea required placeholder="Explain the issue..." value={message} onChange={e => setMessage(e.target.value)} rows={3} />
                </div>
                <Button type="submit" className="w-full">Submit</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
