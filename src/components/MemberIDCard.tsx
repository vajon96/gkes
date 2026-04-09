import * as React from 'react';
import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import JsBarcode from 'jsbarcode';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Droplets, Calendar, MapPin } from 'lucide-react';

export const MemberIDCard = ({ member, id = "member-id-card" }: { member: any, id?: string }) => {
  const barcodeRef = useRef<SVGSVGElement>(null);
  const profileUrl = `${window.location.origin}/member/${member.keyword}`;
  const domainName = window.location.hostname;

  useEffect(() => {
    if (barcodeRef.current) {
      JsBarcode(barcodeRef.current, member.keyword, {
        format: "CODE128",
        width: 1.5,
        height: 40,
        displayValue: false,
        margin: 0,
        background: "transparent"
      });
    }
  }, [member.keyword]);

  return (
    <Card id={id} className="w-full max-w-sm mx-auto overflow-hidden border-2 border-orange-200 shadow-2xl bg-white relative">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-500 p-4 text-white text-center relative overflow-hidden flex items-center gap-3">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-0 left-0 w-20 h-20 bg-white rounded-full -translate-x-10 -translate-y-10"></div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-white rounded-full translate-x-10 translate-y-10"></div>
        </div>
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden shrink-0 border border-white/20 z-10">
          <img 
            src="https://i.ibb.co.com/PzhQk3qP/Beauty-Plus-IMAGE-ENHANCER-1772627025020.png" 
            alt="Logo" 
            className="w-full h-full object-contain p-0.5"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="text-left z-10">
          <h3 className="text-xs font-bold tracking-widest uppercase">Ganaraj Ekata Sangha</h3>
          <p className="text-[8px] opacity-90">BGB Camp, Banarupa Para, Cox's Bazar</p>
        </div>
      </div>

      <div className="p-6 flex flex-col items-center">
        {/* Photo & Basic Info */}
        <div className="flex w-full gap-4 mb-6">
          <div className="w-24 h-24 rounded-lg border-2 border-orange-100 overflow-hidden shadow-md shrink-0 bg-gray-50">
            <img 
              src={member.photoURL} 
              alt={member.fullName} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col justify-center">
            <h4 className="text-lg font-bold text-gray-900 leading-tight mb-1">{member.fullName}</h4>
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-none w-fit text-[10px] px-2 py-0">
              {member.designation}
            </Badge>
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                <Calendar className="h-3 w-3 text-orange-500" />
                <span>DOB: {new Date(member.dob).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                <Droplets className="h-3 w-3 text-red-500" />
                <span>Blood: {member.bloodGroup}</span>
              </div>
            </div>
          </div>
        </div>

        {/* QR & Barcode Section */}
        <div className="w-full grid grid-cols-2 gap-4 items-center border-t border-dashed border-gray-200 pt-6">
          <div className="flex flex-col items-center gap-2">
            <div className="p-1.5 bg-white border border-gray-100 rounded-lg shadow-sm">
              <QRCodeSVG value={profileUrl} size={80} level="H" />
            </div>
            <span className="text-[8px] text-gray-400 font-mono uppercase tracking-tighter">Scan to Verify</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-full flex justify-center">
              <svg ref={barcodeRef}></svg>
            </div>
            <span className="text-[10px] font-mono font-bold text-gray-700 tracking-widest">{member.keyword}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 p-2 border-t border-gray-100 flex flex-col items-center px-4 gap-1">
        <div className="w-full flex justify-between items-center">
          <span className="text-[8px] text-gray-400 font-medium">MEMBER ID CARD</span>
          <div className="flex items-center gap-1">
            <div className={`w-1.5 h-1.5 rounded-full ${member.status === 'approved' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <span className="text-[8px] text-gray-500 uppercase font-bold tracking-tighter">{member.status}</span>
          </div>
        </div>
        <span className="text-[7px] text-gray-300 font-mono">{domainName}</span>
      </div>
    </Card>
  );
};
