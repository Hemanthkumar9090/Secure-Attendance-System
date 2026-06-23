import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStudents, getAttendance, calculateAttendancePercent } from "@/lib/storage";
import { Users, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { motion } from "framer-motion";

export default function SectionsPage() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const students = getStudents().filter((s: any) => s.status !== "deleted");
  const sections = ["C1", "C2", "C3", "C4", "C5", "G1", "G2"];

  const getColorClass = (percent: number) => {
    if (percent >= 75) return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950";
    if (percent >= 65) return "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950";
    return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950";
  };

  if (selectedSection) {
    const sectionStudents = students
      .filter((s: any) => s.section === selectedSection)
      .map((s: any) => ({
        ...s,
        attendancePercent: calculateAttendancePercent(s.hallTicket)
      }))
      .sort((a: any, b: any) => a.hallTicket.localeCompare(b.hallTicket));

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setSelectedSection(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Section {selectedSection}</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Students in {selectedSection} ({sectionStudents.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hall Ticket</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Attendance %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sectionStudents.map((s: any) => (
                  <TableRow key={s.hallTicket}>
                    <TableCell className="font-medium">{s.hallTicket}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-md text-xs font-semibold ${getColorClass(s.attendancePercent)}`}>
                        {s.attendancePercent}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Sections Overview</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sections.map(sec => {
          const count = students.filter((s: any) => s.section === sec).length;
          return (
            <Card key={sec} className="cursor-pointer hover:border-primary transition-colors" onClick={() => setSelectedSection(sec)}>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-2xl font-bold">{sec}</CardTitle>
                <Users className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm text-muted-foreground">{count} Students</p>
                  <ChevronRight className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </motion.div>
  );
}
