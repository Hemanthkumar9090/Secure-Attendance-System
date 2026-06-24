import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getStudents, saveAttendanceBatch, getAttendanceByDate, generateId } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Save, CheckCircle2, XCircle, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";

export default function AttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [section, setSection] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceState, setAttendanceState] = useState<Record<string, "Present" | "Absent">>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [copiedPresent, setCopiedPresent] = useState(false);
  const [copiedAbsent, setCopiedAbsent] = useState(false);

  const handleLoad = () => {
    if (!date || !section) {
      toast({ title: "Please select both date and section", variant: "destructive" });
      return;
    }

    const allStudents = getStudents().filter((s: any) => s.status !== "deleted" && s.section === section);
    if (allStudents.length === 0) {
      toast({ title: "No students found in this section", variant: "destructive" });
      return;
    }

    const existingRecords = getAttendanceByDate(date).filter((a: any) => a.section === section);

    const newState: Record<string, "Present" | "Absent"> = {};
    allStudents.forEach((s: any) => {
      const existing = existingRecords.find((r: any) => r.hallTicket === s.hallTicket);
      newState[s.hallTicket] = existing ? existing.status : "Present";
    });

    setStudents(allStudents.sort((a: any, b: any) => a.hallTicket.localeCompare(b.hallTicket)));
    setAttendanceState(newState);
    setIsLoaded(true);
    setShowSummary(false);

    if (existingRecords.length > 0) {
      toast({ title: "Loaded existing attendance records for editing" });
    } else {
      toast({ title: "Loaded students. Default marked as Present." });
    }
  };

  const toggleStatus = (hallTicket: string) => {
    setAttendanceState(prev => ({
      ...prev,
      [hallTicket]: prev[hallTicket] === "Present" ? "Absent" : "Present"
    }));
  };

  const markAll = (status: "Present" | "Absent") => {
    const newState: Record<string, "Present" | "Absent"> = {};
    students.forEach(s => {
      newState[s.hallTicket] = status;
    });
    setAttendanceState(newState);
  };

  const handleSave = () => {
    const records = students.map(s => ({
      id: generateId(),
      date,
      section,
      hallTicket: s.hallTicket,
      status: attendanceState[s.hallTicket],
      timestamp: new Date().toISOString(),
      markedBy: user?.role || "faculty"
    }));

    saveAttendanceBatch(records);
    setShowSummary(true);
    toast({ title: "Attendance saved successfully!" });

    setTimeout(() => {
      document.getElementById("attendance-summary")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.hallTicket.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const presentTickets = students
    .filter(s => attendanceState[s.hallTicket] === "Present")
    .map(s => s.hallTicket);

  const absentTickets = students
    .filter(s => attendanceState[s.hallTicket] === "Absent")
    .map(s => s.hallTicket);

  const presentCount = presentTickets.length;
  const absentCount = absentTickets.length;

  const handleCopy = (tickets: string[], type: "present" | "absent") => {
    navigator.clipboard.writeText(tickets.join("\n")).then(() => {
      if (type === "present") {
        setCopiedPresent(true);
        setTimeout(() => setCopiedPresent(false), 2000);
      } else {
        setCopiedAbsent(true);
        setTimeout(() => setCopiedAbsent(false), 2000);
      }
      toast({ title: `${type === "present" ? "Present" : "Absent"} hall tickets copied!` });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Mark Attendance</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Step 1: Select Details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="space-y-2 w-full sm:w-1/3">
            <label className="text-sm font-medium">Date</label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="space-y-2 w-full sm:w-1/3">
            <label className="text-sm font-medium">Section</label>
            <Select value={section} onValueChange={setSection}>
              <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
              <SelectContent>
                {["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleLoad} className="w-full sm:w-auto">Load Students</Button>
        </CardContent>
      </Card>

      {isLoaded && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
              <div>
                <CardTitle>Attendance List — {section}</CardTitle>
                <div className="text-sm text-muted-foreground mt-1">
                  Total: {students.length} | Present:{" "}
                  <span className="text-green-600 dark:text-green-400 font-bold">{presentCount}</span> | Absent:{" "}
                  <span className="text-red-600 dark:text-red-400 font-bold">{absentCount}</span>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => markAll("Present")}>
                  Mark All Present
                </Button>
                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => markAll("Absent")}>
                  Mark All Absent
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search students..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>

              <div className="border rounded-md max-h-[600px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead className="w-[80px]">S.No</TableHead>
                      <TableHead>Hall Ticket</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((s, idx) => (
                      <TableRow key={s.hallTicket} className="cursor-pointer" onClick={() => toggleStatus(s.hallTicket)}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell className="font-medium">{s.hallTicket}</TableCell>
                        <TableCell>{s.name}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant={attendanceState[s.hallTicket] === "Present" ? "default" : "destructive"}
                            className={attendanceState[s.hallTicket] === "Present" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); toggleStatus(s.hallTicket); }}
                          >
                            {attendanceState[s.hallTicket] === "Present"
                              ? <CheckCircle2 className="mr-2 h-4 w-4" />
                              : <XCircle className="mr-2 h-4 w-4" />}
                            {attendanceState[s.hallTicket]}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t p-4">
              <Button size="lg" onClick={handleSave} className="gap-2">
                <Save className="h-5 w-5" /> Save Attendance
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      )}

      {showSummary && (
        <motion.div
          id="attendance-summary"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-1 w-8 rounded bg-primary" />
            <h2 className="text-2xl font-bold tracking-tight">Today's Attendance Summary</h2>
            <div className="h-1 flex-1 rounded bg-border" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Present Card */}
            <Card className="border-2 border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-950/40">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <CardTitle className="text-green-700 dark:text-green-400 text-lg">
                      Present Students
                    </CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(presentTickets, "present")}
                    className="border-green-400 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900 gap-1.5"
                    data-testid="button-copy-present"
                  >
                    {copiedPresent ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedPresent ? "Copied!" : "Copy Hall Tickets"}
                  </Button>
                </div>
                <div className="text-3xl font-extrabold text-green-600 dark:text-green-400 mt-1">
                  {presentCount} <span className="text-base font-medium text-green-600/70 dark:text-green-400/70">Students Present</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="bg-white dark:bg-green-950/60 border border-green-200 dark:border-green-800 rounded-md p-3 max-h-72 overflow-y-auto">
                  {presentTickets.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No students present</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {presentTickets.map(ht => (
                        <span
                          key={ht}
                          className="text-sm font-mono text-green-800 dark:text-green-300 py-0.5"
                          data-testid={`text-present-${ht}`}
                        >
                          {ht}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Absent Card */}
            <Card className="border-2 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-950/40">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <CardTitle className="text-red-700 dark:text-red-400 text-lg">
                      Absent Students
                    </CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(absentTickets, "absent")}
                    className="border-red-400 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900 gap-1.5"
                    data-testid="button-copy-absent"
                  >
                    {copiedAbsent ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedAbsent ? "Copied!" : "Copy Hall Tickets"}
                  </Button>
                </div>
                <div className="text-3xl font-extrabold text-red-600 dark:text-red-400 mt-1">
                  {absentCount} <span className="text-base font-medium text-red-600/70 dark:text-red-400/70">Students Absent</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="bg-white dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-md p-3 max-h-72 overflow-y-auto">
                  {absentTickets.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No students absent</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {absentTickets.map(ht => (
                        <span
                          key={ht}
                          className="text-sm font-mono text-red-800 dark:text-red-300 py-0.5"
                          data-testid={`text-absent-${ht}`}
                        >
                          {ht}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
