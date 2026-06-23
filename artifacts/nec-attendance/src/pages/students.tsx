import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getStudents, getDeletedStudents, addStudent, editStudent, softDeleteStudent, restoreStudent, calculateAttendancePercent } from "@/lib/storage";
import { exportToExcel, exportToPDF } from "@/lib/export";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus, Download, Edit, Trash2, RefreshCcw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function StudentsPage() {
  const { toast } = useToast();
  const [students, setStudents] = useState<any[]>(getStudents().filter((s:any) => s.status !== "deleted"));
  const [deletedStudents, setDeletedStudents] = useState<any[]>(getDeletedStudents());
  
  const [searchTerm, setSearchTerm] = useState("");
  const [sectionFilter, setSectionFilter] = useState("all");
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  
  const [formData, setFormData] = useState({ hallTicket: "", name: "", section: "C1" });

  const refreshData = () => {
    setStudents(getStudents().filter((s:any) => s.status !== "deleted"));
    setDeletedStudents(getDeletedStudents());
  };

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.hallTicket.toLowerCase().includes(searchTerm.toLowerCase());
      const matchSection = sectionFilter === "all" || s.section === sectionFilter;
      return matchSearch && matchSection;
    }).map(s => ({
      ...s,
      attendancePercent: calculateAttendancePercent(s.hallTicket)
    }));
  }, [students, searchTerm, sectionFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (students.some(s => s.hallTicket === formData.hallTicket.toUpperCase())) {
      toast({ title: "Hall ticket already exists", variant: "destructive" });
      return;
    }
    const newStudent = {
      hallTicket: formData.hallTicket.toUpperCase(),
      name: formData.name,
      section: formData.section,
      password: formData.hallTicket.toUpperCase(),
      role: "student",
      status: "active",
      firstLogin: true
    };
    addStudent(newStudent);
    refreshData();
    setIsAddModalOpen(false);
    setFormData({ hallTicket: "", name: "", section: "C1" });
    toast({ title: "Student added successfully" });
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    editStudent(editingStudent.hallTicket, {
      name: formData.name,
      section: formData.section
    });
    refreshData();
    setIsEditModalOpen(false);
    toast({ title: "Student updated successfully" });
  };

  const handleDelete = (hallTicket: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      softDeleteStudent(hallTicket);
      refreshData();
      toast({ title: "Student deleted successfully" });
    }
  };

  const handleRestore = (hallTicket: string) => {
    restoreStudent(hallTicket);
    refreshData();
    toast({ title: "Student restored successfully" });
  };

  const getColorClass = (percent: number) => {
    if (percent >= 75) return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950";
    if (percent >= 65) return "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950";
    return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Manage Students</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToExcel(filteredStudents, "NEC_Students")}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Student</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hall Ticket</label>
                  <Input required value={formData.hallTicket} onChange={e => setFormData({...formData, hallTicket: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Section</label>
                  <Select value={formData.section} onValueChange={v => setFormData({...formData, section: v})}>
                    <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
                    <SelectContent>
                      {["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit">Save Student</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="active">
            <TabsList className="mb-4">
              <TabsTrigger value="active">Active Students</TabsTrigger>
              <TabsTrigger value="deleted">Deleted Students</TabsTrigger>
            </TabsList>
            
            <TabsContent value="active" className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search by name or hall ticket..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <Select value={sectionFilter} onValueChange={setSectionFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Sections" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sections</SelectItem>
                    {["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-md border max-h-[600px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead className="w-[100px]">S.No</TableHead>
                      <TableHead>Hall Ticket</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead>Attendance</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-4">No students found</TableCell></TableRow>
                    ) : (
                      filteredStudents.map((s, idx) => (
                        <TableRow key={s.hallTicket}>
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell className="font-medium">{s.hallTicket}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>{s.section}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-md text-xs font-semibold ${getColorClass(s.attendancePercent)}`}>
                              {s.attendancePercent}%
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => {
                              setEditingStudent(s);
                              setFormData({ hallTicket: s.hallTicket, name: s.name, section: s.section });
                              setIsEditModalOpen(true);
                            }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(s.hallTicket)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="deleted">
              <div className="rounded-md border max-h-[600px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hall Ticket</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deletedStudents.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-4">No deleted students</TableCell></TableRow>
                    ) : (
                      deletedStudents.map((s) => (
                        <TableRow key={s.hallTicket}>
                          <TableCell className="font-medium">{s.hallTicket}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>{s.section}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" onClick={() => handleRestore(s.hallTicket)}>
                              <RefreshCcw className="mr-2 h-4 w-4" /> Restore
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Hall Ticket</label>
              <Input disabled value={formData.hallTicket} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Section</label>
              <Select value={formData.section} onValueChange={v => setFormData({...formData, section: v})}>
                <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
                <SelectContent>
                  {["C1", "C2", "C3", "C4", "C5", "G1", "G2"].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit">Update Student</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
