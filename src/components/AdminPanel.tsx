import * as React from 'react';
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '../AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { toast } from 'sonner';
import { Loader2, CheckCircle, XCircle, Trash2, Edit, ShieldCheck, AlertTriangle, Search, Download, FileText, Image as ImageIcon, Eye } from 'lucide-react';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { downloadIDCardPNG, downloadIDCardPDF } from '../lib/downloadUtils';
import { MemberIDCard } from './MemberIDCard';
import { Link } from 'react-router-dom';

const DESIGNATIONS = [
  "সভাপতি",
  "সহ-সভাপতি",
  "সাধারণ সম্পাদক",
  "সহ সাধারণ সম্পাদক",
  "সাংগঠনিক সম্পাদক",
  "অর্থ সম্পাদক",
  "সহ অর্থ সম্পাদক",
  "প্রচার সম্পাদক",
  "সহ প্রচার সম্পাদক",
  "মণ্ডপ পরিচালক",
  "সদস্য"
];

export const AdminPanel = () => {
  const { user, userProfile } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved'>('all');
  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'members'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const membersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMembers(membersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (id: string, newStatus: 'approved' | 'pending') => {
    try {
      await updateDoc(doc(db, 'members', id), { status: newStatus });
      toast.success(`Member status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;
    try {
      await deleteDoc(doc(db, 'members', id));
      toast.success('Member deleted successfully');
    } catch (error) {
      console.error('Error deleting member:', error);
      toast.error('Failed to delete member');
    }
  };

  const handleEdit = (member: any) => {
    setEditingMember({ ...member });
    setIsEditDialogOpen(true);
  };

  const handleUpdateMember = async () => {
    if (!editingMember) return;
    try {
      const { id, ...data } = editingMember;
      await updateDoc(doc(db, 'members', id), data);
      toast.success('Member updated successfully');
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating member:', error);
      toast.error('Failed to update member');
    }
  };

  const handleDownloadPNG = async (member: any) => {
    setDownloadingId(member.id);
    try {
      // We need to render the card temporarily to capture it
      // For simplicity, we'll assume the card is rendered in a hidden div or we use a ref
      // But since we have the ID, we can just target it if it's on screen
      // In a real app, we might render a hidden version
      await downloadIDCardPNG(`admin-card-${member.id}`, `ID_Card_${member.keyword}`);
    } catch (error) {
      toast.error('Failed to download PNG');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadPDF = async (member: any) => {
    setDownloadingId(member.id);
    try {
      await downloadIDCardPDF(`admin-card-${member.id}`, `ID_Card_${member.keyword}`);
    } catch (error) {
      toast.error('Failed to download PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         m.keyword.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || m.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (userProfile?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto mt-20 text-center p-8 bg-white rounded-2xl shadow-xl border border-orange-100">
        <ShieldCheck className="h-16 w-16 text-orange-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
        <p className="text-gray-600 mb-4">You do not have permission to view this page. Please contact the administrator if you believe this is an error.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500">Manage member registrations and approvals</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Search by name or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-orange-100 focus-visible:ring-orange-500"
            />
          </div>
          <Select value={filterStatus} onValueChange={(v: any) => setFilterStatus(v)}>
            <SelectTrigger className="w-full sm:w-40 border-orange-100 focus:ring-orange-500">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 px-4 py-2 h-10 flex items-center">
            {filteredMembers.length} Members
          </Badge>
        </div>
      </div>

      <Card className="border-orange-100 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="w-[250px]">Member</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Keyword</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-orange-600 mx-auto mb-2" />
                      <p className="text-gray-500">Loading members...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredMembers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                      <p className="text-gray-500">No members found matching your criteria</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMembers.map((member) => (
                    <TableRow key={member.id} className="hover:bg-orange-50/30 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                            <img 
                              src={member.photoURL} 
                              alt={member.fullName} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 truncate">{member.fullName}</p>
                            <p className="text-xs text-gray-500">{member.bloodGroup}</p>
                          </div>
                        </div>
                        {/* Hidden card for downloading */}
                        <div className="hidden">
                          <MemberIDCard member={member} id={`admin-card-${member.id}`} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-gray-100 text-gray-700 font-medium whitespace-nowrap">
                          {member.designation}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-orange-600 font-bold">
                        {member.keyword}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={member.status === 'approved' 
                            ? 'bg-green-100 text-green-700 border-green-200' 
                            : 'bg-yellow-100 text-yellow-700 border-yellow-200'}
                        >
                          {member.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 whitespace-nowrap">
                        {member.createdAt?.toDate().toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button 
                            size="icon-sm" 
                            variant="ghost" 
                            className="text-blue-600 hover:bg-blue-50"
                            asChild
                          >
                            <Link to={`/member/${member.keyword}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button 
                            size="icon-sm" 
                            variant="ghost" 
                            className="text-orange-600 hover:bg-orange-50"
                            onClick={() => handleEdit(member)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {member.status === 'pending' ? (
                            <Button 
                              size="icon-sm" 
                              variant="ghost" 
                              className="text-green-600 hover:bg-green-50"
                              onClick={() => handleStatusChange(member.id, 'approved')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button 
                              size="icon-sm" 
                              variant="ghost" 
                              className="text-yellow-600 hover:bg-yellow-50"
                              onClick={() => handleStatusChange(member.id, 'pending')}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            size="icon-sm" 
                            variant="ghost" 
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(member.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <div className="w-px h-4 bg-gray-200 mx-1" />
                          <Button 
                            size="icon-sm" 
                            variant="ghost" 
                            className="text-gray-600 hover:bg-gray-100"
                            onClick={() => handleDownloadPNG(member)}
                            disabled={downloadingId === member.id}
                          >
                            <ImageIcon className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="icon-sm" 
                            variant="ghost" 
                            className="text-gray-600 hover:bg-gray-100"
                            onClick={() => handleDownloadPDF(member)}
                            disabled={downloadingId === member.id}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Member Details</DialogTitle>
          </DialogHeader>
          {editingMember && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input 
                  id="edit-name" 
                  value={editingMember.fullName} 
                  onChange={(e) => setEditingMember({ ...editingMember, fullName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-designation">Designation</Label>
                <Select 
                  value={editingMember.designation} 
                  onValueChange={(v) => setEditingMember({ ...editingMember, designation: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select designation" />
                  </SelectTrigger>
                  <SelectContent>
                    {DESIGNATIONS.map(d => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-blood">Blood Group</Label>
                <Select 
                  value={editingMember.bloodGroup} 
                  onValueChange={(v) => setEditingMember({ ...editingMember, bloodGroup: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-dob">Date of Birth</Label>
                <Input 
                  id="edit-dob" 
                  type="date"
                  value={editingMember.dob} 
                  onChange={(e) => setEditingMember({ ...editingMember, dob: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateMember} className="bg-orange-600 hover:bg-orange-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
