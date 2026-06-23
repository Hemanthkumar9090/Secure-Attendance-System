import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStudents, getAttendance } from "@/lib/storage";
import { exportToExcel, exportToPDF, exportToCSV } from "@/lib/export";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download } from "lucide-react";

export default function ReportsPage() {
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split("T")[0]);
  const [sectionReport, setSectionReport] = useState("C1");
  const [studentSearch, setStudentSearch] = useState("");

  const allStudents = getStudents();
  const allAttendance = getAttendance();

  // Daily Report Data
  const dailyData = allAttendance.filter((a:any) => a.date === dailyDate);
  const dailySummary = ["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(sec => {
    const secAtt = dailyData.filter((a:any) => a.section === sec);
    const present = secAtt.filter((a:any) => a.status === "Present").length;
    return {
      section: sec,
      present,
      absent: secAtt.length - present,
      total: secAtt.length
    };
  });

  // Section Report Data
  const secStudents = allStudents.filter((s:any) => s.section === sectionReport);
  const secAttRecords = allAttendance.filter((a:any) => a.section === sectionReport);
  const secReportData = secStudents.map((s:any) => {
    const records = secAttRecords.filter((a:any) => a.hallTicket === s.hallTicket);
    const present = records.filter((a:any) => a.status === "Present").length;
    const percent = records.length ? Math.round((present / records.length) * 100) : 0;
    return { ...s, present, total: records.length, percent };
  });

  // Student Report Data
  const studentInfo = allStudents.find((s:any) => s.hallTicket === studentSearch.toUpperCase());
  const studentRecords = studentInfo ? allAttendance.filter((a:any) => a.hallTicket === studentInfo.hallTicket).sort((a:any,b:any) => b.date.localeCompare(a.date)) : [];
  const stuPresent = studentRecords.filter((a:any) => a.status === "Present").length;
  const stuPercent = studentRecords.length ? Math.round((stuPresent / studentRecords.length) * 100) : 0;
  const pieData = [
    { name: "Present", value: stuPresent },
    { name: "Absent", value: studentRecords.length - stuPresent }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
      
      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="daily">Daily Report</TabsTrigger>
          <TabsTrigger value="section">Section-wise</TabsTrigger>
          <TabsTrigger value="student">Student-wise</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Daily Attendance Summary</CardTitle>
              <div className="flex items-center gap-4">
                <Input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)} max={new Date().toISOString().split("T")[0]} />
                <Button variant="outline" onClick={() => exportToExcel(dailySummary, `Daily_Report_${dailyDate}`)}><Download className="h-4 w-4 mr-2" /> Excel</Button>
                <Button variant="outline" onClick={() => exportToPDF(dailySummary, `Daily Attendance - ${dailyDate}`, `Daily_Report_${dailyDate}`)}><Download className="h-4 w-4 mr-2" /> PDF</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySummary}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="section" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="present" fill="#16a34a" name="Present" stackId="a" />
                    <Bar dataKey="absent" fill="#dc2626" name="Absent" stackId="a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Section</TableHead>
                    <TableHead>Total Marked</TableHead>
                    <TableHead className="text-green-600">Present</TableHead>
                    <TableHead className="text-red-600">Absent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailySummary.map(row => (
                    <TableRow key={row.section}>
                      <TableCell className="font-bold">{row.section}</TableCell>
                      <TableCell>{row.total}</TableCell>
                      <TableCell className="text-green-600 font-medium">{row.present}</TableCell>
                      <TableCell className="text-red-600 font-medium">{row.absent}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="section" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Section Analysis</CardTitle>
              <div className="flex items-center gap-4">
                <Select value={sectionReport} onValueChange={setSectionReport}>
                  <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => exportToCSV(secReportData, `Section_${sectionReport}_Report`)}><Download className="h-4 w-4 mr-2" /> CSV</Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hall Ticket</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Classes Held</TableHead>
                    <TableHead>Classes Attended</TableHead>
                    <TableHead>Percentage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {secReportData.map((row:any) => (
                    <TableRow key={row.hallTicket}>
                      <TableCell className="font-medium">{row.hallTicket}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.total}</TableCell>
                      <TableCell>{row.present}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${row.percent >= 75 ? 'text-green-600' : row.percent >= 65 ? 'text-amber-600' : 'text-red-600'}`}>
                          {row.percent}%
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="student" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Student Report</CardTitle>
              <div className="flex items-center gap-4 mt-2 max-w-md">
                <Input placeholder="Enter Hall Ticket" value={studentSearch} onChange={e => setStudentSearch(e.target.value)} className="uppercase" />
              </div>
            </CardHeader>
            <CardContent>
              {studentInfo ? (
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-bold mb-4">{studentInfo.name} ({studentInfo.hallTicket}) - {studentInfo.section}</h3>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="p-4 bg-muted rounded-lg text-center">
                        <div className="text-3xl font-bold">{stuPercent}%</div>
                        <div className="text-sm text-muted-foreground">Overall Attendance</div>
                      </div>
                      <div className="p-4 bg-muted rounded-lg text-center">
                        <div className="text-3xl font-bold text-green-600">{stuPresent} / {studentRecords.length}</div>
                        <div className="text-sm text-muted-foreground">Classes Attended</div>
                      </div>
                    </div>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            <Cell fill="#16a34a" />
                            <Cell fill="#dc2626" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold">Recent History</h3>
                      <Button variant="outline" size="sm" onClick={() => exportToPDF(studentRecords, `Attendance History - ${studentInfo.hallTicket}`, `History_${studentInfo.hallTicket}`)}>
                        <Download className="h-4 w-4 mr-2" /> PDF
                      </Button>
                    </div>
                    <div className="max-h-[300px] overflow-auto border rounded-md">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background">
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {studentRecords.length > 0 ? studentRecords.map((r:any) => (
                            <TableRow key={r.id}>
                              <TableCell>{r.date}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${r.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                  {r.status}
                                </span>
                              </TableCell>
                            </TableRow>
                          )) : (
                            <TableRow><TableCell colSpan={2} className="text-center py-4">No records found</TableCell></TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              ) : studentSearch ? (
                <div className="text-center py-12 text-muted-foreground">Student not found</div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">Enter a hall ticket to view report</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
