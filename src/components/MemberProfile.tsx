import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Loader2, CheckCircle2, AlertCircle, ArrowLeft, Calendar, Droplets, User } from 'lucide-react';
import { MemberIDCard } from './MemberIDCard';
import { downloadIDCardPNG, downloadIDCardPDF } from '../lib/downloadUtils';
import { Download, FileText, Image as ImageIcon } from 'lucide-react';

export const MemberProfile = () => {
  const { keyword } = useParams<{ keyword: string }>();
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPNG = async () => {
    if (!member) return;
    setDownloading(true);
    try {
      await downloadIDCardPNG('member-id-card', `ID_Card_${member.keyword}`);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!member) return;
    setDownloading(true);
    try {
      await downloadIDCardPDF('member-id-card', `ID_Card_${member.keyword}`);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const fetchMember = async () => {
      if (!keyword) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'members'), where('keyword', '==', keyword));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
          setError('Member not found');
        } else {
          setMember({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
        }
      } catch (err) {
        console.error('Error fetching member:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [keyword]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-orange-600" />
        <p className="text-gray-500 font-medium">Loading member profile...</p>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center p-8 bg-white rounded-2xl shadow-xl border border-red-100">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Profile Not Found'}</h2>
        <p className="text-gray-600 mb-8">The member profile you are looking for does not exist or has been removed.</p>
        <Button asChild className="bg-orange-600 hover:bg-orange-700">
          <Link to="/">Return to Home</Link>
        </Button>
      </div>
    );
  }

  const isApproved = member.status === 'approved';

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Button variant="ghost" asChild className="mb-8 hover:bg-orange-50 text-orange-700">
        <Link to="/" className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Profile Details */}
        <Card className="border-orange-100 shadow-2xl overflow-hidden">
          <CardHeader className="p-0 h-48 bg-gradient-to-br from-orange-500 to-yellow-400 relative">
            <div className="absolute -bottom-16 left-8">
              <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-white">
                <img 
                  src={member.photoURL} 
                  alt={member.fullName} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            {isApproved && (
              <Badge className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white border-white/30 px-3 py-1 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" /> Verified Member
              </Badge>
            )}
          </CardHeader>
          <CardContent className="pt-20 pb-8 px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{member.fullName}</h1>
              <p className="text-orange-600 font-semibold text-lg">{member.designation}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-orange-600">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Date of Birth</p>
                  <p className="text-gray-900 font-medium">{new Date(member.dob).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-red-600">
                  <Droplets className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Blood Group</p>
                  <p className="text-gray-900 font-medium">{member.bloodGroup}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-blue-600">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Member ID</p>
                  <p className="text-gray-900 font-mono font-medium">{member.keyword}</p>
                </div>
              </div>
            </div>

            {!isApproved && (
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0" />
                <p className="text-sm text-yellow-700">
                  This profile is currently <strong>pending approval</strong>. Once verified, it will display the "Verified Member" badge.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ID Card Display */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Digital ID Card
            </h3>
            {isApproved && (
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleDownloadPNG}
                  disabled={downloading}
                  className="border-orange-200 text-orange-700 hover:bg-orange-50"
                >
                  <ImageIcon className="h-4 w-4 mr-2" /> PNG
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                  className="border-orange-200 text-orange-700 hover:bg-orange-50"
                >
                  <FileText className="h-4 w-4 mr-2" /> PDF
                </Button>
              </div>
            )}
          </div>
          <MemberIDCard member={member} />
          <p className="text-center text-sm text-gray-500 px-4">
            Scan the QR code on the ID card to visit this profile page directly.
          </p>
        </div>
      </div>
    </div>
  );
};
