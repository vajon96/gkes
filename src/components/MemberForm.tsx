import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { Loader2, UserPlus, Camera, Upload } from 'lucide-react';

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

export const MemberForm = ({ onComplete }: { onComplete: (keyword: string) => void }) => {
  const [loading, setLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    designation: '',
    dob: '',
    bloodGroup: '',
    photoURL: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500KB limit for Base64 in Firestore
        toast.error("Image size too large. Please select an image under 500KB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPhotoPreview(base64String);
        setFormData({ ...formData, photoURL: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const generateKeyword = async (name: string, dob: string) => {
    const year = new Date(dob).getFullYear();
    let baseKeyword = `${name.replace(/\s+/g, '').toLowerCase()}${year}`;
    
    // Check uniqueness
    let keyword = baseKeyword;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      const q = query(collection(db, 'members'), where('keyword', '==', keyword));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        isUnique = true;
      } else {
        keyword = `${baseKeyword}${Math.floor(Math.random() * 1000)}`;
        attempts++;
      }
    }
    return keyword;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      toast.error('Please login first');
      return;
    }

    if (!formData.photoURL) {
      toast.error('Please upload a photo');
      return;
    }

    setLoading(true);
    try {
      const keyword = await generateKeyword(formData.fullName, formData.dob);
      
      await addDoc(collection(db, 'members'), {
        userId: auth.currentUser.uid,
        fullName: formData.fullName,
        designation: formData.designation,
        dob: formData.dob,
        bloodGroup: formData.bloodGroup,
        photoURL: formData.photoURL,
        keyword,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      toast.success('Registration submitted successfully! Waiting for admin approval.');
      onComplete(keyword);
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to submit form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-orange-100 shadow-xl">
      <CardHeader className="bg-orange-50/50 border-b border-orange-100">
        <CardTitle className="text-2xl font-bold text-orange-900 flex items-center gap-2">
          <UserPlus className="h-6 w-6 text-orange-600" /> Member Registration
        </CardTitle>
        <CardDescription>Fill in your details to join the Ganaraj Ekata Sangha</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center mb-6">
            <div 
              className="relative w-32 h-32 rounded-full border-4 border-orange-100 overflow-hidden bg-gray-50 cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Camera className="h-8 w-8 mb-1" />
                  <span className="text-[10px] font-medium">Upload Photo</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Upload className="h-6 w-6 text-white" />
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange}
            />
            <p className="text-xs text-gray-500 mt-2">Click to upload from gallery (Max 500KB)</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                required
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="focus-visible:ring-orange-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Select
                required
                onValueChange={(value) => setFormData({ ...formData, designation: value })}
              >
                <SelectTrigger className="focus:ring-orange-500">
                  <SelectValue placeholder="Select designation" />
                </SelectTrigger>
                <SelectContent>
                  {DESIGNATIONS.map((des) => (
                    <SelectItem key={des} value={des}>{des}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input
                id="dob"
                type="date"
                required
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="focus-visible:ring-orange-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <Select
                required
                onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}
              >
                <SelectTrigger className="focus:ring-orange-500">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg rounded-xl shadow-lg transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...
              </>
            ) : (
              'Submit Registration'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
